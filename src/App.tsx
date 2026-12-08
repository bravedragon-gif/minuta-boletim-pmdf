import { CheckCircle2, Loader2, Shield, Undo2, X } from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ActPreviewCard } from './components/ActPreviewCard';
import { FormWizard } from './components/FormWizard';
import { Header } from './components/Header';
import { LoginScreen } from './components/LoginScreen';
import { MinutaPreviewPanel } from './components/MinutaPreviewPanel';
import { SupabaseAuthModal } from './components/SupabaseAuthModal';
import {
  DEFAULT_MINUTA_METADATA,
  EXEMPLO_MINUTA_005_ITEMS,
  EXEMPLO_MINUTA_005_METADATA,
  EXEMPLO_MINUTA_009_ITEMS,
  createEmptyFormValues,
} from './data/formConfig';
import { supabase } from './lib/supabase';
import {
  createSavedMinuta,
  loadMinutaCollection,
  loadStoredTheme,
  saveMinutaCollection,
  saveStoredTheme,
} from './services/minutaStorage';
import {
  fetchAllPersonnel,
  resolveLoggedInPersonnel,
  type DetectedColumns,
  type LoggedInUser,
  type PersonnelRecord,
} from './services/personnelService';
import type {
  FormValues,
  MinutaMetadata,
  PublicacaoItem,
  SavedMinuta,
  ThemeMode,
  ValidationErrors,
} from './types/minuta';
import { generateActFromForm } from './utils/textGenerators';
import { validateStep1, validateStep2 } from './utils/validation';

interface UndoPayload {
  minutaId: string;
  item: PublicacaoItem;
  index: number;
}

