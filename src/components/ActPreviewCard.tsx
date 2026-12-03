import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Copy,
  Pencil,
  RotateCcw,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { PARTES_BOLETIM } from '../data/formConfig';
import { copyPlainText } from '../utils/clipboard';
import type { GeneratedActMeta } from '../utils/textGenerators';

interface ActPreviewCardProps {
  act: GeneratedActMeta;
  hasSelectedTipo: boolean;
  customDraftText: string | null;
  onCustomDraftChange: (text: string | null) => void;
  onNotify: (msg: string) => void;
}

function renderHighlightedText(text: string) {
  const parts = text.split(/(\[[^\]]+\])/g);
  return parts.map((segment, index) => {
    if (/^\[[^\]]+\]$/.test(segment)) {
      return (
        <mark
          key={index}
          className="px-1.5 py-0.5 mx-0.5 rounded bg-amber-100 text-amber-900 border border-amber-300 font-sans text-xs font-bold not-italic"
        >
          {segment}
        </mark>
      );
    }
    return <span key={index}>{segment}</span>;
  });
}

export function ActPreviewCard({
  act,
  hasSelectedTipo,
  customDraftText,
  onCustomDraftChange,
  onNotify,
}: ActPreviewCardProps) {
  const [copied, setCopied] = useState(false);
  const [editingText, setEditingText] = useState(false);

  const effectiveText = customDraftText ?? act.texto;
  const parteInfo = PARTES_BOLETIM.find((p) => p.numero === act.parte);

  const pendingPlaceholdersCount = useMemo(() => {
    if (!hasSelectedTipo) return 0;
    const matches = effectiveText.match(/\[[^\]]+\]/g);
    return matches ? matches.length : 0;
  }, [hasSelectedTipo, effectiveText]);

  const handleCopy = async () => {
    if (!effectiveText.trim()) return;
    const ok = await copyPlainText(effectiveText);
    if (ok) {
      setCopied(true);
      onNotify('Texto do ato copiado para a área de transferência!');
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/90 dark:border-slate-800 shadow-sm overflow-hidden transition-colors">
      <div className="px-5 py-3.5 bg-slate-50/80 dark:bg-slate-950/60 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">
              Prévia Instantânea do Ato Atual
            </h2>
            {hasSelectedTipo &&
              (pendingPlaceholdersCount > 0 ? (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border border-amber-300/70 dark:border-amber-800">
                  <AlertTriangle className="w-3 h-3" />
                  {pendingPlaceholdersCount}{' '}
                  {pendingPlaceholdersCount === 1
                    ? 'campo pendente'
                    : 'campos pendentes'}
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border border-emerald-300/70 dark:border-emerald-800">
                  <CheckCircle2 className="w-3 h-3" />
                  Texto completo
                </span>
              ))}
          </div>
          {hasSelectedTipo ? (
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Destino:{' '}
              <span className="font-semibold text-indigo-700 dark:text-indigo-300">
                {parteInfo?.titulo}
              </span>
              {' › '}
              <span>{act.subsecao}</span>
              {act.categoriaMilitar ? ` › ${act.categoriaMilitar}` : ''}
            </p>
          ) : (
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Selecione o policial e o tipo de publicação para gerar o texto em tempo real
            </p>
          )}
        </div>

        {hasSelectedTipo && (
          <div className="flex items-center gap-2">
            {customDraftText !== null && (
              <button
                type="button"
                onClick={() => {
                  onCustomDraftChange(null);
                  setEditingText(false);
                }}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium text-amber-800 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800 hover:bg-amber-100 dark:hover:bg-amber-900/50"
                title="Voltar ao texto gerado automaticamente pelos campos"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Restaurar
              </button>
            )}
            <button
              type="button"
              onClick={() => setEditingText((v) => !v)}
              className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                editingText
                  ? 'bg-indigo-600 text-white border-indigo-600'
                  : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700'
              }`}
            >
              <Pencil className="w-3.5 h-3.5" />
              {editingText ? 'Visualizar' : 'Editar texto'}
            </button>
            <button
              type="button"
              onClick={handleCopy}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                copied
                  ? 'bg-emerald-600 text-white'
                  : 'bg-indigo-600 hover:bg-indigo-700 text-white'
              }`}
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5" />
                  Copiado!
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  Copiar Ato
                </>
              )}
            </button>
          </div>
        )}
      </div>

      <div className="p-5">
        {!hasSelectedTipo ? (
          <div className="py-7 text-center text-sm text-slate-400 dark:text-slate-500">
            Preencha os dados acima e escolha o tipo de publicação para visualizar o texto pronto aqui.
          </div>
        ) : editingText ? (
          <div className="space-y-2">
            <textarea
              rows={9}
              value={effectiveText}
              onChange={(e) => onCustomDraftChange(e.target.value)}
              className="w-full px-3.5 py-3 rounded-xl border border-indigo-300 dark:border-indigo-700 bg-slate-50/60 dark:bg-slate-950 text-sm font-serif text-slate-900 dark:text-slate-100 leading-relaxed focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              Edição manual ativa: este texto personalizado será salvo ao clicar em &quot;Adicionar Ato à Minuta&quot;.
            </p>
          </div>
        ) : (
          <div className="document-sheet bg-slate-50/90 border border-slate-200 rounded-xl p-4 text-[13.5px] whitespace-pre-line space-y-2.5">
            {act.grupoTitulo && (
              <div className="text-[13px] tracking-wide text-slate-900 font-semibold">
                {act.grupoTitulo}
              </div>
            )}
            <p className="text-justify">{renderHighlightedText(effectiveText)}</p>
          </div>
        )}
      </div>
    </div>
  );
}
