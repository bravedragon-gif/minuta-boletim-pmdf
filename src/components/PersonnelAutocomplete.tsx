import { AlertCircle, Database, Loader2, Search, UserCheck, X } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  filterPersonnelLocally,
  searchPersonnelRemote,
  type DetectedColumns,
  type PersonnelRecord,
} from '../services/personnelService';

interface PersonnelAutocompleteProps {
  id: string;
  value: string;
  onChange: (value: string) => void;
  onSelectPersonnel: (record: PersonnelRecord) => void;
  records: PersonnelRecord[];
  detectedColumns: DetectedColumns | null;
  truncated: boolean;
  isConnected: boolean;
  loadingRecords: boolean;
  accessWarning?: string | null;
  onOpenAuthModal?: () => void;
  variant?: 'light' | 'dark' | 'spotlight';
  mode?: 'name' | 'matricula';
  showHelper?: boolean;
  placeholder?: string;
  alignDropdown?: 'left' | 'right';
}

export function PersonnelAutocomplete({
  id,
  value,
  onChange,
  onSelectPersonnel,
  records,
  detectedColumns,
  truncated,
  isConnected,
  loadingRecords,
  accessWarning,
  onOpenAuthModal,
  variant = 'light',
  mode = 'name',
  showHelper = true,
  placeholder,
  alignDropdown = 'left',
}: PersonnelAutocompleteProps) {
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [remoteMatches, setRemoteMatches] = useState<PersonnelRecord[] | null>(null);
  const [searchingRemote, setSearchingRemote] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const isDarkSurface = variant === 'dark';
  const isSpotlight = variant === 'spotlight';

  const localMatches = useMemo(() => {
    if (!isConnected || value.trim().length < 2) return [];
    return filterPersonnelLocally(records, value, 8);
  }, [isConnected, records, value]);

  useEffect(() => {
    if (!isConnected || !truncated || !detectedColumns || value.trim().length < 2) {
      setRemoteMatches(null);
      return;
    }

    let cancelled = false;
    const timer = setTimeout(async () => {
      setSearchingRemote(true);
      try {
        const res = await searchPersonnelRemote(value, detectedColumns, 8);
        if (!cancelled) setRemoteMatches(res);
      } finally {
        if (!cancelled) setSearchingRemote(false);
      }
    }, 220);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [isConnected, truncated, detectedColumns, value]);

  const suggestions =
    truncated && remoteMatches !== null ? remoteMatches : localMatches;

  useEffect(() => {
    setActiveIndex(0);
  }, [value, suggestions.length]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelect = (record: PersonnelRecord) => {
    onSelectPersonnel(record);
    setOpen(false);
  };

  const showDropdown =
    open &&
    isConnected &&
    value.trim().length >= 2 &&
    (suggestions.length > 0 || searchingRemote);

  const resolvedPlaceholder =
    placeholder ??
    (mode === 'matricula'
      ? isConnected
        ? 'Digite matrícula ou nome...'
        : 'Ex.: 199.941/9'
      : isConnected
        ? 'Buscar por nome, nome de guerra ou matrícula...'
        : 'Ex.: LEONARDO ANTUNES LOBO');

  const inputClassName = isDarkSurface
    ? 'w-full pl-3 pr-8 py-2 rounded-lg bg-white/10 border border-white/20 text-sm text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-400'
    : isSpotlight
      ? 'w-full pl-10 pr-10 py-3 rounded-xl border-2 border-indigo-200 dark:border-indigo-500/40 bg-white dark:bg-slate-950 text-sm sm:text-base font-medium text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 shadow-sm focus:outline-none focus:ring-4 focus:ring-indigo-500/15 focus:border-indigo-500 transition-all'
      : 'w-full pl-3.5 pr-9 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 text-sm bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500';

  return (
    <div ref={containerRef} className="relative">
      <div className="relative">
        {isSpotlight && (
          <div className="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none">
            {loadingRecords || searchingRemote ? (
              <Loader2 className="w-4 h-4 text-indigo-500 animate-spin" />
            ) : (
              <Search className="w-4 h-4 text-indigo-500 dark:text-indigo-400" />
            )}
          </div>
        )}

        <input
          id={id}
          type="text"
          autoComplete="off"
          value={value}
          onFocus={() => setOpen(true)}
          onChange={(e) => {
            onChange(e.target.value);
            setOpen(true);
          }}
          onKeyDown={(e) => {
            if (!showDropdown || suggestions.length === 0) return;
            if (e.key === 'ArrowDown') {
              e.preventDefault();
              setActiveIndex((prev) => (prev + 1) % suggestions.length);
            } else if (e.key === 'ArrowUp') {
              e.preventDefault();
              setActiveIndex(
                (prev) => (prev - 1 + suggestions.length) % suggestions.length
              );
            } else if (e.key === 'Enter') {
              e.preventDefault();
              const selected = suggestions[activeIndex];
              if (selected) handleSelect(selected);
            } else if (e.key === 'Escape') {
              setOpen(false);
            }
          }}
          placeholder={resolvedPlaceholder}
          className={inputClassName}
        />

        {isSpotlight && value && (
          <button
            type="button"
            onClick={() => {
              onChange('');
              setOpen(false);
            }}
            className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-full text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            title="Limpar campo"
            aria-label="Limpar campo"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}

        {!isSpotlight && (
          <div className="absolute right-2.5 top-1/2 -translate-y-1/2 flex items-center gap-1">
            {value ? (
              <button
                type="button"
                onClick={() => {
                  onChange('');
                  setOpen(false);
                }}
                className={`p-0.5 rounded-full transition-colors ${
                  isDarkSurface
                    ? 'text-slate-300 hover:text-white hover:bg-white/15'
                    : 'text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
                title="Limpar campo"
                aria-label="Limpar campo"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            ) : loadingRecords || searchingRemote ? (
              <Loader2
                className={`w-4 h-4 animate-spin pointer-events-none ${
                  isDarkSurface ? 'text-indigo-300' : 'text-indigo-500'
                }`}
              />
            ) : isConnected ? (
              <Search
                className={`w-3.5 h-3.5 pointer-events-none ${
                  isDarkSurface
                    ? 'text-emerald-300/80'
                    : 'text-emerald-600 dark:text-emerald-400'
                }`}
              />
            ) : null}
          </div>
        )}
      </div>

      {/* Helper status line */}
      {showHelper &&
        (isConnected ? (
          accessWarning ? (
            <button
              type="button"
              onClick={onOpenAuthModal}
              className="mt-1.5 text-[11px] text-amber-700 dark:text-amber-300 hover:underline flex items-start gap-1 font-medium text-left"
            >
              <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
              <span>{accessWarning}</span>
            </button>
          ) : (
            <p className="mt-1.5 text-[11px] text-emerald-700 dark:text-emerald-400 flex items-center gap-1">
              <UserCheck className="w-3.5 h-3.5 shrink-0" />
              Busca ativa ({records.length} policiais) — pesquise por nome, nome de guerra ou matrícula.
            </p>
          )
        ) : onOpenAuthModal ? (
          <button
            type="button"
            onClick={onOpenAuthModal}
            className="mt-1.5 text-[11px] text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1 font-medium text-left"
          >
            <Database className="w-3.5 h-3.5 shrink-0" />
            Conectar banco de efetivo (Supabase) para autocompletar nome e matrícula
          </button>
        ) : null)}

      {/* Dropdown de sugestões */}
      {showDropdown && (
        <div
          className={`absolute z-50 mt-1.5 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 rounded-xl border border-slate-200 dark:border-slate-700 shadow-2xl overflow-hidden max-h-72 overflow-y-auto ${
            alignDropdown === 'right'
              ? 'right-0 min-w-[300px] sm:min-w-[360px]'
              : isDarkSurface
                ? 'left-0 min-w-[300px] sm:min-w-[360px]'
                : 'left-0 right-0'
          }`}
        >
          {searchingRemote && suggestions.length === 0 ? (
            <div className="px-4 py-3 text-xs text-slate-500 dark:text-slate-400 flex items-center gap-2">
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              Buscando no Supabase...
            </div>
          ) : (
            <ul role="listbox" className="divide-y divide-slate-100 dark:divide-slate-800">
              {suggestions.map((item, idx) => {
                const isActive = idx === activeIndex;
                const badge = [item.postoGraduacao || item.rawPosto, item.quadro]
                  .filter(Boolean)
                  .join(' ');
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      onMouseDown={(e) => {
                        e.preventDefault();
                        handleSelect(item);
                      }}
                      onMouseEnter={() => setActiveIndex(idx)}
                      className={`w-full px-3.5 py-2.5 text-left transition-colors flex items-center justify-between gap-3 ${
                        isActive
                          ? 'bg-indigo-50 dark:bg-indigo-950/60'
                          : 'bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800/70'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="text-xs sm:text-sm font-semibold text-slate-900 dark:text-white truncate">
                          {item.nome}
                        </div>
                        <div className="flex items-center gap-2 flex-wrap mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                          {badge && (
                            <span className="px-1.5 py-0.2 rounded bg-indigo-100 dark:bg-indigo-500/20 text-indigo-800 dark:text-indigo-200 font-semibold">
                              {badge}
                            </span>
                          )}
                          {item.nomeGuerra &&
                            item.nomeGuerra.toUpperCase() !== item.nome.toUpperCase() && (
                              <span>Guerra: {item.nomeGuerra}</span>
                            )}
                          {item.unid && (
                            <span className="text-slate-400 dark:text-slate-500">
                              {item.unid}
                              {item.secao ? ` • ${item.secao}` : ''}
                            </span>
                          )}
                        </div>
                      </div>
                      {item.matricula && (
                        <span className="text-xs font-mono font-semibold text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded shrink-0">
                          Matr. {item.matricula}
                        </span>
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
