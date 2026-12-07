import {
  AlertCircle,
  CheckCircle2,
  Database,
  Loader2,
  LogOut,
  RefreshCw,
  X,
} from 'lucide-react';
import { PERSONNEL_TABLE } from '../lib/supabase';
import type { DetectedColumns, LoggedInUser } from '../services/personnelService';

interface SupabaseAuthModalProps {
  open: boolean;
  onClose: () => void;
  loggedUser: LoggedInUser;
  recordsCount: number;
  loadingRecords: boolean;
  loadError: string | null;
  accessWarning: string | null;
  detectedColumns: DetectedColumns | null;
  onRefreshRecords: () => Promise<void>;
  onLogout: () => Promise<void>;
}

export function SupabaseAuthModal({
  open,
  onClose,
  loggedUser,
  recordsCount,
  loadingRecords,
  loadError,
  accessWarning,
  detectedColumns,
  onRefreshRecords,
  onLogout,
}: SupabaseAuthModalProps) {
  if (!open) return null;

  const userDisplay = [loggedUser.grad, loggedUser.quadro, loggedUser.nome]
    .filter(Boolean)
    .join(' ');

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 backdrop-blur-sm p-4"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl w-full max-w-md overflow-hidden">
        <div className="bg-slate-950 text-white px-5 py-4 flex items-center justify-between border-b border-indigo-500/40">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-indigo-600/20 border border-indigo-400/30 flex items-center justify-center">
              <Database className="w-4 h-4 text-indigo-300" />
            </div>
            <div>
              <h2 className="text-sm font-bold">Banco de Efetivo (Supabase)</h2>
              <p className="text-[11px] text-slate-400">
                Tabela: <code className="text-indigo-300">{PERSONNEL_TABLE}</code>
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-white/10 text-slate-300 hover:text-white transition-colors"
            aria-label="Fechar"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          <div className="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/60 space-y-1.5">
            <div className="flex items-center gap-2 text-xs font-bold text-emerald-900 dark:text-emerald-200">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
              <span>{userDisplay || `Matrícula ${loggedUser.matr}`}</span>
            </div>
            <div className="text-[11px] text-emerald-800 dark:text-emerald-300 space-y-0.5 pl-6">
              <div>
                Matrícula: <strong>{loggedUser.matr}</strong>
                {loggedUser.unid ? ` • ${loggedUser.unid}` : ''}
              </div>
              <div>
                {loadingRecords ? (
                  <span className="inline-flex items-center gap-1.5">
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    Carregando registros do efetivo...
                  </span>
                ) : (
                  <span>
                    <strong>{recordsCount}</strong> registros disponíveis para autocompletar.
                  </span>
                )}
              </div>
            </div>
          </div>

          {loadError && (
            <div className="p-3 rounded-lg bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 text-xs text-red-700 dark:text-red-300 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <div>
                <div className="font-semibold">
                  Erro ao ler tabela {PERSONNEL_TABLE}:
                </div>
                <div className="mt-0.5">{loadError}</div>
              </div>
            </div>
          )}

          {accessWarning && (
            <div className="p-3 rounded-lg bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-xs text-amber-900 dark:text-amber-200 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600 dark:text-amber-400" />
              <div>
                <div className="font-semibold">Atenção sobre acesso ao efetivo:</div>
                <div className="mt-0.5 leading-relaxed">{accessWarning}</div>
              </div>
            </div>
          )}

          {detectedColumns && detectedColumns.allColumns.length > 0 && (
            <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-[11px] text-slate-600 dark:text-slate-400 space-y-1">
              <div className="font-semibold text-slate-700 dark:text-slate-300">
                Colunas mapeadas automaticamente:
              </div>
              <div className="grid grid-cols-2 gap-x-3 gap-y-0.5">
                <span>
                  Nome: <code>{detectedColumns.nome ?? '—'}</code>
                </span>
                <span>
                  Matrícula: <code>{detectedColumns.matricula ?? '—'}</code>
                </span>
                <span>
                  Posto/Grad.: <code>{detectedColumns.posto ?? '—'}</code>
                </span>
                <span>
                  Quadro: <code>{detectedColumns.quadro ?? '—'}</code>
                </span>
              </div>
            </div>
          )}

          <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-200 dark:border-slate-800">
            <button
              type="button"
              disabled={loadingRecords}
              onClick={() => void onRefreshRecords()}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 disabled:opacity-50"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 ${loadingRecords ? 'animate-spin' : ''}`}
              />
              Atualizar Efetivo
            </button>

            <button
              type="button"
              onClick={() => void onLogout()}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-red-600 hover:bg-red-700 text-white"
            >
              <LogOut className="w-3.5 h-3.5" />
              Sair da Conta
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
