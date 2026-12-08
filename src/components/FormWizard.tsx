import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Award,
  Ban,
  Cake,
  Calculator,
  Calendar,
  CalendarCheck2,
  CalendarClock,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  ExternalLink,
  FilePlus2,
  FileSpreadsheet,
  GraduationCap,
  HeartPulse,
  Link2,
  RotateCcw,
  ScrollText,
  SlidersHorizontal,
  Sparkles,
  Star,
  Sun,
  User,
  UserCheck,
  Wand2,
  X,
  type LucideIcon,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import {
  MESES,
  POSTOS_GRADUACOES,
  QUADROS,
  TIPOS_CANCELAMENTO,
  TIPOS_LICENCA,
  TIPOS_REQUERIMENTO,
  getSectionForTipo,
  getSectionTitle,
} from '../data/formConfig';
import type {
  DetectedColumns,
  PersonnelRecord,
} from '../services/personnelService';
import type {
  FormValues,
  TipoAfastamento,
  ValidationErrors,
} from '../types/minuta';
import {
  addDaysToIsoDate,
  buildIdentificacaoMilitar,
  diffDaysInclusive,
  formatDateBR,
  getCategoriaMilitar,
} from '../utils/formatters';
import {
  buildSiblingSeiDocUrl,
  extractDocNumberFromSeiUrl,
  looksLikeUrl,
  normalizeSeiUrl,
} from '../utils/seiLinks';
import { buildElogioTemplate } from '../utils/textGenerators';
import { PersonnelAutocomplete } from './PersonnelAutocomplete';

interface FormWizardProps {
  step: 1 | 2;
  onStepChange: (step: 1 | 2) => void;
  values: FormValues;
  onChange: (patch: Partial<FormValues>) => void;
  errors: ValidationErrors;
  onNextStep: () => void;
  onSubmitAct: () => void;
  onResetForm: () => void;
  isEditing: boolean;
  onCancelEdit: () => void;
  keepMilitary: boolean;
  onKeepMilitaryChange: (keep: boolean) => void;
  personnelRecords: PersonnelRecord[];
  personnelColumns: DetectedColumns | null;
  personnelTruncated: boolean;
  isSupabaseConnected: boolean;
  loadingPersonnel: boolean;
  personnelAccessWarning: string | null;
  onOpenAuthModal: () => void;
  onNotify: (msg: string) => void;
}

const INPUT_CLASS =
  'w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors';

const SELECT_CLASS =
  'w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors';

interface TipoCategoryGroup {
  label: string;
  accent: string;
  items: {
    value: Exclude<TipoAfastamento, ''>;
    icon: LucideIcon;
    subtitle: string;
  }[];
}

const TIPO_CATEGORIES: TipoCategoryGroup[] = [
  {
    label: 'Férias, Abono e Requerimentos (3ª Parte)',
    accent: 'text-indigo-600 dark:text-indigo-400',
    items: [
      {
        value: 'Antecipação de Férias',
        icon: CalendarClock,
        subtitle: 'Calendário + período',
      },
      {
        value: 'Abono de Ponto Anual',
        icon: CalendarCheck2,
        subtitle: 'Concessão de dias',
      },
      {
        value: 'Abono Natalício',
        icon: Cake,
        subtitle: 'Concessão de 01 dia',
      },
      {
        value: 'Reprogramação de Férias',
        icon: Calendar,
        subtitle: 'Alteração de mês',
      },
      {
        value: 'Gozo de Férias',
        icon: Sun,
        subtitle: 'Início + Atesto',
      },
      {
        value: 'Requerimentos',
        icon: FileSpreadsheet,
        subtitle: 'Seletor dinâmico',
      },
    ],
  },
  {
    label: 'Justiça e Recompensas (4ª Parte)',
    accent: 'text-amber-600 dark:text-amber-400',
    items: [
      {
        value: 'Elogio',
        icon: Award,
        subtitle: 'Referência Elogiosa',
      },
      {
        value: 'Dispensa Recompensa',
        icon: Star,
        subtitle: 'Concessão de dispensa',
      },
    ],
  },
  {
    label: 'Saúde e Licenças (3ª Parte)',
    accent: 'text-rose-600 dark:text-rose-400',
    items: [
      {
        value: 'Atestados (LTSP)',
        icon: HeartPulse,
        subtitle: 'Saúde própria',
      },
      {
        value: 'Licenças',
        icon: Clock,
        subtitle: 'Paternidade, Luto...',
      },
    ],
  },
  {
    label: 'Administrativo e Ensino (2ª e 3ª Parte)',
    accent: 'text-emerald-600 dark:text-emerald-400',
    items: [
      {
        value: 'Curso',
        icon: GraduationCap,
        subtitle: '2ª Parte • Ensino',
      },
      {
        value: 'Cancelamento',
        icon: Ban,
        subtitle: 'Tornar sem efeito',
      },
      {
        value: 'Portaria',
        icon: ScrollText,
        subtitle: 'Ato normativo',
      },
    ],
  },
];

function getTodayIso(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return (
    <p className="mt-1.5 text-xs text-red-600 dark:text-red-400 flex items-center gap-1 font-medium">
      <AlertCircle className="w-3.5 h-3.5 shrink-0" />
      {message}
    </p>
  );
}

function Label({
  children,
  required,
  htmlFor,
  action,
}: {
  children: React.ReactNode;
  required?: boolean;
  htmlFor?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex items-center justify-between gap-2 mb-1.5">
      <label
        htmlFor={htmlFor}
        className="block text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-200"
      >
        {children}
        {required && <span className="text-red-500 ml-1">*</span>}
      </label>
      {action}
    </div>
  );
}

function QuickYearChips({
  currentValue,
  onSelect,
  years = ['2025', '2026', '2027'],
}: {
  currentValue: string;
  onSelect: (y: string) => void;
  years?: string[];
}) {
  return (
    <div className="flex items-center gap-1">
      {years.map((y) => (
        <button
          key={y}
          type="button"
          onClick={() => onSelect(y)}
          className={`px-1.5 py-0.5 rounded text-[10px] font-bold transition-colors ${
            currentValue === y
              ? 'bg-indigo-600 text-white'
              : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-indigo-100 dark:hover:bg-indigo-900/50'
          }`}
        >
          {y}
        </button>
      ))}
    </div>
  );
}

function TodayChip({ onSelect }: { onSelect: (iso: string) => void }) {
  return (
    <button
      type="button"
      onClick={() => onSelect(getTodayIso())}
      className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-slate-100 dark:bg-slate-800 text-indigo-600 dark:text-indigo-300 hover:bg-indigo-100 dark:hover:bg-indigo-900/50 transition-colors"
    >
      Hoje
    </button>
  );
}