export default function App() {
  // Multi-minuta drafts state
  const [collectionInit] = useState(loadMinutaCollection);
  const [minutas, setMinutas] = useState<SavedMinuta[]>(collectionInit.minutas);
  const [activeMinutaId, setActiveMinutaId] = useState<string>(
    collectionInit.activeId
  );

  // Theme state (Light / Dark)
  const [theme, setTheme] = useState<ThemeMode>(loadStoredTheme);

  // Form state
  const [step, setStep] = useState<1 | 2>(1);
  const [formValues, setFormValues] = useState<FormValues>(createEmptyFormValues);
  const [errors, setErrors] = useState<ValidationErrors>({});
  const [customDraftText, setCustomDraftText] = useState<string | null>(null);
  const [editingItemId, setEditingItemId] = useState<string | null>(null);
  const [keepMilitary, setKeepMilitary] = useState(false);

  // Toast & Undo state
  const [toast, setToast] = useState<{
    message: string;
    undo?: UndoPayload;
  } | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  // Auth & Personnel State (SecAdmin Supabase Auth)
  const [authLoading, setAuthLoading] = useState(true);
  const [loggedUser, setLoggedUser] = useState<LoggedInUser | null>(null);
  const [efetivoModalOpen, setEfetivoModalOpen] = useState(false);
  const [personnelRecords, setPersonnelRecords] = useState<PersonnelRecord[]>([]);
  const [personnelColumns, setPersonnelColumns] = useState<DetectedColumns | null>(
    null
  );
  const [personnelTruncated, setPersonnelTruncated] = useState(false);
  const [loadingPersonnel, setLoadingPersonnel] = useState(false);
  const [personnelLoadError, setPersonnelLoadError] = useState<string | null>(null);
  const [personnelAccessWarning, setPersonnelAccessWarning] = useState<string | null>(
    null
  );

  const activeMinuta = useMemo(() => {
    return minutas.find((m) => m.id === activeMinutaId) ?? minutas[0];
  }, [minutas, activeMinutaId]);

  const metadata = activeMinuta.metadata;
  const items = activeMinuta.items;

  // Apply Dark Mode class to <html>
  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    saveStoredTheme(theme);
  }, [theme]);

  // Persist multi-minuta collection
  useEffect(() => {
    saveMinutaCollection(minutas, activeMinutaId);
  }, [minutas, activeMinutaId]);

  const showToast = useCallback((message: string, undo?: UndoPayload) => {
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    setToast({ message, undo });
    toastTimerRef.current = window.setTimeout(
      () => {
        setToast(null);
      },
      undo ? 6000 : 3200
    );
  }, []);

  const updateActiveMinuta = useCallback(
    (updater: (current: SavedMinuta) => SavedMinuta) => {
      setMinutas((prev) =>
        prev.map((m) =>
          m.id === activeMinutaId
            ? { ...updater(m), updatedAt: new Date().toISOString() }
            : m
        )
      );
    },
    [activeMinutaId]
  );

  const setMetadata = useCallback(
    (next: MinutaMetadata) => {
      updateActiveMinuta((m) => ({ ...m, metadata: next }));
    },
    [updateActiveMinuta]
  );

  const loadPersonnelData = useCallback(
    async (notifySuccess = false) => {
      if (!supabase) return;
      setLoadingPersonnel(true);
      setPersonnelLoadError(null);
      setPersonnelAccessWarning(null);
      try {
        const result = await fetchAllPersonnel();
        setPersonnelRecords(result.records);
        setPersonnelColumns(result.detectedColumns);
        setPersonnelTruncated(result.truncated);
        setPersonnelAccessWarning(result.accessWarning);
        if (notifySuccess) {
          showToast(
            result.accessWarning
              ? 'Efetivo carregado com restrição de permissão (clique em Efetivo para detalhes).'
              : `Efetivo atualizado: ${result.records.length} policiais disponíveis.`
          );
        }
      } catch (err) {
        const message =
          err instanceof Error ? err.message : 'Erro ao carregar efetivo.';
        setPersonnelLoadError(message);
        setPersonnelAccessWarning(null);
        setPersonnelRecords([]);
      } finally {
        setLoadingPersonnel(false);
      }
    },
    [showToast]
  );

  // Restaura sessão autenticada nos mesmos moldes do SecAdmin
  useEffect(() => {
    const client = supabase;
    if (!client) {
      setAuthLoading(false);
      return;
    }

    let active = true;

    const restoreSession = async () => {
      try {
        const { data, error } = await client.auth.getSession();
        if (error || !data.session || !active) return;

        const access = await client.rpc('current_access_state');
        if (
          !access.error &&
          !['ACTIVE', 'PASSWORD_REQUIRED'].includes(String(access.data))
        ) {
          await client.auth.signOut({ scope: 'local' });
          return;
        }

        const resolved = await resolveLoggedInPersonnel(
          data.session.user.id,
          data.session.user.email
        );

        if (!active) return;
        if (!resolved) {
          await client.auth.signOut({ scope: 'local' });
          return;
        }

        setLoggedUser(resolved);
        void loadPersonnelData(false);
      } catch (err) {
        console.error('Erro ao restaurar sessão Supabase:', err);
      } finally {
        if (active) setAuthLoading(false);
      }
    };

    void restoreSession();

    const { data: listener } = client.auth.onAuthStateChange((_event, session) => {
      if (!session) {
        setLoggedUser(null);
        setPersonnelRecords([]);
        setPersonnelColumns(null);
        setPersonnelTruncated(false);
        setPersonnelLoadError(null);
        setEfetivoModalOpen(false);
      }
    });

    return () => {
      active = false;
      listener.subscription.unsubscribe();
    };
  }, [loadPersonnelData]);

  const handleLoginSuccess = useCallback(
    (user: LoggedInUser) => {
      setLoggedUser(user);
      void loadPersonnelData(false);
      showToast(
        `Bem-vindo(a), ${[user.grad, user.nome].filter(Boolean).join(' ') || user.matr}!`
      );
    },
    [loadPersonnelData, showToast]
  );

  const handleLogout = useCallback(async () => {
    setEfetivoModalOpen(false);
    setLoggedUser(null);
    setPersonnelRecords([]);
    setPersonnelColumns(null);
    setPersonnelTruncated(false);
    setPersonnelLoadError(null);
    if (supabase) {
      await supabase.auth.signOut({ scope: 'local' });
    }
  }, []);

  const liveAct = useMemo(() => generateActFromForm(formValues), [formValues]);

  const handleFormChange = (patch: Partial<FormValues>) => {
    setFormValues((prev) => ({ ...prev, ...patch }));
    if ('tipoAfastamento' in patch || 'requerimentoTipo' in patch) {
      setCustomDraftText(null);
      setErrors({});
      return;
    }
    const patchedKeys = Object.keys(patch) as (keyof FormValues)[];
    setErrors((prev) => {
      const next = { ...prev };
      for (const k of patchedKeys) {
        delete next[k];
      }
      return next;
    });
  };

  const handleNextStep = () => {
    const step1Errors = validateStep1(formValues);
    if (Object.keys(step1Errors).length > 0) {
      setErrors(step1Errors);
      return;
    }
    setErrors({});
    setStep(2);
  };

  const handleResetForm = useCallback(() => {
    setFormValues(createEmptyFormValues());
    setErrors({});
    setCustomDraftText(null);
    setEditingItemId(null);
    setStep(1);
  }, []);

  const handleSubmitAct = useCallback(() => {
    const step1Errors = validateStep1(formValues);
    const step2Errors = validateStep2(formValues);
    const allErrors = { ...step1Errors, ...step2Errors };

    if (Object.keys(allErrors).length > 0) {
      setErrors(allErrors);
      if (Object.keys(step1Errors).length > 0) {
        setStep(1);
      }
      showToast('Verifique os campos obrigatórios destacados em vermelho.');
      return;
    }

    const generated = generateActFromForm(formValues);

    if (editingItemId) {
      updateActiveMinuta((m) => ({
        ...m,
        items: m.items.map((item) =>
          item.id === editingItemId
            ? {
                ...item,
                formValues: { ...formValues },
                parte: generated.parte,
                subsecao: generated.subsecao,
                grupoTitulo: generated.grupoTitulo,
                categoriaMilitar: generated.categoriaMilitar,
                textoGerado: generated.texto,
                textoEditado: customDraftText,
              }
            : item
        ),
      }));
      setEditingItemId(null);
      setCustomDraftText(null);
      setFormValues(createEmptyFormValues());
      setStep(1);
      setErrors({});
      showToast('Ato atualizado na Minuta com sucesso!');
      return;
    }

    const newItem: PublicacaoItem = {
      id: `ato-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      createdAt: new Date().toISOString(),
      formValues: { ...formValues },
      parte: generated.parte,
      subsecao: generated.subsecao,
      grupoTitulo: generated.grupoTitulo,
      categoriaMilitar: generated.categoriaMilitar,
      textoGerado: generated.texto,
      textoEditado: customDraftText,
    };

    updateActiveMinuta((m) => ({
      ...m,
      items: [...m.items, newItem],
    }));

    setCustomDraftText(null);
    setErrors({});

    if (keepMilitary) {
      setFormValues({
        ...createEmptyFormValues(),
        postoGraduacao: formValues.postoGraduacao,
        quadro: formValues.quadro,
        genero: formValues.genero,
        nomeRequerente: formValues.nomeRequerente,
        matricula: formValues.matricula,
      });
      setStep(1);
      showToast('Ato adicionado! Militar mantido para o próximo lançamento.');
    } else {
      setFormValues(createEmptyFormValues());
      setStep(1);
      showToast('Ato adicionado à Minuta!');
    }
  }, [
    formValues,
    editingItemId,
    customDraftText,
    keepMilitary,
    updateActiveMinuta,
    showToast,
  ]);

  const handleEditItem = (item: PublicacaoItem) => {
    setFormValues({ ...createEmptyFormValues(), ...item.formValues });
    setCustomDraftText(item.textoEditado);
    setEditingItemId(item.id);
    setErrors({});
    setStep(2);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDuplicateItem = (item: PublicacaoItem) => {
    const clone: PublicacaoItem = {
      ...item,
      id: `ato-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      createdAt: new Date().toISOString(),
      formValues: { ...item.formValues },
    };
    updateActiveMinuta((m) => ({ ...m, items: [...m.items, clone] }));
    showToast('Ato duplicado na Minuta.');
  };

  const handleDeleteItem = (id: string) => {
    const idx = items.findIndex((i) => i.id === id);
    if (idx < 0) return;
    const removed = items[idx];

    updateActiveMinuta((m) => ({
      ...m,
      items: m.items.filter((i) => i.id !== id),
    }));

    if (editingItemId === id) {
      handleResetForm();
    }

    showToast('Ato removido da Minuta.', {
      minutaId: activeMinutaId,
      item: removed,
      index: idx,
    });
  };

  const handleUndoDelete = () => {
    if (!toast?.undo) return;
    const { minutaId, item, index } = toast.undo;
    setMinutas((prev) =>
      prev.map((m) => {
        if (m.id !== minutaId) return m;
        const nextItems = [...m.items];
        const safeIdx = Math.min(index, nextItems.length);
        nextItems.splice(safeIdx, 0, item);
        return { ...m, items: nextItems, updatedAt: new Date().toISOString() };
      })
    );
    setToast(null);
    showToast('Ato restaurado!');
  };

  const handleMoveItem = (id: string, direction: 'up' | 'down') => {
    updateActiveMinuta((m) => {
      const idx = m.items.findIndex((i) => i.id === id);
      if (idx < 0) return m;
      const targetIdx = direction === 'up' ? idx - 1 : idx + 1;
      if (targetIdx < 0 || targetIdx >= m.items.length) return m;
      const next = [...m.items];
      const [moved] = next.splice(idx, 1);
      next.splice(targetIdx, 0, moved);
      return { ...m, items: next };
    });
  };

  // Multi-Minuta Management
  const handleSelectMinuta = (id: string) => {
    if (id === activeMinutaId) return;
    setActiveMinutaId(id);
    handleResetForm();
    const target = minutas.find((m) => m.id === id);
    if (target) {
      showToast(`Minuta ${target.metadata.numeroMinuta || '___'} selecionada.`);
    }
  };

  const handleCreateMinuta = () => {
    const nextNum = String(
      Math.max(
        0,
        ...minutas.map((m) => Number.parseInt(m.metadata.numeroMinuta, 10) || 0)
      ) + 1
    ).padStart(3, '0');
    const created = createSavedMinuta(
      { ...metadata, numeroMinuta: nextNum },
      []
    );
    setMinutas((prev) => [created, ...prev]);
    setActiveMinutaId(created.id);
    handleResetForm();
    showToast(`Nova Minuta ${nextNum} criada!`);
  };

  const handleDuplicateMinuta = (id: string) => {
    const src = minutas.find((m) => m.id === id);
    if (!src) return;
    const copy = createSavedMinuta(
      {
        ...src.metadata,
        numeroMinuta: `${src.metadata.numeroMinuta || '001'}-C`,
      },
      src.items.map((it) => ({
        ...it,
        id: `ato-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      }))
    );
    setMinutas((prev) => [copy, ...prev]);
    setActiveMinutaId(copy.id);
    showToast('Minuta duplicada!');
  };

  const handleDeleteMinuta = (id: string) => {
    if (minutas.length <= 1) return;
    if (!window.confirm('Deseja excluir esta minuta salva permanentemente?')) {
      return;
    }
    const remaining = minutas.filter((m) => m.id !== id);
    setMinutas(remaining);
    if (activeMinutaId === id) {
      setActiveMinutaId(remaining[0].id);
      handleResetForm();
    }
    showToast('Minuta excluída.');
  };

  const handleLoadExample005 = () => {
    const created = createSavedMinuta(
      EXEMPLO_MINUTA_005_METADATA,
      EXEMPLO_MINUTA_005_ITEMS
    );
    setMinutas((prev) => [created, ...prev]);
    setActiveMinutaId(created.id);
    handleResetForm();
    showToast('Exemplo MINUTA 005 carregado em um novo rascunho!');
  };

  const handleLoadExample009 = () => {
    const created = createSavedMinuta(
      DEFAULT_MINUTA_METADATA,
      EXEMPLO_MINUTA_009_ITEMS
    );
    setMinutas((prev) => [created, ...prev]);
    setActiveMinutaId(created.id);
    handleResetForm();
    showToast('Exemplo MINUTA 009 carregado em um novo rascunho!');
  };

  const handleClearCurrentActs = () => {
    if (
      items.length === 0 ||
      window.confirm('Deseja limpar todos os atos da Minuta atual?')
    ) {
      updateActiveMinuta((m) => ({ ...m, items: [] }));
      handleResetForm();
      showToast('Atos da minuta atual limpos.');
    }
  };

  // Tela de carregamento ao restaurar sessão
  if (authLoading) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center gap-4 text-white">
        <div className="w-14 h-14 bg-indigo-600 rounded-2xl flex items-center justify-center shadow-lg shadow-indigo-500/30">
          <Shield className="w-7 h-7" />
        </div>
        <div className="flex items-center gap-2.5 text-sm font-semibold text-slate-300">
          <Loader2 className="w-4 h-4 animate-spin text-indigo-400" />
          Verificando sessão...
        </div>
      </div>
    );
  }

  // Guarda de autenticação: exige login Supabase no padrão SecAdmin
  if (!loggedUser) {
    return <LoginScreen onLoginSuccess={handleLoginSuccess} />;
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-100 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors">
      <Header
        metadata={metadata}
        onMetadataChange={setMetadata}
        totalAtos={items.length}
        minutas={minutas}
        activeMinutaId={activeMinutaId}
        onSelectMinuta={handleSelectMinuta}
        onCreateMinuta={handleCreateMinuta}
        onDuplicateMinuta={handleDuplicateMinuta}
        onDeleteMinuta={handleDeleteMinuta}
        loggedUser={loggedUser}
        personnelRecords={personnelRecords}
        personnelColumns={personnelColumns}
        personnelTruncated={personnelTruncated}
        loadingPersonnel={loadingPersonnel}
        theme={theme}
        onToggleTheme={() =>
          setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))
        }
        onOpenEfetivoModal={() => setEfetivoModalOpen(true)}
        onLogout={() => void handleLogout()}
        onLoadExample005={handleLoadExample005}
        onLoadExample009={handleLoadExample009}
        onClearCurrentActs={handleClearCurrentActs}
        onNotify={showToast}
      />

      <main className="flex-1 max-w-[1440px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          {/* Coluna Esquerda: Formulário + Prévia do Ato Atual */}
          <div className="xl:col-span-6 space-y-6">
            <FormWizard
              step={step}
              onStepChange={setStep}
              values={formValues}
              onChange={handleFormChange}
              errors={errors}
              onNextStep={handleNextStep}
              onSubmitAct={handleSubmitAct}
              onResetForm={handleResetForm}
              isEditing={editingItemId !== null}
              onCancelEdit={handleResetForm}
              keepMilitary={keepMilitary}
              onKeepMilitaryChange={setKeepMilitary}
              personnelRecords={personnelRecords}
              personnelColumns={personnelColumns}
              personnelTruncated={personnelTruncated}
              isSupabaseConnected={true}
              loadingPersonnel={loadingPersonnel}
              personnelAccessWarning={personnelAccessWarning}
              onOpenAuthModal={() => setEfetivoModalOpen(true)}
              onNotify={showToast}
            />

            <ActPreviewCard
              act={liveAct}
              hasSelectedTipo={Boolean(formValues.tipoAfastamento)}
              customDraftText={customDraftText}
              onCustomDraftChange={setCustomDraftText}
              onNotify={showToast}
            />
          </div>

          {/* Coluna Direita: Montador da Minuta Completa */}
          <div className="xl:col-span-6 xl:sticky xl:top-6">
            <MinutaPreviewPanel
              metadata={metadata}
              items={items}
              onEditItem={handleEditItem}
              onDuplicateItem={handleDuplicateItem}
              onDeleteItem={handleDeleteItem}
              onMoveItem={handleMoveItem}
              onNotify={showToast}
            />
          </div>
        </div>
      </main>

      <SupabaseAuthModal
        open={efetivoModalOpen}
        onClose={() => setEfetivoModalOpen(false)}
        loggedUser={loggedUser}
        recordsCount={personnelRecords.length}
        loadingRecords={loadingPersonnel}
        loadError={personnelLoadError}
        accessWarning={personnelAccessWarning}
        detectedColumns={personnelColumns}
        onRefreshRecords={() => loadPersonnelData(true)}
        onLogout={handleLogout}
      />

      {/* Toast Notification com suporte a Undo */}
      {toast && (
        <div className="animate-toast-in fixed bottom-5 right-5 z-50 flex items-center gap-3 px-4 py-3 rounded-2xl bg-slate-950/95 backdrop-blur-md text-white text-sm font-medium shadow-2xl border border-indigo-500/40 max-w-md">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span className="leading-snug">{toast.message}</span>
          {toast.undo && (
            <button
              type="button"
              onClick={handleUndoDelete}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-xs font-bold text-white transition-colors shrink-0"
            >
              <Undo2 className="w-3.5 h-3.5" />
              Desfazer
            </button>
          )}
          <button
            type="button"
            onClick={() => setToast(null)}
            className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors shrink-0"
            aria-label="Fechar aviso"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}
