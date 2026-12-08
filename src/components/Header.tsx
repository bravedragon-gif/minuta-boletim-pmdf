import {
  Check,
  ChevronDown,
  CopyPlus,
  Database,
  FilePlus2,
  FileText,
  FolderOpen,
  LogOut,
  Moon,
  Settings2,
  Shield,
  Sparkles,
  Sun,
  Trash2,
  X,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type {
  DetectedColumns,
  LoggedInUser,
  PersonnelRecord,
} from '../services/personnelService';
import type {
  MinutaMetadata,
  SavedMinuta,
  ThemeMode,
} from '../types/minuta';
import { PersonnelAutocomplete } from './PersonnelAutocomplete';

interface HeaderProps {
  metadata: MinutaMetadata;
  onMetadataChange: (next: MinutaMetadata) => void;
  totalAtos: number;
  minutas: SavedMinuta[];
  activeMinutaId: string;
  onSelectMinuta: (id: string) => void;
  onCreateMinuta: () => void;
  onDuplicateMinuta: (id: string) => void;
  onDeleteMinuta: (id: string) => void;
  loggedUser: LoggedInUser;
  personnelRecords: PersonnelRecord[];
  personnelColumns: DetectedColumns | null;
  personnelTruncated: boolean;
  loadingPersonnel: boolean;
  theme: ThemeMode;
  onToggleTheme: () => void;
  onOpenEfetivoModal: () => void;
  onLogout: () => void;
  onLoadExample005: () => void;
  onLoadExample009: () => void;
  onClearCurrentActs: () => void;
  onNotify: (msg: string) => void;
}

function getUserInitials(user: LoggedInUser): string {
  const words = user.nome.trim().split(/\s+/).filter(Boolean);
  if (words.length >= 2) {
    return `${words[0][0]}${words[words.length - 1][0]}`.toUpperCase();
  }
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return user.matr.slice(0, 2) || 'PM';
}

export function Header({
  metadata,
  onMetadataChange,
  totalAtos,
  minutas,
  activeMinutaId,
  onSelectMinuta,
  onCreateMinuta,
  onDuplicateMinuta,
  onDeleteMinuta,
  loggedUser,
  personnelRecords,
  personnelColumns,
  personnelTruncated,
  loadingPersonnel,
  theme,
  onToggleTheme,
  onOpenEfetivoModal,
  onLogout,
  onLoadExample005,
  onLoadExample009,
  onClearCurrentActs,
  onNotify,
}: HeaderProps) {
  const [configOpen, setConfigOpen] = useState(false);
  const [minutasMenuOpen, setMinutasMenuOpen] = useState(false);
  const [modelsMenuOpen, setModelsMenuOpen] = useState(false);

  const minutasMenuRef = useRef<HTMLDivElement | null>(null);
  const modelsMenuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (
        minutasMenuRef.current &&
        !minutasMenuRef.current.contains(e.target as Node)
      ) {
        setMinutasMenuOpen(false);
      }
      if (
        modelsMenuRef.current &&
        !modelsMenuRef.current.contains(e.target as Node)
      ) {
        setModelsMenuOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMinutasMenuOpen(false);
        setModelsMenuOpen(false);
        setConfigOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const userShortName = [loggedUser.grad, loggedUser.nome.split(' ')[0]]
    .filter(Boolean)
    .join(' ');

  const handleSelectSignatario = (record: PersonnelRecord) => {
    const nextNome = record.nome.toUpperCase();
    const nextMatr =
      record.matricula || record.matrNorm || metadata.assinanteMatricula;
    onMetadataChange({
      ...metadata,
      assinanteNome: nextNome,
      assinanteMatricula: nextMatr,
    });
    onNotify(
      `Signatário preenchido: ${nextNome}${nextMatr ? ` - ${nextMatr}` : ''}`
    );
  };

  return (
    <header className="bg-gradient-to-r from-pmdf-navy via-slate-950 to-pmdf-navy text-white border-b border-white/10 shadow-lg relative z-40">
      <div className="h-1 bg-gradient-to-r from-indigo-500 via-pmdf-gold to-indigo-500" />
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-3">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3.5">
          {/* Esquerda: Marca + Seletor de Minutas Salvas */}
          <div className="flex items-center gap-3 flex-wrap">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-indigo-700 ring-1 ring-white/15 flex items-center justify-center shrink-0 shadow-lg shadow-indigo-950/50">
              <Shield className="w-5 h-5 text-white" />
            </div>

            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-base sm:text-lg font-extrabold tracking-tight">
                  Publicações – Minuta
                </h1>

                {/* Seletor de Minutas Salvas */}
                <div ref={minutasMenuRef} className="relative">
                  <button
                    type="button"
                    onClick={() => {
                      setMinutasMenuOpen((v) => !v);
                      setModelsMenuOpen(false);
                    }}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-500/15 hover:bg-amber-500/25 text-amber-200 border border-amber-400/35 transition-colors"
                    title="Alternar entre minutas salvas ou criar nova minuta"
                  >
                    <FolderOpen className="w-3.5 h-3.5" />
                    <span>
                      MINUTA {metadata.numeroMinuta || '___'} • {totalAtos}{' '}
                      {totalAtos === 1 ? 'ato' : 'atos'}
                    </span>
                    <ChevronDown className="w-3.5 h-3.5 opacity-80" />
                  </button>

                  {minutasMenuOpen && (
                    <div className="absolute left-0 mt-2 w-80 sm:w-96 rounded-2xl bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 border border-slate-200 dark:border-slate-700 shadow-2xl overflow-hidden z-50">
                      <div className="px-4 py-3 bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
                        <div>
                          <div className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                            Minutas Salvas ({minutas.length})
                          </div>
                          <div className="text-[11px] text-slate-500 dark:text-slate-400">
                            Alterne entre rascunhos sem perder dados
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            onCreateMinuta();
                            setMinutasMenuOpen(false);
                          }}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shadow-sm"
                        >
                          <FilePlus2 className="w-3.5 h-3.5" />
                          Nova
                        </button>
                      </div>

                      <div className="max-h-72 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800">
                        {minutas.map((m) => {
                          const isActive = m.id === activeMinutaId;
                          return (
                            <div
                              key={m.id}
                              className={`px-4 py-2.5 flex items-center justify-between gap-2 transition-colors ${
                                isActive
                                  ? 'bg-indigo-50/80 dark:bg-indigo-950/50'
                                  : 'hover:bg-slate-50 dark:hover:bg-slate-800/60'
                              }`}
                            >
                              <button
                                type="button"
                                onClick={() => {
                                  onSelectMinuta(m.id);
                                  setMinutasMenuOpen(false);
                                }}
                                className="flex-1 text-left min-w-0"
                              >
                                <div className="flex items-center gap-1.5">
                                  {isActive && (
                                    <Check className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400 shrink-0" />
                                  )}
                                  <span className="text-xs font-bold truncate">
                                    MINUTA {m.metadata.numeroMinuta || '___'} •{' '}
                                    {m.metadata.tipoBoletim}
                                  </span>
                                </div>
                                <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                                  {m.items.length}{' '}
                                  {m.items.length === 1 ? 'ato' : 'atos'} •{' '}
                                  {m.metadata.tituloAtos || 'Sem título'}
                                </div>
                              </button>

                              <div className="flex items-center gap-1 shrink-0">
                                <button
                                  type="button"
                                  onClick={() => {
                                    onDuplicateMinuta(m.id);
                                    setMinutasMenuOpen(false);
                                  }}
                                  className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 dark:hover:bg-slate-800"
                                  title="Duplicar minuta"
                                >
                                  <CopyPlus className="w-3.5 h-3.5" />
                                </button>
                                {minutas.length > 1 && (
                                  <button
                                    type="button"
                                    onClick={() => onDeleteMinuta(m.id)}
                                    className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40"
                                    title="Excluir minuta"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              <p className="text-[11px] text-slate-400 mt-0.5 truncate max-w-md">
                {metadata.tituloAtos || 'Polícia Militar do Distrito Federal'}
              </p>
            </div>
          </div>

          {/* Direita: Controles limpos */}
          <div className="flex items-center gap-2 flex-wrap">
            {/* Status Efetivo */}
            <button
              type="button"
              onClick={onOpenEfetivoModal}
              className="inline-flex items-center gap-1.5 px-2.5 py-2 rounded-xl text-xs font-semibold transition-colors border bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-200 border-emerald-400/30"
              title="Base de efetivo conectada ao Supabase"
            >
              <Database className="w-3.5 h-3.5" />
              {loadingPersonnel
                ? 'Sincronizando...'
                : `Efetivo (${personnelRecords.length})`}
            </button>

            {/* Cabeçalho da Minuta */}
            <button
              type="button"
              onClick={() => setConfigOpen((v) => !v)}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold transition-colors border ${
                configOpen
                  ? 'bg-indigo-600 text-white border-indigo-500 shadow-sm'
                  : 'bg-white/10 hover:bg-white/15 text-slate-100 border-white/15'
              }`}
            >
              {configOpen ? (
                <>
                  <X className="w-3.5 h-3.5" />
                  Fechar Cabeçalho
                </>
              ) : (
                <>
                  <Settings2 className="w-3.5 h-3.5" />
                  Cabeçalho
                </>
              )}
            </button>

            {/* Dropdown Modelos / Ações */}
            <div ref={modelsMenuRef} className="relative">
              <button
                type="button"
                onClick={() => {
                  setModelsMenuOpen((v) => !v);
                  setMinutasMenuOpen(false);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-white/10 hover:bg-white/15 text-slate-100 border border-white/15 transition-colors"
              >
                <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                Modelos
                <ChevronDown className="w-3.5 h-3.5 opacity-75" />
              </button>

              {modelsMenuOpen && (
                <div className="absolute right-0 mt-2 w-64 rounded-xl bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 border border-slate-200 dark:border-slate-700 shadow-2xl overflow-hidden z-50 py-1">
                  <button
                    type="button"
                    onClick={() => {
                      onLoadExample005();
                      setModelsMenuOpen(false);
                    }}
                    className="w-full px-3.5 py-2.5 text-left text-xs hover:bg-slate-50 dark:hover:bg-slate-800 flex items-start gap-2.5"
                  >
                    <FileText className="w-4 h-4 text-indigo-500 shrink-0 mt-0.5" />
                    <div>
                      <div className="font-bold">Exemplo Minuta 005</div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">
                        Requerimentos, Abono, Reprogramação e Dispensa
                      </div>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      onLoadExample009();
                      setModelsMenuOpen(false);
                    }}
                    className="w-full px-3.5 py-2.5 text-left text-xs hover:bg-slate-50 dark:hover:bg-slate-800 flex items-start gap-2.5"
                  >
                    <Sparkles className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                    <div>
                      <div className="font-bold">Exemplo Minuta 009</div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">
                        Referências Elogiosas (Individual e Recompensa)
                      </div>
                    </div>
                  </button>

                  <div className="my-1 border-t border-slate-100 dark:border-slate-800" />

                  <button
                    type="button"
                    onClick={() => {
                      onCreateMinuta();
                      setModelsMenuOpen(false);
                    }}
                    className="w-full px-3.5 py-2 text-left text-xs hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center gap-2 font-semibold text-indigo-600 dark:text-indigo-400"
                  >
                    <FilePlus2 className="w-3.5 h-3.5" />
                    Criar Nova Minuta em Branco
                  </button>

                  {totalAtos > 0 && (
                    <button
                      type="button"
                      onClick={() => {
                        onClearCurrentActs();
                        setModelsMenuOpen(false);
                      }}
                      className="w-full px-3.5 py-2 text-left text-xs hover:bg-red-50 dark:hover:bg-red-950/40 flex items-center gap-2 font-semibold text-red-600 dark:text-red-400"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Limpar atos desta minuta
                    </button>
                  )}
                </div>
              )}
            </div>

            {/* Alternar Dark / Light Mode */}
            <button
              type="button"
              onClick={onToggleTheme}
              className="p-2 rounded-xl bg-white/10 hover:bg-white/15 text-slate-200 border border-white/15 transition-colors"
              title={
                theme === 'dark'
                  ? 'Alternar para Modo Claro'
                  : 'Alternar para Modo Escuro'
              }
              aria-label="Alternar tema"
            >
              {theme === 'dark' ? (
                <Sun className="w-4 h-4 text-amber-300" />
              ) : (
                <Moon className="w-4 h-4 text-indigo-300" />
              )}
            </button>

            {/* Chip Usuário + Sair */}
            <div className="flex items-center gap-1.5 pl-1.5 pr-1 py-1 rounded-xl bg-white/5 border border-white/15">
              <div className="w-7 h-7 rounded-lg bg-indigo-500/30 border border-indigo-400/40 flex items-center justify-center text-[11px] font-bold text-indigo-200">
                {getUserInitials(loggedUser)}
              </div>
              <span className="hidden sm:inline text-xs font-semibold text-slate-200 pr-1 max-w-[130px] truncate">
                {userShortName || loggedUser.matr}
              </span>
              <button
                type="button"
                onClick={onLogout}
                className="p-1.5 rounded-lg hover:bg-red-500/30 text-slate-300 hover:text-white transition-colors"
                title="Sair da conta"
                aria-label="Sair"
              >
                <LogOut className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* Painel expansível: Cabeçalho da Minuta */}
        {configOpen && (
          <div className="mt-4 pt-4 border-t border-white/10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            <div>
              <label
                htmlFor="meta-numero-minuta"
                className="block text-xs font-medium text-slate-300 mb-1"
              >
                Nº da Minuta
              </label>
              <input
                id="meta-numero-minuta"
                type="text"
                value={metadata.numeroMinuta}
                onChange={(e) =>
                  onMetadataChange({ ...metadata, numeroMinuta: e.target.value })
                }
                placeholder="005"
                className="w-full px-3 py-2 rounded-lg bg-white/10 border border-white/20 text-sm text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-400"
              />
            </div>

            <div>
              <label
                htmlFor="meta-tipo-boletim"
                className="block text-xs font-medium text-slate-300 mb-1"
              >
                Tipo de Boletim
              </label>
              <input
                id="meta-tipo-boletim"
                type="text"
                value={metadata.tipoBoletim}
                onChange={(e) =>
                  onMetadataChange({ ...metadata, tipoBoletim: e.target.value })
                }
                placeholder="Boletim Ostensivo"
                className="w-full px-3 py-2 rounded-lg bg-white/10 border border-white/20 text-sm text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-400"
              />
            </div>

            <div className="sm:col-span-2 lg:col-span-1">
              <label
                htmlFor="meta-titulo-atos"
                className="block text-xs font-medium text-slate-300 mb-1"
              >
                Título dos Atos
              </label>
              <input
                id="meta-titulo-atos"
                type="text"
                value={metadata.tituloAtos}
                onChange={(e) =>
                  onMetadataChange({ ...metadata, tituloAtos: e.target.value })
                }
                placeholder="ATOS DO DIRETOR DE INFRAESTRUTURA"
                className="w-full px-3 py-2 rounded-lg bg-white/10 border border-white/20 text-sm text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-400"
              />
            </div>

            <div>
              <label
                htmlFor="meta-signatario-nome"
                className="block text-xs font-medium text-slate-300 mb-1"
              >
                Signatário (Nome)
              </label>
              <PersonnelAutocomplete
                id="meta-signatario-nome"
                variant="dark"
                mode="name"
                showHelper={false}
                alignDropdown="right"
                value={metadata.assinanteNome}
                onChange={(nome) =>
                  onMetadataChange({ ...metadata, assinanteNome: nome })
                }
                onSelectPersonnel={handleSelectSignatario}
                records={personnelRecords}
                detectedColumns={personnelColumns}
                truncated={personnelTruncated}
                isConnected={true}
                loadingRecords={loadingPersonnel}
                placeholder="Buscar por nome ou matrícula..."
              />
            </div>

            <div>
              <label
                htmlFor="meta-signatario-matricula"
                className="block text-xs font-medium text-slate-300 mb-1"
              >
                Signatário (Matrícula)
              </label>
              <PersonnelAutocomplete
                id="meta-signatario-matricula"
                variant="dark"
                mode="matricula"
                showHelper={false}
                alignDropdown="right"
                value={metadata.assinanteMatricula}
                onChange={(matr) =>
                  onMetadataChange({ ...metadata, assinanteMatricula: matr })
                }
                onSelectPersonnel={handleSelectSignatario}
                records={personnelRecords}
                detectedColumns={personnelColumns}
                truncated={personnelTruncated}
                isConnected={true}
                loadingRecords={loadingPersonnel}
                placeholder="Buscar matrícula..."
              />
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