function SeiDocRow({
  docId,
  docLabel,
  urlLabel,
  required,
  docValue,
  urlValue,
  docPlaceholder,
  urlPlaceholder = 'Cole o link do SEI (opcional)',
  docError,
  urlError,
  numeric = true,
  siblingBaseUrl,
  extraMiddle,
  onChangePair,
}: {
  docId: string;
  docLabel: string;
  urlLabel: string;
  required?: boolean;
  docValue: string;
  urlValue: string;
  docPlaceholder: string;
  urlPlaceholder?: string;
  docError?: string;
  urlError?: string;
  numeric?: boolean;
  siblingBaseUrl?: string;
  extraMiddle?: React.ReactNode;
  onChangePair: (nextDoc: string, nextUrl: string) => void;
}) {
  const validUrl = normalizeSeiUrl(urlValue);
  const siblingSuggestion =
    !urlValue.trim() && siblingBaseUrl
      ? buildSiblingSeiDocUrl(siblingBaseUrl, docValue)
      : null;

  const handleDocInput = (raw: string) => {
    if (looksLikeUrl(raw)) {
      const trimmedUrl = raw.trim();
      const extracted = extractDocNumberFromSeiUrl(trimmedUrl);
      onChangePair(extracted ?? docValue, trimmedUrl);
      return;
    }
    onChangePair(raw, urlValue);
  };

  const handleUrlInput = (raw: string) => {
    const extracted = !docValue.trim() ? extractDocNumberFromSeiUrl(raw) : null;
    onChangePair(extracted ?? docValue, raw);
  };

  return (
    <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-start">
      <div className={extraMiddle ? 'sm:col-span-4' : 'sm:col-span-4'}>
        <Label htmlFor={docId} required={required}>
          {docLabel}
        </Label>
        <input
          id={docId}
          type="text"
          inputMode={numeric ? 'numeric' : 'text'}
          value={docValue}
          onChange={(e) => handleDocInput(e.target.value)}
          placeholder={docPlaceholder}
          className={INPUT_CLASS}
        />
        <FieldError message={docError} />
      </div>

      {extraMiddle && <div className="sm:col-span-3">{extraMiddle}</div>}

      <div className={extraMiddle ? 'sm:col-span-5' : 'sm:col-span-8'}>
        <Label
          htmlFor={`${docId}Url`}
          action={
            validUrl ? (
              <a
                href={validUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-bold bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 transition-colors"
                title="Abrir documento no SEI em nova aba"
              >
                <ExternalLink className="w-2.5 h-2.5" />
                Abrir
              </a>
            ) : siblingSuggestion ? (
              <button
                type="button"
                onClick={() => onChangePair(docValue, siblingSuggestion)}
                className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-bold bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800 hover:bg-indigo-100 dark:hover:bg-indigo-900/60 transition-colors"
                title="Gerar link usando o mesmo processo do requerimento"
              >
                <Wand2 className="w-2.5 h-2.5" />
                Mesmo processo
              </button>
            ) : undefined
          }
        >
          {urlLabel}
        </Label>
        <div className="relative">
          <Link2
            className={`w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none ${
              validUrl
                ? 'text-emerald-600 dark:text-emerald-400'
                : 'text-slate-400 dark:text-slate-500'
            }`}
          />
          <input
            id={`${docId}Url`}
            type="url"
            value={urlValue}
            onChange={(e) => handleUrlInput(e.target.value)}
            placeholder={urlPlaceholder}
            className="w-full pl-8 pr-7 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs sm:text-sm text-slate-800 dark:text-slate-200 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors"
          />
          {urlValue && (
            <button
              type="button"
              onClick={() => onChangePair(docValue, '')}
              className="absolute right-2 top-1/2 -translate-y-1/2 p-0.5 rounded-full text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
              title="Limpar link"
              aria-label="Limpar link"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
        <FieldError message={urlError} />
      </div>
    </div>
  );
}

function SeiReqDefSection({
  reqId,
  reqValue,
  reqUrl,
  reqPlaceholder,
  reqError,
  reqUrlError,
  onReqChange,
  defDateId,
  defDateValue,
  onDefDateChange,
  defId,
  defRequired = true,
  defValue,
  defUrl,
  defPlaceholder,
  defError,
  defUrlError,
  onDefChange,
}: {
  reqId: string;
  reqValue: string;
  reqUrl: string;
  reqPlaceholder: string;
  reqError?: string;
  reqUrlError?: string;
  onReqChange: (doc: string, url: string) => void;
  defDateId?: string;
  defDateValue?: string;
  onDefDateChange?: (iso: string) => void;
  defId: string;
  defRequired?: boolean;
  defValue: string;
  defUrl: string;
  defPlaceholder: string;
  defError?: string;
  defUrlError?: string;
  onDefChange: (doc: string, url: string) => void;
}) {
  return (
    <div className="p-3.5 sm:p-4 rounded-xl bg-slate-50/90 dark:bg-slate-950/60 border border-slate-200/90 dark:border-slate-800 space-y-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 flex items-center gap-1.5">
          <Link2 className="w-3.5 h-3.5 text-indigo-500" />
          Documentos SEI &amp; Hiperlinks
        </span>
        <span className="text-[11px] text-slate-400 dark:text-slate-500">
          Cole o link do SEI para preencher o número automaticamente
        </span>
      </div>

      <SeiDocRow
        docId={reqId}
        docLabel="Requerimento DOC SEI"
        urlLabel="Link SEI (Requerimento)"
        required
        docValue={reqValue}
        urlValue={reqUrl}
        docPlaceholder={reqPlaceholder}
        urlPlaceholder="http://sei.df.gov.br/... (opcional)"
        docError={reqError}
        urlError={reqUrlError}
        onChangePair={onReqChange}
      />

      <div className="pt-3 border-t border-slate-200/70 dark:border-slate-800/80">
        <SeiDocRow
          docId={defId}
          docLabel="Deferimento DOC SEI"
          urlLabel="Link SEI (Deferimento)"
          required={defRequired}
          docValue={defValue}
          urlValue={defUrl}
          docPlaceholder={defPlaceholder}
          urlPlaceholder="http://sei.df.gov.br/... (opcional)"
          docError={defError}
          urlError={defUrlError}
          siblingBaseUrl={reqUrl}
          extraMiddle={
            defDateId && onDefDateChange ? (
              <div>
                <Label
                  htmlFor={defDateId}
                  action={<TodayChip onSelect={onDefDateChange} />}
                >
                  Data Deferim.
                </Label>
                <input
                  id={defDateId}
                  type="date"
                  value={defDateValue ?? ''}
                  onChange={(e) => onDefDateChange(e.target.value)}
                  className={INPUT_CLASS}
                />
              </div>
            ) : undefined
          }
          onChangePair={onDefChange}
        />
      </div>
    </div>
  );
}

function DateRangeHelper({
  days,
  startIso,
  endIso,
  onApplyEnd,
  onApplyDays,
}: {
  days: string;
  startIso: string;
  endIso: string;
  onApplyEnd: (iso: string) => void;
  onApplyDays: (daysStr: string) => void;
}) {
  const suggestedEnd =
    startIso && /^\d+$/.test(days.trim())
      ? addDaysToIsoDate(startIso, Number(days.trim()))
      : '';
  const suggestedDays = diffDaysInclusive(startIso, endIso);

  const showEnd = Boolean(suggestedEnd && suggestedEnd !== endIso);
  const showDays = Boolean(
    suggestedDays !== null && String(suggestedDays) !== days.trim()
  );

  if (!showEnd && !showDays) return null;

  return (
    <div className="flex flex-wrap gap-2 text-xs">
      {showEnd && (
        <button
          type="button"
          onClick={() => onApplyEnd(suggestedEnd)}
          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800 hover:bg-indigo-100 dark:hover:bg-indigo-900/60 font-medium transition-colors"
        >
          <Calculator className="w-3.5 h-3.5" />
          Calcular término: {formatDateBR(suggestedEnd)}
        </button>
      )}
      {showDays && suggestedDays !== null && (
        <button
          type="button"
          onClick={() => onApplyDays(String(suggestedDays))}
          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800 hover:bg-indigo-100 dark:hover:bg-indigo-900/60 font-medium transition-colors"
        >
          <Calculator className="w-3.5 h-3.5" />
          Usar {suggestedDays} {suggestedDays === 1 ? 'dia' : 'dias'}
        </button>
      )}
    </div>
  );
}

export function FormWizard({
  step,
  onStepChange,
  values,
  onChange,
  errors,
  onNextStep,
  onSubmitAct,
  onResetForm,
  isEditing,
  onCancelEdit,
  keepMilitary,
  onKeepMilitaryChange,
  personnelRecords,
  personnelColumns,
  personnelTruncated,
  isSupabaseConnected,
  loadingPersonnel,
  personnelAccessWarning,
  onOpenAuthModal,
  onNotify,
}: FormWizardProps) {
  const [showRankEditor, setShowRankEditor] = useState(false);

  const section = getSectionForTipo(values.tipoAfastamento);
  const sectionTitle = getSectionTitle(section);
  const isCivil = values.postoGraduacao === 'Funcionário Civil';
  const hasMilitaryIdentity = Boolean(
    values.nomeRequerente.trim() || values.matricula.trim() || values.postoGraduacao
  );

  // Atalho de teclado Ctrl+Enter na Etapa 2 para adicionar rapidamente
  useEffect(() => {
    if (step !== 2) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        e.preventDefault();
        onSubmitAct();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [step, onSubmitAct]);

  const handleSelectPersonnel = (record: PersonnelRecord) => {
    const patch: Partial<FormValues> = {
      nomeRequerente: record.nome,
    };
    if (record.matricula) patch.matricula = record.matricula;
    if (record.postoGraduacao) {
      patch.postoGraduacao = record.postoGraduacao;
      if (record.postoGraduacao === 'Funcionário Civil') {
        patch.quadro = '';
      }
    }
    if (record.quadro && record.postoGraduacao !== 'Funcionário Civil') {
      patch.quadro = record.quadro;
    }
    if (record.genero) {
      patch.genero = record.genero;
    }
    onChange(patch);
    setShowRankEditor(false);
    onNotify(
      `Militar selecionado: ${record.nome}${record.matricula ? ` (Matr. ${record.matricula})` : ''}`
    );
  };

  const handleSelectTipo = (
    tipo: Exclude<TipoAfastamento, ''>,
    autoAdvance = false
  ) => {
    const patch: Partial<FormValues> = { tipoAfastamento: tipo };
    if (
      tipo === 'Cancelamento' &&
      !values.cancelamentoCategoria &&
      values.postoGraduacao
    ) {
      const cat = getCategoriaMilitar(values.postoGraduacao);
      if (cat === 'Oficiais' || cat === 'Praças') {
        patch.cancelamentoCategoria = cat;
      }
    }
    onChange(patch);
    if (autoAdvance) {
      onStepChange(2);
    }
  };

  // Helper que atualiza Data Início/Término e auto-calcula dias automaticamente!
  const handleDateChangeWithAutoDays = (
    startField: keyof FormValues,
    endField: keyof FormValues,
    daysField: keyof FormValues,
    which: 'start' | 'end',
    newIso: string
  ) => {
    const nextStart = which === 'start' ? newIso : String(values[startField] ?? '');
    const nextEnd = which === 'end' ? newIso : String(values[endField] ?? '');
    const patch: Partial<FormValues> = {
      [which === 'start' ? startField : endField]: newIso,
    };
    const autoDays = diffDaysInclusive(nextStart, nextEnd);
    if (autoDays !== null) {
      (patch as Record<string, string>)[daysField] = String(autoDays);
    }
    onChange(patch);
  };

  const applyElogioTemplate = (estilo: 'individual' | 'recompensa') => {
    const generated = buildElogioTemplate(
      { ...values, elogioEstilo: estilo },
      estilo
    );
    onChange({
      elogioEstilo: estilo,
      referenciaElogiosa: generated,
    });
  };

  // === Blocos reutilizáveis com campos próprios de cada objeto ===
  const renderAntecipacaoFields = () => (
    <div className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div>
          <Label
            htmlFor="antecipacaoAnoReferencia"
            required
            action={
              <QuickYearChips
                currentValue={values.antecipacaoAnoReferencia}
                onSelect={(y) => onChange({ antecipacaoAnoReferencia: y })}
              />
            }
          >
            Exercício
          </Label>
          <input
            id="antecipacaoAnoReferencia"
            type="text"
            inputMode="numeric"
            maxLength={4}
            value={values.antecipacaoAnoReferencia}
            onChange={(e) =>
              onChange({ antecipacaoAnoReferencia: e.target.value })
            }
            placeholder="Ex.: 2026"
            className={INPUT_CLASS}
          />
          <FieldError message={errors.antecipacaoAnoReferencia} />
        </div>

        <div>
          <Label htmlFor="antecipacaoMesOrigem" required>
            Mês Previsto (Calendário)
          </Label>
          <select
            id="antecipacaoMesOrigem"
            value={values.antecipacaoMesOrigem}
            onChange={(e) =>
              onChange({
                antecipacaoMesOrigem: e.target
                  .value as FormValues['antecipacaoMesOrigem'],
              })
            }
            className={SELECT_CLASS}
          >
            <option value="">Selecione o mês</option>
            {MESES.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>
          <FieldError message={errors.antecipacaoMesOrigem} />
        </div>

        <div>
          <Label
            htmlFor="antecipacaoAnoOrigem"
            action={
              <QuickYearChips
                currentValue={values.antecipacaoAnoOrigem}
                onSelect={(y) => onChange({ antecipacaoAnoOrigem: y })}
                years={['2026', '2027']}
              />
            }
          >
            Ano Previsto
          </Label>
          <input
            id="antecipacaoAnoOrigem"
            type="text"
            inputMode="numeric"
            maxLength={4}
            value={values.antecipacaoAnoOrigem}
            onChange={(e) =>
              onChange({ antecipacaoAnoOrigem: e.target.value })
            }
            placeholder="Ex.: 2027"
            className={INPUT_CLASS}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div>
          <Label htmlFor="antecipacaoDataInicio" required>
            Data de Início:
          </Label>
          <input
            id="antecipacaoDataInicio"
            type="date"
            value={values.antecipacaoDataInicio}
            onChange={(e) =>
              handleDateChangeWithAutoDays(
                'antecipacaoDataInicio',
                'antecipacaoDataTermino',
                'antecipacaoQuantosDias',
                'start',
                e.target.value
              )
            }
            className={INPUT_CLASS}
          />
          <FieldError message={errors.antecipacaoDataInicio} />
        </div>

        <div>
          <Label htmlFor="antecipacaoDataTermino" required>
            Data de Término:
          </Label>
          <input
            id="antecipacaoDataTermino"
            type="date"
            value={values.antecipacaoDataTermino}
            onChange={(e) =>
              handleDateChangeWithAutoDays(
                'antecipacaoDataInicio',
                'antecipacaoDataTermino',
                'antecipacaoQuantosDias',
                'end',
                e.target.value
              )
            }
            className={INPUT_CLASS}
          />
          <FieldError message={errors.antecipacaoDataTermino} />
        </div>

        <div>
          <Label htmlFor="antecipacaoQuantosDias" required>
            Quantos dias
          </Label>
          <input
            id="antecipacaoQuantosDias"
            type="text"
            inputMode="numeric"
            value={values.antecipacaoQuantosDias}
            onChange={(e) =>
              onChange({ antecipacaoQuantosDias: e.target.value })
            }
            placeholder="Auto pelas datas"
            className={INPUT_CLASS}
          />
          <FieldError message={errors.antecipacaoQuantosDias} />
        </div>
      </div>

      <DateRangeHelper
        days={values.antecipacaoQuantosDias}
        startIso={values.antecipacaoDataInicio}
        endIso={values.antecipacaoDataTermino}
        onApplyEnd={(iso) => onChange({ antecipacaoDataTermino: iso })}
        onApplyDays={(d) => onChange({ antecipacaoQuantosDias: d })}
      />

      <SeiReqDefSection
        reqId="antecipacaoReqDocSei"
        reqValue={values.antecipacaoReqDocSei}
        reqUrl={values.antecipacaoReqDocSeiUrl}
        reqPlaceholder="Ex.: 219677236"
        reqError={errors.antecipacaoReqDocSei}
        reqUrlError={errors.antecipacaoReqDocSeiUrl}
        onReqChange={(doc, url) =>
          onChange({
            antecipacaoReqDocSei: doc,
            antecipacaoReqDocSeiUrl: url,
          })
        }
        defDateId="antecipacaoDataDeferimento"
        defDateValue={values.antecipacaoDataDeferimento}
        onDefDateChange={(iso) =>
          onChange({ antecipacaoDataDeferimento: iso })
        }
        defId="antecipacaoDefDocSei"
        defRequired={false}
        defValue={values.antecipacaoDefDocSei}
        defUrl={values.antecipacaoDefDocSeiUrl}
        defPlaceholder="Ex.: 220079217"
        defError={errors.antecipacaoDefDocSei}
        defUrlError={errors.antecipacaoDefDocSeiUrl}
        onDefChange={(doc, url) =>
          onChange({
            antecipacaoDefDocSei: doc,
            antecipacaoDefDocSeiUrl: url,
          })
        }
      />
    </div>
  );

  const renderAbonoFields = () => (
    <div className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div>
          <Label
            htmlFor="abonoAnoReferencia"
            required
            action={
              <QuickYearChips
                currentValue={values.abonoAnoReferencia}
                onSelect={(y) => onChange({ abonoAnoReferencia: y })}
              />
            }
          >
            Exercício
          </Label>
          <input
            id="abonoAnoReferencia"
            type="text"
            inputMode="numeric"
            maxLength={4}
            value={values.abonoAnoReferencia}
            onChange={(e) => onChange({ abonoAnoReferencia: e.target.value })}
            placeholder="Ex.: 2025"
            className={INPUT_CLASS}
          />
          <FieldError message={errors.abonoAnoReferencia} />
        </div>

        <div>
          <Label htmlFor="abonoQuantosDias">Quantos dias</Label>
          <input
            id="abonoQuantosDias"
            type="text"
            inputMode="numeric"
            value={values.abonoQuantosDias}
            onChange={(e) => onChange({ abonoQuantosDias: e.target.value })}
            placeholder="Auto pelas datas"
            className={INPUT_CLASS}
          />
          <FieldError message={errors.abonoQuantosDias} />
        </div>

        <div>
          <Label htmlFor="abonoDiasRestantes">Dias Restantes</Label>
          <input
            id="abonoDiasRestantes"
            type="text"
            inputMode="numeric"
            value={values.abonoDiasRestantes}
            onChange={(e) => onChange({ abonoDiasRestantes: e.target.value })}
            placeholder="Opcional"
            className={INPUT_CLASS}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <Label
            htmlFor="abonoDataInicio"
            required={!values.abonoDiasFracionados.trim()}
          >
            Data de Início:
          </Label>
          <input
            id="abonoDataInicio"
            type="date"
            value={values.abonoDataInicio}
            onChange={(e) =>
              handleDateChangeWithAutoDays(
                'abonoDataInicio',
                'abonoDataTermino',
                'abonoQuantosDias',
                'start',
                e.target.value
              )
            }
            className={INPUT_CLASS}
          />
          <FieldError message={errors.abonoDataInicio} />
        </div>

        <div>
          <Label
            htmlFor="abonoDataTermino"
            required={Boolean(values.abonoDataInicio)}
          >
            Data de Término:
          </Label>
          <input
            id="abonoDataTermino"
            type="date"
            value={values.abonoDataTermino}
            onChange={(e) =>
              handleDateChangeWithAutoDays(
                'abonoDataInicio',
                'abonoDataTermino',
                'abonoQuantosDias',
                'end',
                e.target.value
              )
            }
            className={INPUT_CLASS}
          />
          <FieldError message={errors.abonoDataTermino} />
        </div>
      </div>

      <DateRangeHelper
        days={values.abonoQuantosDias}
        startIso={values.abonoDataInicio}
        endIso={values.abonoDataTermino}
        onApplyEnd={(iso) => onChange({ abonoDataTermino: iso })}
        onApplyDays={(d) => onChange({ abonoQuantosDias: d })}
      />

      <div>
        <Label htmlFor="abonoDiasFracionados">
          Dias fracionados / não consecutivos (opcional)
        </Label>
        <input
          id="abonoDiasFracionados"
          type="text"
          value={values.abonoDiasFracionados}
          onChange={(e) => onChange({ abonoDiasFracionados: e.target.value })}
          placeholder="Use apenas se os dias não forem seguidos (ex.: 05, 07 e 09/11/2026)"
          className={INPUT_CLASS}
        />
      </div>

      <SeiReqDefSection
        reqId="abonoReqDocSei"
        reqValue={values.abonoReqDocSei}
        reqUrl={values.abonoReqDocSeiUrl}
        reqPlaceholder="Ex.: 219468558"
        reqError={errors.abonoReqDocSei}
        reqUrlError={errors.abonoReqDocSeiUrl}
        onReqChange={(doc, url) =>
          onChange({ abonoReqDocSei: doc, abonoReqDocSeiUrl: url })
        }
        defDateId="abonoDataDeferimento"
        defDateValue={values.abonoDataDeferimento}
        onDefDateChange={(iso) => onChange({ abonoDataDeferimento: iso })}
        defId="abonoDefDocSei"
        defValue={values.abonoDefDocSei}
        defUrl={values.abonoDefDocSeiUrl}
        defPlaceholder="Ex.: 220364255"
        defError={errors.abonoDefDocSei}
        defUrlError={errors.abonoDefDocSeiUrl}
        onDefChange={(doc, url) =>
          onChange({ abonoDefDocSei: doc, abonoDefDocSeiUrl: url })
        }
      />
    </div>
  );

  const renderAbonoNatalicioFields = () => (
    <div className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div>
          <Label
            htmlFor="abonoNatalicioAnoReferencia"
            required
            action={
              <QuickYearChips
                currentValue={values.abonoNatalicioAnoReferencia}
                onSelect={(y) =>
                  onChange({ abonoNatalicioAnoReferencia: y })
                }
              />
            }
          >
            Exercício
          </Label>
          <input
            id="abonoNatalicioAnoReferencia"
            type="text"
            inputMode="numeric"
            maxLength={4}
            value={values.abonoNatalicioAnoReferencia}
            onChange={(e) =>
              onChange({ abonoNatalicioAnoReferencia: e.target.value })
            }
            placeholder="Ex.: 2026"
            className={INPUT_CLASS}
          />
          <FieldError message={errors.abonoNatalicioAnoReferencia} />
        </div>

        <div>
          <Label htmlFor="abonoNatalicioData" required>
            Data do Gozo
          </Label>
          <input
            id="abonoNatalicioData"
            type="date"
            value={values.abonoNatalicioData}
            onChange={(e) =>
              onChange({ abonoNatalicioData: e.target.value })
            }
            className={INPUT_CLASS}
          />
          <FieldError message={errors.abonoNatalicioData} />
        </div>

        <div>
          <Label htmlFor="abonoNatalicioQuantosDias">Quantos dias</Label>
          <input
            id="abonoNatalicioQuantosDias"
            type="text"
            value="01 (um) dia"
            readOnly
            disabled
            className={`${INPUT_CLASS} bg-slate-100 dark:bg-slate-900 text-slate-600 dark:text-slate-400 cursor-not-allowed font-medium`}
          />
        </div>
      </div>

      <SeiReqDefSection
        reqId="abonoNatalicioReqDocSei"
        reqValue={values.abonoNatalicioReqDocSei}
        reqUrl={values.abonoNatalicioReqDocSeiUrl}
        reqPlaceholder="Ex.: 245416382"
        reqError={errors.abonoNatalicioReqDocSei}
        reqUrlError={errors.abonoNatalicioReqDocSeiUrl}
        onReqChange={(doc, url) =>
          onChange({
            abonoNatalicioReqDocSei: doc,
            abonoNatalicioReqDocSeiUrl: url,
          })
        }
        defDateId="abonoNatalicioDataDeferimento"
        defDateValue={values.abonoNatalicioDataDeferimento}
        onDefDateChange={(iso) =>
          onChange({ abonoNatalicioDataDeferimento: iso })
        }
        defId="abonoNatalicioDefDocSei"
        defValue={values.abonoNatalicioDefDocSei}
        defUrl={values.abonoNatalicioDefDocSeiUrl}
        defPlaceholder="Ex.: 220364255"
        defError={errors.abonoNatalicioDefDocSei}
        defUrlError={errors.abonoNatalicioDefDocSeiUrl}
        onDefChange={(doc, url) =>
          onChange({
            abonoNatalicioDefDocSei: doc,
            abonoNatalicioDefDocSeiUrl: url,
          })
        }
      />
    </div>
  );

  const renderReprogramacaoFields = () => (
    <div className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div>
          <Label
            htmlFor="reprogramacaoAnoReferencia"
            required
            action={
              <QuickYearChips
                currentValue={values.reprogramacaoAnoReferencia}
                onSelect={(y) => onChange({ reprogramacaoAnoReferencia: y })}
              />
            }
          >
            Exercício
          </Label>
          <input
            id="reprogramacaoAnoReferencia"
            type="text"
            inputMode="numeric"
            maxLength={4}
            value={values.reprogramacaoAnoReferencia}
            onChange={(e) =>
              onChange({ reprogramacaoAnoReferencia: e.target.value })
            }
            placeholder="Ex.: 2026"
            className={INPUT_CLASS}
          />
          <FieldError message={errors.reprogramacaoAnoReferencia} />
        </div>

        <div>
          <Label htmlFor="reprogramacaoMesOrigem" required>
            Mês de Origem
          </Label>
          <select
            id="reprogramacaoMesOrigem"
            value={values.reprogramacaoMesOrigem}
            onChange={(e) =>
              onChange({
                reprogramacaoMesOrigem: e.target
                  .value as FormValues['reprogramacaoMesOrigem'],
              })
            }
            className={SELECT_CLASS}
          >
            <option value="">Selecione o mês</option>
            {MESES.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>
          <FieldError message={errors.reprogramacaoMesOrigem} />
        </div>

        <div>
          <Label
            htmlFor="reprogramacaoAnoOrigem"
            action={
              <QuickYearChips
                currentValue={values.reprogramacaoAnoOrigem}
                onSelect={(y) => onChange({ reprogramacaoAnoOrigem: y })}
                years={['2026', '2027']}
              />
            }
          >
            Ano Origem
          </Label>
          <input
            id="reprogramacaoAnoOrigem"
            type="text"
            inputMode="numeric"
            maxLength={4}
            value={values.reprogramacaoAnoOrigem}
            onChange={(e) =>
              onChange({ reprogramacaoAnoOrigem: e.target.value })
            }
            placeholder="Ex.: 2027"
            className={INPUT_CLASS}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <Label htmlFor="reprogramacaoMesReprogramado" required>
            Mês Reprogramado (Novo Gozo)
          </Label>
          <select
            id="reprogramacaoMesReprogramado"
            value={values.reprogramacaoMesReprogramado}
            onChange={(e) =>
              onChange({
                reprogramacaoMesReprogramado: e.target
                  .value as FormValues['reprogramacaoMesReprogramado'],
              })
            }
            className={SELECT_CLASS}
          >
            <option value="">Selecione o mês</option>
            {MESES.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>
          <FieldError message={errors.reprogramacaoMesReprogramado} />
        </div>

        <div>
          <Label
            htmlFor="reprogramacaoAnoReprogramado"
            action={
              <QuickYearChips
                currentValue={values.reprogramacaoAnoReprogramado}
                onSelect={(y) => onChange({ reprogramacaoAnoReprogramado: y })}
                years={['2026', '2027']}
              />
            }
          >
            Ano Reprogramado
          </Label>
          <input
            id="reprogramacaoAnoReprogramado"
            type="text"
            inputMode="numeric"
            maxLength={4}
            value={values.reprogramacaoAnoReprogramado}
            onChange={(e) =>
              onChange({ reprogramacaoAnoReprogramado: e.target.value })
            }
            placeholder="Ex.: 2027"
            className={INPUT_CLASS}
          />
        </div>
      </div>

      <SeiReqDefSection
        reqId="reprogramacaoReqDocSei"
        reqValue={values.reprogramacaoReqDocSei}
        reqUrl={values.reprogramacaoReqDocSeiUrl}
        reqPlaceholder="Ex.: 220213952"
        reqError={errors.reprogramacaoReqDocSei}
        reqUrlError={errors.reprogramacaoReqDocSeiUrl}
        onReqChange={(doc, url) =>
          onChange({
            reprogramacaoReqDocSei: doc,
            reprogramacaoReqDocSeiUrl: url,
          })
        }
        defDateId="reprogramacaoDataDeferimento"
        defDateValue={values.reprogramacaoDataDeferimento}
        onDefDateChange={(iso) =>
          onChange({ reprogramacaoDataDeferimento: iso })
        }
        defId="reprogramacaoDefDocSei"
        defValue={values.reprogramacaoDefDocSei}
        defUrl={values.reprogramacaoDefDocSeiUrl}
        defPlaceholder="Ex.: 220230288"
        defError={errors.reprogramacaoDefDocSei}
        defUrlError={errors.reprogramacaoDefDocSeiUrl}
        onDefChange={(doc, url) =>
          onChange({
            reprogramacaoDefDocSei: doc,
            reprogramacaoDefDocSeiUrl: url,
          })
        }
      />
    </div>
  );

  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/90 dark:border-slate-800 shadow-sm overflow-hidden transition-colors">
      {/* Top Banner / Stepper */}
      <div className="bg-slate-50/80 dark:bg-slate-950/60 border-b border-slate-200 dark:border-slate-800 px-5 py-3.5">
        {isEditing && (
          <div className="mb-3 px-3 py-2 rounded-xl bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800/60 flex items-center justify-between gap-2 text-xs text-amber-900 dark:text-amber-200">
            <span className="font-semibold">
              Editando ato já adicionado à Minuta
            </span>
            <button
              type="button"
              onClick={onCancelEdit}
              className="underline font-medium hover:text-amber-700 dark:hover:text-amber-100"
            >
              Cancelar edição
            </button>
          </div>
        )}

        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 sm:gap-2.5 flex-wrap">
            <button
              type="button"
              onClick={() => onStepChange(1)}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
                step === 1
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <span
                className={`w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold ${
                  step === 1
                    ? 'bg-white text-indigo-700'
                    : 'bg-emerald-100 dark:bg-emerald-900/60 text-emerald-700 dark:text-emerald-300'
                }`}
              >
                {step === 2 ? '✓' : '1'}
              </span>
              Policial e Tipo
            </button>

            <span className="text-slate-300 dark:text-slate-600 font-bold">/</span>

            <button
              type="button"
              onClick={() => {
                if (values.tipoAfastamento) onStepChange(2);
                else onNextStep();
              }}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
                step === 2
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'bg-white dark:bg-slate-900 text-slate-500 dark:text-slate-400 border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <span
                className={`w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold ${
                  step === 2
                    ? 'bg-white text-indigo-700'
                    : 'bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                }`}
              >
                2
              </span>
              {values.tipoAfastamento ? sectionTitle : 'Detalhes'}
            </button>
          </div>

          <button
            type="button"
            onClick={onResetForm}
            className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors"
            title="Limpar campos do formulário atual"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Limpar
          </button>
        </div>
      </div>

      {/* Form Body */}
      <div className="p-5 sm:p-6 space-y-6">
        {step === 1 && (
          <>
            {/* SPOTLIGHT: Busca do Policial no TOPO */}
            <div className="p-4 rounded-2xl bg-indigo-50/60 dark:bg-indigo-950/25 border border-indigo-100 dark:border-indigo-900/50 space-y-3.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-indigo-700 dark:text-indigo-300 flex items-center gap-1.5">
                  <UserCheck className="w-4 h-4" />
                  1. Identificação do Policial / Servidor
                </span>
                <button
                  type="button"
                  onClick={() => setShowRankEditor((v) => !v)}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 dark:text-indigo-300 hover:underline"
                >
                  <SlidersHorizontal className="w-3.5 h-3.5" />
                  {showRankEditor ? 'Ocultar posto/quadro' : 'Editar posto / quadro'}
                  {showRankEditor ? (
                    <ChevronUp className="w-3.5 h-3.5" />
                  ) : (
                    <ChevronDown className="w-3.5 h-3.5" />
                  )}
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <PersonnelAutocomplete
                    id="nomeRequerente"
                    variant="spotlight"
                    mode="name"
                    value={values.nomeRequerente}
                    onChange={(nome) => onChange({ nomeRequerente: nome })}
                    onSelectPersonnel={handleSelectPersonnel}
                    records={personnelRecords}
                    detectedColumns={personnelColumns}
                    truncated={personnelTruncated}
                    isConnected={isSupabaseConnected}
                    loadingRecords={loadingPersonnel}
                    accessWarning={personnelAccessWarning}
                    onOpenAuthModal={onOpenAuthModal}
                  />
                </div>

                <div>
                  <PersonnelAutocomplete
                    id="matricula"
                    variant="spotlight"
                    mode="matricula"
                    showHelper={false}
                    alignDropdown="right"
                    value={values.matricula}
                    onChange={(matricula) => onChange({ matricula })}
                    onSelectPersonnel={handleSelectPersonnel}
                    records={personnelRecords}
                    detectedColumns={personnelColumns}
                    truncated={personnelTruncated}
                    isConnected={isSupabaseConnected}
                    loadingRecords={loadingPersonnel}
                    placeholder="Matrícula..."
                  />
                </div>
              </div>

              {/* Card compacto com resumo do militar selecionado */}
              {hasMilitaryIdentity && !showRankEditor && (
                <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-indigo-200/80 dark:border-indigo-800/50">
                  <div className="flex items-center gap-2 flex-wrap text-xs">
                    {values.postoGraduacao ? (
                      <span className="px-2 py-0.5 rounded-md bg-indigo-600 text-white font-bold">
                        {values.postoGraduacao}
                      </span>
                    ) : (
                      <span className="px-2 py-0.5 rounded-md bg-amber-100 dark:bg-amber-900/50 text-amber-800 dark:text-amber-200 font-semibold">
                        Sem posto
                      </span>
                    )}
                    {values.quadro && !isCivil && (
                      <span className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 font-bold">
                        {values.quadro}
                      </span>
                    )}
                    <span className="font-bold text-slate-900 dark:text-white">
                      {values.nomeRequerente.trim().toUpperCase() || '—'}
                    </span>
                    {values.matricula && (
                      <span className="font-mono text-slate-500 dark:text-slate-400">
                        Matr. {values.matricula}
                      </span>
                    )}
                  </div>

                  {/* Toggle rápido de gênero + limpar policial */}
                  <div className="flex items-center gap-2">
                    <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800 p-0.5 rounded-lg">
                      <button
                        type="button"
                        onClick={() => onChange({ genero: 'M' })}
                        className={`px-2 py-0.5 rounded-md text-[11px] font-bold transition-colors ${
                          values.genero === 'M'
                            ? 'bg-white dark:bg-slate-700 text-indigo-700 dark:text-indigo-300 shadow-xs'
                            : 'text-slate-500 dark:text-slate-400'
                        }`}
                      >
                        Masc.
                      </button>
                      <button
                        type="button"
                        onClick={() => onChange({ genero: 'F' })}
                        className={`px-2 py-0.5 rounded-md text-[11px] font-bold transition-colors ${
                          values.genero === 'F'
                            ? 'bg-white dark:bg-slate-700 text-indigo-700 dark:text-indigo-300 shadow-xs'
                            : 'text-slate-500 dark:text-slate-400'
                        }`}
                      >
                        Fem.
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        onChange({
                          postoGraduacao: '',
                          quadro: '',
                          genero: 'M',
                          nomeRequerente: '',
                          matricula: '',
                        })
                      }
                      className="p-1 rounded-lg text-slate-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors"
                      title="Limpar policial selecionado"
                      aria-label="Limpar policial selecionado"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )}

              {/* Seletor completo expansível de Posto / Graduação / Quadro / Gênero */}
              {showRankEditor && (
                <div className="pt-3 border-t border-indigo-200/70 dark:border-indigo-900/60 space-y-4">
                  <div>
                    <Label>Posto / Graduação:</Label>
                    <div className="grid grid-cols-3 sm:grid-cols-5 gap-1.5">
                      {POSTOS_GRADUACOES.map((posto) => {
                        const selected = values.postoGraduacao === posto;
                        return (
                          <button
                            key={posto}
                            type="button"
                            onClick={() =>
                              onChange({
                                postoGraduacao: selected ? '' : posto,
                                quadro:
                                  posto === 'Funcionário Civil'
                                    ? ''
                                    : values.quadro,
                              })
                            }
                            className={`px-2 py-1.5 rounded-lg text-xs font-semibold border text-center transition-all ${
                              selected
                                ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                                : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-indigo-400'
                            } ${posto === 'Funcionário Civil' ? 'col-span-2' : ''}`}
                          >
                            {posto}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <Label>Quadro</Label>
                      <div className="grid grid-cols-3 gap-1.5">
                        {QUADROS.map((q) => {
                          const selected = values.quadro === q;
                          return (
                            <button
                              key={q}
                              type="button"
                              disabled={isCivil}
                              onClick={() =>
                                onChange({ quadro: selected ? '' : q })
                              }
                              className={`px-2 py-1.5 rounded-lg text-xs font-semibold border transition-all ${
                                isCivil
                                  ? 'bg-slate-100 dark:bg-slate-800 text-slate-400 border-slate-200 dark:border-slate-700 cursor-not-allowed'
                                  : selected
                                    ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                                    : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-indigo-400'
                              }`}
                            >
                              {q}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div>
                      <Label>Concordância (Gênero)</Label>
                      <div className="grid grid-cols-2 gap-1.5">
                        <button
                          type="button"
                          onClick={() => onChange({ genero: 'M' })}
                          className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold border whitespace-nowrap transition-all ${
                            values.genero === 'M'
                              ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                              : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                          }`}
                        >
                          Masculino (ao)
                        </button>
                        <button
                          type="button"
                          onClick={() => onChange({ genero: 'F' })}
                          className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold border whitespace-nowrap transition-all ${
                            values.genero === 'F'
                              ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                              : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                          }`}
                        >
                          Feminino (à)
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* 2. Tipo de afastamento / publicação categorizado com ícones */}
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-2">
                <Label required>2. Selecione o tipo de publicação:</Label>
                <span className="text-[11px] text-slate-400 dark:text-slate-500 hidden sm:inline">
                  Dica: clique duplo avança direto
                </span>
              </div>

              <div className="space-y-4">
                {TIPO_CATEGORIES.map((group) => (
                  <div key={group.label} className="space-y-2">
                    <div
                      className={`text-[11px] font-bold uppercase tracking-wider ${group.accent}`}
                    >
                      {group.label}
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                      {group.items.map(({ value, icon: Icon, subtitle }) => {
                        const selected = values.tipoAfastamento === value;
                        return (
                          <button
                            key={value}
                            type="button"
                            onClick={() => handleSelectTipo(value, false)}
                            onDoubleClick={() => handleSelectTipo(value, true)}
                            className={`group flex items-center gap-2.5 px-3 py-2.5 rounded-xl border text-left transition-all ${
                              selected
                                ? 'bg-indigo-50 dark:bg-indigo-950/60 border-indigo-500 ring-2 ring-indigo-500/20 shadow-xs'
                                : 'bg-white dark:bg-slate-950/60 border-slate-200 dark:border-slate-800 hover:border-indigo-300 dark:hover:border-indigo-700 hover:bg-slate-50 dark:hover:bg-slate-800/60'
                            }`}
                          >
                            <div
                              className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 transition-colors ${
                                selected
                                  ? 'bg-indigo-600 text-white'
                                  : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 group-hover:text-indigo-600 dark:group-hover:text-indigo-400'
                              }`}
                            >
                              <Icon className="w-4 h-4" />
                            </div>
                            <div className="min-w-0 flex-1">
                              <div
                                className={`text-xs font-bold leading-tight truncate ${
                                  selected
                                    ? 'text-indigo-950 dark:text-white'
                                    : 'text-slate-800 dark:text-slate-200'
                                }`}
                              >
                                {value}
                              </div>
                              <div className="text-[10.5px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                                {subtitle}
                              </div>
                            </div>
                            {selected && (
                              <span className="w-5 h-5 rounded-full bg-indigo-600 text-white flex items-center justify-center shrink-0">
                                <Check className="w-3 h-3" />
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
              <FieldError message={errors.tipoAfastamento} />
            </div>

            {/* Footer Step 1 */}
            <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex items-center justify-end">
              <button
                type="button"
                onClick={onNextStep}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold shadow-sm shadow-indigo-500/20 transition-all active:scale-[0.99]"
              >
                Avançar para {values.tipoAfastamento ? sectionTitle : 'Detalhes'}
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </>
        )}

        {step === 2 && (
          <>
            {/* Resumo da Seção Atual */}
            <div className="flex items-center justify-between gap-3 px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800">
              <div className="flex items-center gap-2.5 min-w-0">
                <User className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0" />
                <div className="text-xs sm:text-sm truncate">
                  <span className="font-semibold text-slate-900 dark:text-white">
                    {buildIdentificacaoMilitar(values, true, 'Matr.')}
                  </span>
                  <span className="mx-2 text-slate-300 dark:text-slate-600">•</span>
                  <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-indigo-600 text-white font-semibold text-xs">
                    {sectionTitle}
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => onStepChange(1)}
                className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline shrink-0"
              >
                Trocar tipo
              </button>
            </div>

            {/* 1. ANTECIPAÇÃO DE FÉRIAS */}
            {section === 'antecipacao' && renderAntecipacaoFields()}

            {/* 2. ABONO DE PONTO ANUAL */}
            {section === 'abono' && renderAbonoFields()}

            {/* 2B. ABONO NATALÍCIO */}
            {section === 'abono_natalicio' && renderAbonoNatalicioFields()}

            {/* 3. REPROGRAMAÇÃO DE FÉRIAS */}
            {section === 'reprogramacao' && renderReprogramacaoFields()}

            {/* 4. REQUERIMENTOS (troca dinâmica por objeto) */}
            {section === 'requerimentos' && (
              <div className="space-y-5">
                <div>
                  <Label required>Objeto do Requerimento</Label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {TIPOS_REQUERIMENTO.map((opt) => (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => onChange({ requerimentoTipo: opt })}
                        className={`px-3 py-2.5 rounded-xl text-xs sm:text-sm font-semibold border transition-all ${
                          values.requerimentoTipo === opt
                            ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                            : 'bg-white dark:bg-slate-950 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800'
                        }`}
                      >
                        {opt === 'Abono' ? 'Abono de Ponto Anual' : opt}
                      </button>
                    ))}
                  </div>
                  <FieldError message={errors.requerimentoTipo} />
                </div>

                {!values.requerimentoTipo ? (
                  <div className="p-5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-dashed border-slate-300 dark:border-slate-700 text-center text-xs text-slate-500 dark:text-slate-400">
                    Selecione acima o objeto do requerimento para exibir seus campos específicos.
                  </div>
                ) : (
                  <div className="pt-4 border-t border-slate-200 dark:border-slate-800">
                    {values.requerimentoTipo === 'Antecipação de Férias' &&
                      renderAntecipacaoFields()}
                    {values.requerimentoTipo === 'Abono' && renderAbonoFields()}
                    {values.requerimentoTipo === 'Abono Natalício' &&
                      renderAbonoNatalicioFields()}
                    {values.requerimentoTipo === 'Reprogramação de Férias' &&
                      renderReprogramacaoFields()}
                  </div>
                )}
              </div>
            )}

            {/* 5. DISPENSA RECOMPENSA */}
            {section === 'dispensa' && (
              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <Label htmlFor="dispensaDataInicio" required>
                      Data de Início:
                    </Label>
                    <input
                      id="dispensaDataInicio"
                      type="date"
                      value={values.dispensaDataInicio}
                      onChange={(e) =>
                        handleDateChangeWithAutoDays(
                          'dispensaDataInicio',
                          'dispensaDataTermino',
                          'dispensaQuantosDias',
                          'start',
                          e.target.value
                        )
                      }
                      className={INPUT_CLASS}
                    />
                    <FieldError message={errors.dispensaDataInicio} />
                  </div>

                  <div>
                    <Label htmlFor="dispensaDataTermino" required>
                      Data de Término:
                    </Label>
                    <input
                      id="dispensaDataTermino"
                      type="date"
                      value={values.dispensaDataTermino}
                      onChange={(e) =>
                        handleDateChangeWithAutoDays(
                          'dispensaDataInicio',
                          'dispensaDataTermino',
                          'dispensaQuantosDias',
                          'end',
                          e.target.value
                        )
                      }
                      className={INPUT_CLASS}
                    />
                    <FieldError message={errors.dispensaDataTermino} />
                  </div>

                  <div>
                    <Label htmlFor="dispensaQuantosDias" required>
                      Quantos dias
                    </Label>
                    <input
                      id="dispensaQuantosDias"
                      type="text"
                      inputMode="numeric"
                      value={values.dispensaQuantosDias}
                      onChange={(e) =>
                        onChange({ dispensaQuantosDias: e.target.value })
                      }
                      placeholder="Auto pelas datas"
                      className={INPUT_CLASS}
                    />
                    <FieldError message={errors.dispensaQuantosDias} />
                  </div>
                </div>

                <DateRangeHelper
                  days={values.dispensaQuantosDias}
                  startIso={values.dispensaDataInicio}
                  endIso={values.dispensaDataTermino}
                  onApplyEnd={(iso) => onChange({ dispensaDataTermino: iso })}
                  onApplyDays={(d) => onChange({ dispensaQuantosDias: d })}
                />

                <div className="p-3.5 rounded-xl bg-slate-50/90 dark:bg-slate-950/60 border border-slate-200/90 dark:border-slate-800">
                  <SeiDocRow
                    docId="dispensaDocSei"
                    docLabel="DOC / Processo SEI"
                    urlLabel="Link SEI (opcional)"
                    required
                    numeric={false}
                    docValue={values.dispensaDocSei}
                    urlValue={values.dispensaDocSeiUrl}
                    docPlaceholder="Ex.: 219140204"
                    urlPlaceholder="http://sei.df.gov.br/... (opcional)"
                    docError={errors.dispensaDocSei}
                    urlError={errors.dispensaDocSeiUrl}
                    onChangePair={(doc, url) =>
                      onChange({ dispensaDocSei: doc, dispensaDocSeiUrl: url })
                    }
                  />
                </div>

                <div>
                  <Label htmlFor="dispensaMotivo">
                    Motivo / Observação (opcional)
                  </Label>
                  <textarea
                    id="dispensaMotivo"
                    rows={3}
                    value={values.dispensaMotivo}
                    onChange={(e) =>
                      onChange({ dispensaMotivo: e.target.value })
                    }
                    placeholder="Opcional: complemento sobre a concessão da dispensa..."
                    className={INPUT_CLASS}
                  />
                </div>
              </div>
            )}

            {/* 6. ATESTADOS (LTSP) */}
            {section === 'ltsp' && (
              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <Label htmlFor="ltspDataInicio" required>
                      Data de Início:
                    </Label>
                    <input
                      id="ltspDataInicio"
                      type="date"
                      value={values.ltspDataInicio}
                      onChange={(e) =>
                        handleDateChangeWithAutoDays(
                          'ltspDataInicio',
                          'ltspDataTermino',
                          'ltspQuantosDias',
                          'start',
                          e.target.value
                        )
                      }
                      className={INPUT_CLASS}
                    />
                    <FieldError message={errors.ltspDataInicio} />
                  </div>

                  <div>
                    <Label htmlFor="ltspDataTermino" required>
                      Data de Término:
                    </Label>
                    <input
                      id="ltspDataTermino"
                      type="date"
                      value={values.ltspDataTermino}
                      onChange={(e) =>
                        handleDateChangeWithAutoDays(
                          'ltspDataInicio',
                          'ltspDataTermino',
                          'ltspQuantosDias',
                          'end',
                          e.target.value
                        )
                      }
                      className={INPUT_CLASS}
                    />
                    <FieldError message={errors.ltspDataTermino} />
                  </div>

                  <div>
                    <Label htmlFor="ltspQuantosDias" required>
                      Quantos dias
                    </Label>
                    <input
                      id="ltspQuantosDias"
                      type="text"
                      inputMode="numeric"
                      value={values.ltspQuantosDias}
                      onChange={(e) =>
                        onChange({ ltspQuantosDias: e.target.value })
                      }
                      placeholder="Auto pelas datas"
                      className={INPUT_CLASS}
                    />
                    <FieldError message={errors.ltspQuantosDias} />
                  </div>
                </div>

                <DateRangeHelper
                  days={values.ltspQuantosDias}
                  startIso={values.ltspDataInicio}
                  endIso={values.ltspDataTermino}
                  onApplyEnd={(iso) => onChange({ ltspDataTermino: iso })}
                  onApplyDays={(d) => onChange({ ltspQuantosDias: d })}
                />

                <div className="p-3.5 rounded-xl bg-slate-50/90 dark:bg-slate-950/60 border border-slate-200/90 dark:border-slate-800">
                  <SeiDocRow
                    docId="ltspProcessoSei"
                    docLabel="Processo / DOC SEI"
                    urlLabel="Link SEI (opcional)"
                    required
                    numeric={false}
                    docValue={values.ltspProcessoSei}
                    urlValue={values.ltspProcessoSeiUrl}
                    docPlaceholder="Ex.: 00054-00012345/2026-00"
                    urlPlaceholder="http://sei.df.gov.br/... (opcional)"
                    docError={errors.ltspProcessoSei}
                    urlError={errors.ltspProcessoSeiUrl}
                    onChangePair={(doc, url) =>
                      onChange({ ltspProcessoSei: doc, ltspProcessoSeiUrl: url })
                    }
                  />
                </div>
              </div>
            )}

            {/* 7. LICENÇAS */}
            {section === 'licencas' && (
              <div className="space-y-4">
                <div>
                  <Label required>Qual o tipo?</Label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {TIPOS_LICENCA.map((opt) => (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => onChange({ licencaTipo: opt })}
                        className={`px-3 py-2.5 rounded-xl text-sm font-medium border text-left transition-all ${
                          values.licencaTipo === opt
                            ? 'bg-indigo-600 text-white border-indigo-600'
                            : 'bg-white dark:bg-slate-950 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800'
                        }`}
                      >
                        {opt === 'Outro' ? 'Outro (especificar)' : opt}
                      </button>
                    ))}
                  </div>
                  <FieldError message={errors.licencaTipo} />
                </div>

                {values.licencaTipo === 'Outro' && (
                  <div>
                    <Label htmlFor="licencaTipoOutro" required>
                      Especifique a licença
                    </Label>
                    <input
                      id="licencaTipoOutro"
                      type="text"
                      value={values.licencaTipoOutro}
                      onChange={(e) =>
                        onChange({ licencaTipoOutro: e.target.value })
                      }
                      placeholder="Ex.: Licença Especial / Núpcias"
                      className={INPUT_CLASS}
                    />
                    <FieldError message={errors.licencaTipoOutro} />
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="licencaDataInicio" required>
                      Data de Início:
                    </Label>
                    <input
                      id="licencaDataInicio"
                      type="date"
                      value={values.licencaDataInicio}
                      onChange={(e) =>
                        onChange({ licencaDataInicio: e.target.value })
                      }
                      className={INPUT_CLASS}
                    />
                    <FieldError message={errors.licencaDataInicio} />
                  </div>
                  <div>
                    <Label htmlFor="licencaDataTermino" required>
                      Data de Término:
                    </Label>
                    <input
                      id="licencaDataTermino"
                      type="date"
                      value={values.licencaDataTermino}
                      onChange={(e) =>
                        onChange({ licencaDataTermino: e.target.value })
                      }
                      className={INPUT_CLASS}
                    />
                    <FieldError message={errors.licencaDataTermino} />
                  </div>
                </div>
              </div>
            )}

            {/* 8. GOZO DE FÉRIAS */}
            {section === 'gozo_ferias' && (
              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <Label
                      htmlFor="gozoAnoReferencia"
                      required
                      action={
                        <QuickYearChips
                          currentValue={values.gozoAnoReferencia}
                          onSelect={(y) => onChange({ gozoAnoReferencia: y })}
                        />
                      }
                    >
                      Ano Ref.
                    </Label>
                    <input
                      id="gozoAnoReferencia"
                      type="text"
                      inputMode="numeric"
                      maxLength={4}
                      value={values.gozoAnoReferencia}
                      onChange={(e) =>
                        onChange({ gozoAnoReferencia: e.target.value })
                      }
                      placeholder="Ex.: 2025"
                      className={INPUT_CLASS}
                    />
                    <FieldError message={errors.gozoAnoReferencia} />
                  </div>

                  <div>
                    <Label htmlFor="gozoMesGozo" required>
                      Mês de Gozo
                    </Label>
                    <select
                      id="gozoMesGozo"
                      value={values.gozoMesGozo}
                      onChange={(e) =>
                        onChange({
                          gozoMesGozo: e.target
                            .value as FormValues['gozoMesGozo'],
                        })
                      }
                      className={SELECT_CLASS}
                    >
                      <option value="">Selecione o mês</option>
                      {MESES.map((m) => (
                        <option key={m} value={m}>
                          {m}
                        </option>
                      ))}
                    </select>
                    <FieldError message={errors.gozoMesGozo} />
                  </div>

                  <div>
                    <Label
                      htmlFor="gozoAnoGozo"
                      required
                      action={
                        <QuickYearChips
                          currentValue={values.gozoAnoGozo}
                          onSelect={(y) => onChange({ gozoAnoGozo: y })}
                          years={['2026', '2027']}
                        />
                      }
                    >
                      Ano Gozo
                    </Label>
                    <input
                      id="gozoAnoGozo"
                      type="text"
                      inputMode="numeric"
                      maxLength={4}
                      value={values.gozoAnoGozo}
                      onChange={(e) =>
                        onChange({ gozoAnoGozo: e.target.value })
                      }
                      placeholder="Ex.: 2026"
                      className={INPUT_CLASS}
                    />
                    <FieldError message={errors.gozoAnoGozo} />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <Label htmlFor="gozoDataInicio" required>
                      Data de Início:
                    </Label>
                    <input
                      id="gozoDataInicio"
                      type="date"
                      value={values.gozoDataInicio}
                      onChange={(e) =>
                        handleDateChangeWithAutoDays(
                          'gozoDataInicio',
                          'gozoDataTermino',
                          'gozoQuantosDias',
                          'start',
                          e.target.value
                        )
                      }
                      className={INPUT_CLASS}
                    />
                    <FieldError message={errors.gozoDataInicio} />
                  </div>

                  <div>
                    <Label htmlFor="gozoDataTermino" required>
                      Data de Término:
                    </Label>
                    <input
                      id="gozoDataTermino"
                      type="date"
                      value={values.gozoDataTermino}
                      onChange={(e) =>
                        handleDateChangeWithAutoDays(
                          'gozoDataInicio',
                          'gozoDataTermino',
                          'gozoQuantosDias',
                          'end',
                          e.target.value
                        )
                      }
                      className={INPUT_CLASS}
                    />
                    <FieldError message={errors.gozoDataTermino} />
                  </div>

                  <div>
                    <Label htmlFor="gozoQuantosDias" required>
                      Quantos dias
                    </Label>
                    <input
                      id="gozoQuantosDias"
                      type="text"
                      inputMode="numeric"
                      value={values.gozoQuantosDias}
                      onChange={(e) =>
                        onChange({ gozoQuantosDias: e.target.value })
                      }
                      placeholder="Auto pelas datas"
                      className={INPUT_CLASS}
                    />
                    <FieldError message={errors.gozoQuantosDias} />
                  </div>
                </div>

                <DateRangeHelper
                  days={values.gozoQuantosDias}
                  startIso={values.gozoDataInicio}
                  endIso={values.gozoDataTermino}
                  onApplyEnd={(iso) => onChange({ gozoDataTermino: iso })}
                  onApplyDays={(d) => onChange({ gozoQuantosDias: d })}
                />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="gozoDiasRestantes" required>
                      Dias Restantes
                    </Label>
                    <input
                      id="gozoDiasRestantes"
                      type="text"
                      inputMode="numeric"
                      value={values.gozoDiasRestantes}
                      onChange={(e) =>
                        onChange({ gozoDiasRestantes: e.target.value })
                      }
                      placeholder="Inteiro (ex.: 15 ou 0)"
                      className={INPUT_CLASS}
                    />
                    <FieldError message={errors.gozoDiasRestantes} />
                  </div>

                  <div>
                    <Label htmlFor="gozoNumeroAtesto" required>
                      Nº do Atesto
                    </Label>
                    <input
                      id="gozoNumeroAtesto"
                      type="text"
                      inputMode="numeric"
                      value={values.gozoNumeroAtesto}
                      onChange={(e) =>
                        onChange({ gozoNumeroAtesto: e.target.value })
                      }
                      placeholder="Somente número"
                      className={INPUT_CLASS}
                    />
                    <FieldError message={errors.gozoNumeroAtesto} />
                  </div>
                </div>
              </div>
            )}

            {/* 9. CURSOS */}
            {section === 'cursos' && (
              <div className="space-y-4">
                <div>
                  <Label htmlFor="cursoNome" required>
                    Nome do Curso
                  </Label>
                  <input
                    id="cursoNome"
                    type="text"
                    value={values.cursoNome}
                    onChange={(e) => onChange({ cursoNome: e.target.value })}
                    placeholder="Ex.: Curso de Gestão e Fiscalização de Contratos"
                    className={INPUT_CLASS}
                  />
                  <FieldError message={errors.cursoNome} />
                </div>

                <div>
                  <Label htmlFor="cursoRealizadoPor" required>
                    Realizado por
                  </Label>
                  <input
                    id="cursoRealizadoPor"
                    type="text"
                    value={values.cursoRealizadoPor}
                    onChange={(e) =>
                      onChange({ cursoRealizadoPor: e.target.value })
                    }
                    placeholder="Ex.: Escola Nacional de Administração Pública (ENAP)"
                    className={INPUT_CLASS}
                  />
                  <FieldError message={errors.cursoRealizadoPor} />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <Label htmlFor="cursoDataInicio">Data de Início:</Label>
                    <input
                      id="cursoDataInicio"
                      type="date"
                      value={values.cursoDataInicio}
                      onChange={(e) =>
                        onChange({ cursoDataInicio: e.target.value })
                      }
                      className={INPUT_CLASS}
                    />
                  </div>
                  <div>
                    <Label htmlFor="cursoDataTermino">Data de Término:</Label>
                    <input
                      id="cursoDataTermino"
                      type="date"
                      value={values.cursoDataTermino}
                      onChange={(e) =>
                        onChange({ cursoDataTermino: e.target.value })
                      }
                      className={INPUT_CLASS}
                    />
                  </div>
                  <div>
                    <Label htmlFor="cursoCargaHoraria" required>
                      Carga Horária
                    </Label>
                    <input
                      id="cursoCargaHoraria"
                      type="text"
                      inputMode="numeric"
                      value={values.cursoCargaHoraria}
                      onChange={(e) =>
                        onChange({ cursoCargaHoraria: e.target.value })
                      }
                      placeholder="Horas (ex.: 40)"
                      className={INPUT_CLASS}
                    />
                    <FieldError message={errors.cursoCargaHoraria} />
                  </div>
                </div>

                <SeiReqDefSection
                  reqId="cursoReqDocSei"
                  reqValue={values.cursoReqDocSei}
                  reqUrl={values.cursoReqDocSeiUrl}
                  reqPlaceholder="Somente número"
                  reqError={errors.cursoReqDocSei}
                  reqUrlError={errors.cursoReqDocSeiUrl}
                  onReqChange={(doc, url) =>
                    onChange({ cursoReqDocSei: doc, cursoReqDocSeiUrl: url })
                  }
                  defId="cursoDefDocSei"
                  defValue={values.cursoDefDocSei}
                  defUrl={values.cursoDefDocSeiUrl}
                  defPlaceholder="Número maior que 0"
                  defError={errors.cursoDefDocSei}
                  defUrlError={errors.cursoDefDocSeiUrl}
                  onDefChange={(doc, url) =>
                    onChange({ cursoDefDocSei: doc, cursoDefDocSeiUrl: url })
                  }
                />
              </div>
            )}

            {/* 10. PORTARIAS */}
            {section === 'portarias' && (
              <div className="space-y-4">
                <div>
                  <Label htmlFor="portariaNumero" required>
                    Número da Portaria
                  </Label>
                  <input
                    id="portariaNumero"
                    type="text"
                    value={values.portariaNumero}
                    onChange={(e) =>
                      onChange({ portariaNumero: e.target.value })
                    }
                    placeholder="Ex.: 045/2026-DLF"
                    className={INPUT_CLASS}
                  />
                  <FieldError message={errors.portariaNumero} />
                </div>

                <div>
                  <Label htmlFor="portariaTexto" required>
                    Insira abaixo o texto da Portaria
                  </Label>
                  <textarea
                    id="portariaTexto"
                    rows={10}
                    value={values.portariaTexto}
                    onChange={(e) =>
                      onChange({ portariaTexto: e.target.value })
                    }
                    placeholder="Digite ou cole o texto completo da Portaria..."
                    className={`${INPUT_CLASS} leading-relaxed`}
                  />
                  <FieldError message={errors.portariaTexto} />
                </div>
              </div>
            )}

            {/* 11. CANCELAMENTO */}
            {section === 'cancelamento' && (
              <div className="space-y-4">
                <div>
                  <Label required>Requerimento a cancelar</Label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {TIPOS_CANCELAMENTO.map((opt) => (
                      <button
                        key={opt}
                        type="button"
                        onClick={() =>
                          onChange(
                            opt === 'Abono Natalício'
                              ? {
                                  cancelamentoRequerimento: opt,
                                  cancelamentoQuantosDias: '1',
                                  cancelamentoDataTermino: '',
                                }
                              : { cancelamentoRequerimento: opt }
                          )
                        }
                        className={`px-3 py-2.5 rounded-xl text-xs sm:text-sm font-medium border transition-all ${
                          values.cancelamentoRequerimento === opt
                            ? 'bg-indigo-600 text-white border-indigo-600'
                            : 'bg-white dark:bg-slate-950 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800'
                        }`}
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                  <FieldError message={errors.cancelamentoRequerimento} />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <Label htmlFor="cancelamentoBcgNumero" required>
                      BCG Nº
                    </Label>
                    <input
                      id="cancelamentoBcgNumero"
                      type="text"
                      inputMode="numeric"
                      value={values.cancelamentoBcgNumero}
                      onChange={(e) =>
                        onChange({ cancelamentoBcgNumero: e.target.value })
                      }
                      placeholder="Ex.: 215"
                      className={INPUT_CLASS}
                    />
                    <FieldError message={errors.cancelamentoBcgNumero} />
                  </div>

                  <div>
                    <Label htmlFor="cancelamentoDataBcg" required>
                      DATA DO BCG
                    </Label>
                    <input
                      id="cancelamentoDataBcg"
                      type="date"
                      value={values.cancelamentoDataBcg}
                      onChange={(e) =>
                        onChange({ cancelamentoDataBcg: e.target.value })
                      }
                      className={INPUT_CLASS}
                    />
                    <FieldError message={errors.cancelamentoDataBcg} />
                  </div>

                  <div>
                    <Label
                      htmlFor="cancelamentoExercicio"
                      required
                      action={
                        <QuickYearChips
                          currentValue={values.cancelamentoExercicio}
                          onSelect={(y) => onChange({ cancelamentoExercicio: y })}
                        />
                      }
                    >
                      Exercício
                    </Label>
                    <input
                      id="cancelamentoExercicio"
                      type="text"
                      inputMode="numeric"
                      value={values.cancelamentoExercicio}
                      onChange={(e) =>
                        onChange({ cancelamentoExercicio: e.target.value })
                      }
                      placeholder="Ex.: 2026"
                      className={INPUT_CLASS}
                    />
                    <FieldError message={errors.cancelamentoExercicio} />
                  </div>
                </div>

                <div>
                  <Label required>Oficiais ou Praças</Label>
                  <div className="grid grid-cols-2 gap-2.5 max-w-sm">
                    {(['Oficiais', 'Praças'] as const).map((cat) => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => onChange({ cancelamentoCategoria: cat })}
                        className={`px-3 py-2 rounded-xl text-sm font-medium border transition-all ${
                          values.cancelamentoCategoria === cat
                            ? 'bg-indigo-600 text-white border-indigo-600'
                            : 'bg-white dark:bg-slate-950 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800'
                        }`}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                  <FieldError message={errors.cancelamentoCategoria} />
                </div>

                {values.cancelamentoRequerimento === 'Reprogramação de Férias' ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-100 dark:border-slate-800">
                    <div>
                      <Label htmlFor="cancelamentoMesOrigem">
                        Mês de Origem (opcional)
                      </Label>
                      <select
                        id="cancelamentoMesOrigem"
                        value={values.cancelamentoMesOrigem}
                        onChange={(e) =>
                          onChange({
                            cancelamentoMesOrigem: e.target
                              .value as FormValues['cancelamentoMesOrigem'],
                          })
                        }
                        className={SELECT_CLASS}
                      >
                        <option value="">Opcional</option>
                        {MESES.map((m) => (
                          <option key={m} value={m}>
                            {m}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <Label htmlFor="cancelamentoMesReprogramado">
                        Mês Reprogramado (opcional)
                      </Label>
                      <select
                        id="cancelamentoMesReprogramado"
                        value={values.cancelamentoMesReprogramado}
                        onChange={(e) =>
                          onChange({
                            cancelamentoMesReprogramado: e.target
                              .value as FormValues['cancelamentoMesReprogramado'],
                          })
                        }
                        className={SELECT_CLASS}
                      >
                        <option value="">Opcional</option>
                        {MESES.map((m) => (
                          <option key={m} value={m}>
                            {m}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                ) : values.cancelamentoRequerimento === 'Abono Natalício' ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-100 dark:border-slate-800">
                    <div>
                      <Label htmlFor="cancelamentoQuantosDias">
                        Quantos dias
                      </Label>
                      <input
                        id="cancelamentoQuantosDias"
                        type="text"
                        value="01 (um) dia"
                        readOnly
                        disabled
                        className={`${INPUT_CLASS} bg-slate-100 dark:bg-slate-900 text-slate-600 dark:text-slate-400 cursor-not-allowed font-medium`}
                      />
                    </div>
                    <div>
                      <Label htmlFor="cancelamentoDataInicio">
                        Data do Abono (opcional)
                      </Label>
                      <input
                        id="cancelamentoDataInicio"
                        type="date"
                        value={values.cancelamentoDataInicio}
                        onChange={(e) =>
                          onChange({
                            cancelamentoDataInicio: e.target.value,
                            cancelamentoDataTermino: '',
                          })
                        }
                        className={INPUT_CLASS}
                      />
                    </div>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 border-t border-slate-100 dark:border-slate-800">
                    <div>
                      <Label htmlFor="cancelamentoQuantosDias">
                        Quantos dias (opcional)
                      </Label>
                      <input
                        id="cancelamentoQuantosDias"
                        type="text"
                        value={values.cancelamentoQuantosDias}
                        onChange={(e) =>
                          onChange({ cancelamentoQuantosDias: e.target.value })
                        }
                        placeholder="Ex.: 10"
                        className={INPUT_CLASS}
                      />
                    </div>
                    <div>
                      <Label htmlFor="cancelamentoDataInicio">
                        Data de Início:
                      </Label>
                      <input
                        id="cancelamentoDataInicio"
                        type="date"
                        value={values.cancelamentoDataInicio}
                        onChange={(e) =>
                          onChange({ cancelamentoDataInicio: e.target.value })
                        }
                        className={INPUT_CLASS}
                      />
                    </div>
                    <div>
                      <Label htmlFor="cancelamentoDataTermino">
                        Data de Término:
                      </Label>
                      <input
                        id="cancelamentoDataTermino"
                        type="date"
                        value={values.cancelamentoDataTermino}
                        onChange={(e) =>
                          onChange({ cancelamentoDataTermino: e.target.value })
                        }
                        className={INPUT_CLASS}
                      />
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* 12. ELOGIO */}
            {section === 'elogio' && (
              <div className="space-y-4">
                <div className="p-4 rounded-xl bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/50 space-y-3">
                  <div className="flex items-center gap-2 text-xs font-semibold text-amber-900 dark:text-amber-300 uppercase tracking-wide">
                    <Sparkles className="w-4 h-4 text-pmdf-gold" />
                    Modelos prontos do PDF (MINUTA 009)
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() => applyElogioTemplate('individual')}
                      className={`px-3 py-2.5 rounded-xl text-left border text-xs transition-all ${
                        values.elogioEstilo === 'individual'
                          ? 'bg-white dark:bg-slate-900 border-pmdf-gold shadow-sm ring-2 ring-pmdf-gold/30'
                          : 'bg-white/80 dark:bg-slate-900/60 border-amber-200 dark:border-amber-900/50 hover:bg-white dark:hover:bg-slate-900'
                      }`}
                    >
                      <div className="font-bold text-slate-900 dark:text-white">
                        Modelo 1 – Referência Elogiosa Individual
                      </div>
                      <div className="text-slate-600 dark:text-slate-400 mt-0.5">
                        Preenche estrutura formal completa (ex.: MAJ Leonardo)
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => applyElogioTemplate('recompensa')}
                      className={`px-3 py-2.5 rounded-xl text-left border text-xs transition-all ${
                        values.elogioEstilo === 'recompensa'
                          ? 'bg-white dark:bg-slate-900 border-pmdf-gold shadow-sm ring-2 ring-pmdf-gold/30'
                          : 'bg-white/80 dark:bg-slate-900/60 border-amber-200 dark:border-amber-900/50 hover:bg-white dark:hover:bg-slate-900'
                      }`}
                    >
                      <div className="font-bold text-slate-900 dark:text-white">
                        Modelo 2 – Elogio + Dispensa Recompensa
                      </div>
                      <div className="text-slate-600 dark:text-slate-400 mt-0.5">
                        Com Considerandos e dias de dispensa (ex.: MAJ Fernanda)
                      </div>
                    </button>
                  </div>

                  {values.elogioEstilo === 'recompensa' && (
                    <div className="flex items-center gap-3 pt-1">
                      <label
                        htmlFor="elogioDiasDispensa"
                        className="text-xs font-semibold text-amber-950 dark:text-amber-200"
                      >
                        Dias de dispensa recompensa:
                      </label>
                      <input
                        id="elogioDiasDispensa"
                        type="number"
                        min={1}
                        max={30}
                        value={values.elogioDiasDispensa}
                        onChange={(e) =>
                          onChange({ elogioDiasDispensa: e.target.value })
                        }
                        className="w-20 px-2.5 py-1 rounded-md border border-amber-300 dark:border-amber-700 bg-white dark:bg-slate-900 text-sm font-semibold text-slate-900 dark:text-white"
                      />
                      <button
                        type="button"
                        onClick={() => applyElogioTemplate('recompensa')}
                        className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
                      >
                        Aplicar dias no texto
                      </button>
                    </div>
                  )}
                </div>

                <div>
                  <Label htmlFor="referenciaElogiosa" required>
                    Referência Elogiosa
                  </Label>
                  <textarea
                    id="referenciaElogiosa"
                    rows={12}
                    value={values.referenciaElogiosa}
                    onChange={(e) =>
                      onChange({ referenciaElogiosa: e.target.value })
                    }
                    placeholder="Digite ou clique em um dos modelos do PDF acima para preencher automaticamente a Referência Elogiosa..."
                    className={`${INPUT_CLASS} leading-relaxed`}
                  />
                  <FieldError message={errors.referenciaElogiosa} />
                </div>
              </div>
            )}

            {/* Footer Step 2: Manter Militar + Voltar + Adicionar (Ctrl+Enter) */}
            <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-3">
              {!isEditing && (
                <label className="inline-flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={keepMilitary}
                    onChange={(e) => onKeepMilitaryChange(e.target.checked)}
                    className="w-4 h-4 rounded border-slate-300 dark:border-slate-600 text-indigo-600 focus:ring-indigo-500"
                  />
                  <span>
                    Manter este militar selecionado para lançar outro ato em seguida
                  </span>
                </label>
              )}

              <div className="flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => onStepChange(1)}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-sm font-semibold transition-colors"
                >
                  <ArrowLeft className="w-4 h-4" />
                  Voltar
                </button>

                <button
                  type="button"
                  onClick={onSubmitAct}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold shadow-sm transition-all active:scale-[0.99]"
                  title="Atalho: Ctrl + Enter"
                >
                  {isEditing ? (
                    <>
                      <CheckCircle2 className="w-4 h-4" />
                      Salvar Alterações na Minuta
                    </>
                  ) : (
                    <>
                      <FilePlus2 className="w-4 h-4" />
                      Adicionar Ato à Minuta
                      <kbd className="hidden sm:inline-block ml-1 px-1.5 py-0.5 text-[10px] font-mono bg-emerald-700/80 rounded border border-emerald-500/50">
                        Ctrl+↵
                      </kbd>
                    </>
                  )}
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
