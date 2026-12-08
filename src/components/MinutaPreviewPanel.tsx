import {
  ArrowDown,
  ArrowUp,
  Check,
  Copy,
  CopyPlus,
  Download,
  FileCode2,
  FileSpreadsheet,
  FileText,
  Link2,
  ListChecks,
  Loader2,
  Pencil,
  Printer,
  RotateCcw,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { normalizeSearchText } from '../services/personnelService';
import type { MinutaMetadata, PublicacaoItem } from '../types/minuta';
import {
  copyPlainText,
  copyRichHtml,
  downloadTxtFile,
} from '../utils/clipboard';
import { downloadMinutaDocx } from '../utils/docxExporter';
import { buildIdentificacaoMilitar } from '../utils/formatters';
import {
  extractSeiLinksFromFormValues,
  renderTextToHtmlWithLinks,
  tokenizeTextWithSeiLinks,
  type SeiDocLink,
} from '../utils/seiLinks';
import {
  assembleActHtml,
  assembleGroupHtml,
  assembleGroupPlainText,
  assembleMinutaHtml,
  assembleMinutaPlainText,
  assembleMinutaStructure,
  assembleParteHtml,
  assemblePartePlainText,
  getItemEffectiveText,
  type AssembledParte,
  type GroupedTitleBlock,
} from '../utils/textGenerators';

function renderParagraphWithLinks(text: string, links: SeiDocLink[]) {
  const segments = tokenizeTextWithSeiLinks(text, links);
  return segments.map((seg, idx) => {
    if (seg.type === 'link') {
      return (
        <a
          key={idx}
          href={seg.url}
          target="_blank"
          rel="noopener noreferrer"
          className="text-blue-700 underline decoration-blue-600/80 hover:text-blue-900"
          title={`Abrir documento SEI ${seg.label} em nova aba`}
        >
          {seg.label}
        </a>
      );
    }
    return <span key={idx}>{seg.value}</span>;
  });
}

interface MinutaPreviewPanelProps {
  metadata: MinutaMetadata;
  items: PublicacaoItem[];
  onEditItem: (item: PublicacaoItem) => void;
  onDuplicateItem: (item: PublicacaoItem) => void;
  onDeleteItem: (id: string) => void;
  onMoveItem: (id: string, direction: 'up' | 'down') => void;
  onNotify: (msg: string) => void;
}

type PanelTab = 'documento' | 'texto' | 'lista';

const SHORT_PARTE_LABELS: Record<number, string> = {
  1: '1ª Serv.',
  2: '2ª Ensino',
  3: '3ª Adm.',
  4: '4ª Justiça',
  5: '5ª Com.',
  6: '6ª Fin.',
};

export function MinutaPreviewPanel({
  metadata,
  items,
  onEditItem,
  onDuplicateItem,
  onDeleteItem,
  onMoveItem,
  onNotify,
}: MinutaPreviewPanelProps) {
  const [activeTab, setActiveTab] = useState<PanelTab>('documento');
  const [copiedPlain, setCopiedPlain] = useState(false);
  const [copiedRich, setCopiedRich] = useState(false);
  const [copiedItemId, setCopiedItemId] = useState<string | null>(null);
  const [copiedBlockKey, setCopiedBlockKey] = useState<string | null>(null);
  const [exportingDocx, setExportingDocx] = useState(false);
  const [customFullText, setCustomFullText] = useState<string | null>(null);
  const [actFilterQuery, setActFilterQuery] = useState('');

  // Reset manual full-text override if user switches to a different minuta
  useEffect(() => {
    setCustomFullText(null);
  }, [metadata.numeroMinuta, items.length]);

  const assembledParts = useMemo(() => assembleMinutaStructure(items), [items]);
  const autoPlainText = useMemo(
    () => assembleMinutaPlainText(metadata, items),
    [metadata, items]
  );
  const effectiveFullText = customFullText ?? autoPlainText;
  const fullHtml = useMemo(
    () => assembleMinutaHtml(metadata, items),
    [metadata, items]
  );

  const partCounts = useMemo(() => {
    const counts: Record<number, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0 };
    for (const item of items) {
      counts[item.parte] = (counts[item.parte] ?? 0) + 1;
    }
    return counts;
  }, [items]);

  const filteredItems = useMemo(() => {
    const norm = normalizeSearchText(actFilterQuery);
    if (!norm) return items;
    const tokens = norm.split(' ').filter(Boolean);

    return items.filter((item) => {
      const haystack = normalizeSearchText(
        [
          item.formValues.postoGraduacao,
          item.formValues.quadro,
          item.formValues.nomeRequerente,
          item.formValues.matricula,
          item.formValues.matricula.replace(/[./-]/g, ''),
          item.formValues.tipoAfastamento,
          item.subsecao,
          getItemEffectiveText(item),
        ].join(' ')
      );
      return tokens.every((tok) => {
        if (haystack.includes(tok)) return true;
        const stripped = tok.replace(/[./-]/g, '');
        return stripped.length > 0 && haystack.includes(stripped);
      });
    });
  }, [items, actFilterQuery]);

  const assinante = [
    metadata.assinanteNome.trim().toUpperCase(),
    metadata.assinanteMatricula.trim(),
  ]
    .filter(Boolean)
    .join(' - ');

  const allItemLinks = useMemo(
    () => items.flatMap((item) => extractSeiLinksFromFormValues(item.formValues)),
    [items]
  );

  const buildCustomFullHtml = () =>
    `<div>${effectiveFullText
      .split(/\n\s*\n/)
      .map(
        (p) =>
          `<p style="font-family:'Times New Roman',serif;font-size:10.5pt;text-align:justify;margin:0 0 8pt 0;">${renderTextToHtmlWithLinks(p, allItemLinks)}</p>`
      )
      .join('')}</div>`;

  const handleCopyPlain = async () => {
    const ok =
      allItemLinks.length > 0
        ? await copyRichHtml(
            customFullText !== null ? buildCustomFullHtml() : fullHtml,
            effectiveFullText
          )
        : await copyPlainText(effectiveFullText);
    if (ok) {
      setCopiedPlain(true);
      onNotify(
        allItemLinks.length > 0
          ? 'Minuta completa copiada (com hiperlinks SEI preservados)!'
          : 'Minuta completa copiada (texto pronto para colar)!'
      );
      setTimeout(() => setCopiedPlain(false), 2200);
    }
  };

  const handleCopyRich = async () => {
    const htmlToCopy =
      customFullText !== null ? buildCustomFullHtml() : fullHtml;

    const ok = await copyRichHtml(htmlToCopy, effectiveFullText);
    if (ok) {
      setCopiedRich(true);
      onNotify(
        'Minuta copiada com formatação (Times New Roman) para Word / SEI!'
      );
      setTimeout(() => setCopiedRich(false), 2200);
    }
  };

  const handleDownloadDocx = async () => {
    setExportingDocx(true);
    try {
      await downloadMinutaDocx(metadata, items);
      onNotify('Arquivo Word (.DOCX) gerado e baixado!');
    } catch {
      onNotify('Não foi possível gerar o arquivo .DOCX.');
    } finally {
      setExportingDocx(false);
    }
  };

  const handleDownloadTxt = () => {
    const num = (metadata.numeroMinuta || 'sem-numero').replace(
      /[^a-zA-Z0-9_-]/g,
      ''
    );
    downloadTxtFile(`MINUTA_${num}_Boletim_Ostensivo.txt`, effectiveFullText);
    onNotify('Arquivo .TXT da Minuta baixado!');
  };

  const handleCopySingleItem = async (item: PublicacaoItem) => {
    const text = getItemEffectiveText(item);
    const links = extractSeiLinksFromFormValues(item.formValues);
    const ok =
      links.length > 0
        ? await copyRichHtml(assembleActHtml(text, links), text)
        : await copyPlainText(text);
    if (ok) {
      setCopiedItemId(item.id);
      onNotify(
        links.length > 0
          ? 'Texto do ato copiado com hiperlinks SEI!'
          : 'Texto do ato copiado!'
      );
      setTimeout(() => setCopiedItemId(null), 1800);
    }
  };

  const handleCopyParte = async (parte: AssembledParte) => {
    const text = assemblePartePlainText(parte);
    const hasLinks = parte.subsections.some((sub) =>
      sub.categories.some((cat) =>
        cat.groups.some((g) =>
          g.items.some(
            (it) => extractSeiLinksFromFormValues(it.formValues).length > 0
          )
        )
      )
    );
    const ok = hasLinks
      ? await copyRichHtml(assembleParteHtml(parte), text)
      : await copyPlainText(text);
    if (ok) {
      const key = `parte-${parte.numero}`;
      setCopiedBlockKey(key);
      onNotify(`${parte.titulo} copiada!`);
      setTimeout(() => setCopiedBlockKey(null), 1800);
    }
  };

  const handleCopyGroup = async (key: string, group: GroupedTitleBlock) => {
    const text = assembleGroupPlainText(group);
    const hasLinks = group.items.some(
      (it) => extractSeiLinksFromFormValues(it.formValues).length > 0
    );
    const ok = hasLinks
      ? await copyRichHtml(assembleGroupHtml(group), text)
      : await copyPlainText(text);
    if (ok) {
      setCopiedBlockKey(key);
      onNotify(
        `Bloco ${group.grupoTitulo ?? 'selecionado'} copiado (${group.items.length} ${group.items.length === 1 ? 'ato' : 'atos'})!`
      );
      setTimeout(() => setCopiedBlockKey(null), 1800);
    }
  };

  const scrollToParte = (parteNum: number) => {
    setActiveTab('documento');
    requestAnimationFrame(() => {
      const el = document.getElementById(`minuta-parte-${parteNum}`);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  };

  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/90 dark:border-slate-800 shadow-sm overflow-hidden flex flex-col transition-colors">
      {/* Toolbar Superior */}
      <div className="bg-slate-50/80 dark:bg-slate-950/60 border-b border-slate-200 dark:border-slate-800 px-4 sm:px-5 py-3.5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1 bg-slate-200/70 dark:bg-slate-800/80 p-1 rounded-xl">
            <button
              type="button"
              onClick={() => setActiveTab('documento')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                activeTab === 'documento'
                  ? 'bg-white dark:bg-slate-900 text-indigo-700 dark:text-indigo-300 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <FileText className="w-3.5 h-3.5" />
              Minuta Oficial
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('texto')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                activeTab === 'texto'
                  ? 'bg-white dark:bg-slate-900 text-indigo-700 dark:text-indigo-300 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Pencil className="w-3.5 h-3.5" />
              Texto Editável
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('lista')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                activeTab === 'lista'
                  ? 'bg-white dark:bg-slate-900 text-indigo-700 dark:text-indigo-300 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <ListChecks className="w-3.5 h-3.5" />
              Atos
              <span
                className={`px-1.5 py-0.2 rounded-full text-[11px] font-bold ${
                  items.length > 0
                    ? 'bg-indigo-600 text-white'
                    : 'bg-slate-300 dark:bg-slate-700 text-slate-700 dark:text-slate-300'
                }`}
              >
                {items.length}
              </span>
            </button>
          </div>

          <div className="flex items-center gap-1.5 flex-wrap">
            <button
              type="button"
              onClick={handleCopyRich}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold shadow-sm transition-colors ${
                copiedRich
                  ? 'bg-emerald-600 text-white'
                  : 'bg-indigo-600 hover:bg-indigo-700 text-white'
              }`}
              title="Copia preservando fonte Times New Roman, parágrafos justificados e hiperlinks SEI para colar no SEI ou Microsoft Word"
            >
              {copiedRich ? (
                <>
                  <Check className="w-3.5 h-3.5" />
                  Copiado!
                </>
              ) : (
                <>
                  <FileCode2 className="w-3.5 h-3.5" />
                  Copiar p/ Word/SEI
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleCopyPlain}
              className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                copiedPlain
                  ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border-emerald-300 dark:border-emerald-700'
                  : 'bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border-slate-300 dark:border-slate-700'
              }`}
              title="Copiar minuta completa"
            >
              {copiedPlain ? (
                <>
                  <Check className="w-3.5 h-3.5" />
                  Copiado!
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  Texto
                </>
              )}
            </button>

            <button
              type="button"
              disabled={exportingDocx}
              onClick={() => void handleDownloadDocx()}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-white dark:bg-slate-800 hover:bg-indigo-50 dark:hover:bg-indigo-950/50 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800/70 disabled:opacity-50"
              title="Baixar arquivo Word (.DOCX) em A4 Times New Roman com hiperlinks"
            >
              {exportingDocx ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <FileSpreadsheet className="w-3.5 h-3.5" />
              )}
              .DOCX
            </button>

            <button
              type="button"
              onClick={handleDownloadTxt}
              className="inline-flex items-center gap-1 px-2 py-1.5 rounded-lg text-xs font-medium bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-300 dark:border-slate-700"
              title="Baixar arquivo .TXT"
            >
              <Download className="w-3.5 h-3.5" />
              .TXT
            </button>

            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1 px-2 py-1.5 rounded-lg text-xs font-medium bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-300 dark:border-slate-700"
              title="Imprimir ou salvar em PDF"
            >
              <Printer className="w-3.5 h-3.5" />
              PDF
            </button>
          </div>
        </div>

        {/* Barra de Navegação e Status das 6 Partes */}
        <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5">
          {[1, 2, 3, 4, 5, 6].map((num) => {
            const count = partCounts[num] ?? 0;
            const hasActs = count > 0;
            return (
              <button
                key={num}
                type="button"
                onClick={() => scrollToParte(num)}
                className={`flex items-center justify-between gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold border transition-all ${
                  hasActs
                    ? 'bg-indigo-50 dark:bg-indigo-950/60 text-indigo-800 dark:text-indigo-200 border-indigo-200 dark:border-indigo-800 hover:bg-indigo-100 dark:hover:bg-indigo-900/60'
                    : 'bg-white/70 dark:bg-slate-900/60 text-slate-400 dark:text-slate-500 border-slate-200/80 dark:border-slate-800 hover:text-slate-600 dark:hover:text-slate-300'
                }`}
                title={`Ir para a ${num}ª Parte (${count} ${count === 1 ? 'ato' : 'atos'})`}
              >
                <span className="truncate">{SHORT_PARTE_LABELS[num]}</span>
                {hasActs && (
                  <span className="px-1.5 py-0.2 rounded-full bg-indigo-600 text-white text-[10px] font-bold">
                    {count}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {customFullText !== null && (
          <div className="px-3 py-2 rounded-lg bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800 flex items-center justify-between gap-2 text-xs text-amber-900 dark:text-amber-200">
            <span>
              Texto completo editado manualmente. Novos atos só aparecerão ao restaurar o modo automático.
            </span>
            <button
              type="button"
              onClick={() => setCustomFullText(null)}
              className="inline-flex items-center gap-1 font-semibold underline shrink-0"
            >
              <RotateCcw className="w-3 h-3" />
              Restaurar
            </button>
          </div>
        )}
      </div>

      {/* Conteúdo das Abas */}
      <div className="p-4 sm:p-5 bg-slate-200/60 dark:bg-slate-950/90 flex-1 overflow-y-auto max-h-[calc(100vh-200px)] min-h-[520px] custom-scrollbar">
        {/* ABA 1: DOCUMENTO OFICIAL (MODELO PDF) */}
        {activeTab === 'documento' && (
          <div className="space-y-3">
            {items.length === 0 && (
              <div className="no-print mx-auto max-w-[780px] px-4 py-3 rounded-xl bg-indigo-50/90 dark:bg-indigo-950/50 border border-indigo-200/80 dark:border-indigo-800/60 flex items-center justify-between gap-3 text-xs text-indigo-900 dark:text-indigo-200">
                <span>
                  Esta minuta ainda está sem atos. Preencha o formulário ao lado para publicar o primeiro ato ou carregue um exemplo no menu <strong>Modelos</strong>.
                </span>
              </div>
            )}
            <div
              id="printable-minuta"
              className="document-sheet bg-white border border-slate-300/90 shadow-lg ring-1 ring-slate-900/5 rounded-sm px-6 sm:px-10 py-8 mx-auto max-w-[780px] text-[13.5px]"
            >
            {/* Cabeçalho institucional estilo PDF */}
            <div className="text-center mb-5 pb-3 border-b border-slate-200">
              <div className="text-[11px] font-sans font-bold tracking-[0.18em] text-slate-700 uppercase">
                POLÍCIA MILITAR
              </div>
              <div className="text-[10px] font-sans tracking-[0.22em] text-slate-500 uppercase">
                DISTRITO FEDERAL
              </div>
            </div>

            <div className="font-bold text-[15px] mb-3 text-left">
              MINUTA {metadata.numeroMinuta || '___'}{' '}
              {metadata.tipoBoletim || 'Boletim Ostensivo'}
            </div>

            <div className="text-center text-[14px] tracking-wide mb-6 uppercase">
              {metadata.tituloAtos ||
                'ATOS DO CHEFE DO DEPARTAMENTO DE LOGÍSTICA E FINANÇAS'}
            </div>

            {assembledParts.map((parte) => {
              const hasContent = parte.subsections.length > 0;
              const parteCopyKey = `parte-${parte.numero}`;
              return (
                <section
                  key={parte.numero}
                  id={`minuta-parte-${parte.numero}`}
                  className="mb-5 scroll-mt-4"
                >
                  <div className="flex items-center justify-between gap-2 mb-2.5 group">
                    <h3 className="text-[13.5px] font-normal">{parte.titulo}</h3>
                    {hasContent && (
                      <button
                        type="button"
                        onClick={() => void handleCopyParte(parte)}
                        className="no-print inline-flex items-center gap-1 px-2 py-0.5 rounded-md font-sans text-[10.5px] font-semibold bg-slate-100 hover:bg-indigo-100 text-slate-600 hover:text-indigo-700 border border-slate-200 transition-colors shrink-0"
                        title={`Copiar somente a ${parte.numero}ª Parte`}
                      >
                        {copiedBlockKey === parteCopyKey ? (
                          <>
                            <Check className="w-3 h-3 text-emerald-600" />
                            Copiada!
                          </>
                        ) : (
                          <>
                            <Copy className="w-3 h-3" />
                            Copiar Parte
                          </>
                        )}
                      </button>
                    )}
                  </div>

                  {!hasContent ? (
                    <p className="mb-2 text-slate-800">Sem alteração</p>
                  ) : (
                    <div className="space-y-3">
                      {parte.subtituloFixo && (
                        <div className="text-[13.5px]">{parte.subtituloFixo}</div>
                      )}

                      {parte.subsections.map((sub) => (
                        <div key={sub.letraLabel} className="space-y-2.5">
                          <div className="text-[13.5px]">{sub.letraLabel}</div>

                          {sub.categories.map((cat, cIdx) => (
                            <div
                              key={cat.numeroLabel ?? `cat-${cIdx}`}
                              className="space-y-3"
                            >
                              {cat.numeroLabel && (
                                <div className="text-[13.5px]">
                                  {cat.numeroLabel}
                                </div>
                              )}

                              {cat.groups.map((group, gIdx) => {
                                const groupKey = `p${parte.numero}-${sub.subsecao}-${cIdx}-${gIdx}`;
                                return (
                                  <div
                                    key={groupKey}
                                    className="space-y-2.5 pb-1"
                                  >
                                    {group.grupoTitulo && (
                                      <div className="flex items-center justify-between gap-2 pt-1">
                                        <div className="text-[13.5px]">
                                          {group.grupoTitulo}
                                        </div>
                                        <button
                                          type="button"
                                          onClick={() =>
                                            void handleCopyGroup(groupKey, group)
                                          }
                                          className="no-print inline-flex items-center gap-1 px-2 py-0.5 rounded font-sans text-[10px] font-semibold bg-indigo-50/70 hover:bg-indigo-100 text-indigo-700 border border-indigo-200/70 transition-colors shrink-0"
                                          title={`Copiar bloco ${group.grupoTitulo}`}
                                        >
                                          {copiedBlockKey === groupKey ? (
                                            <>
                                              <Check className="w-3 h-3 text-emerald-600" />
                                              Copiado!
                                            </>
                                          ) : (
                                            <>
                                              <Copy className="w-3 h-3" />
                                              Copiar bloco
                                            </>
                                          )}
                                        </button>
                                      </div>
                                    )}

                                    {group.items.map((item) => {
                                      const itemLinks =
                                        extractSeiLinksFromFormValues(
                                          item.formValues
                                        );
                                      const paragraphs = getItemEffectiveText(
                                        item
                                      ).split(/\n\s*\n/);
                                      const isItemCopied =
                                        copiedItemId === item.id;
                                      return (
                                        <div
                                          key={item.id}
                                          className="group/act relative rounded-lg -mx-2 px-2 py-1.5 transition-colors hover:bg-indigo-50/50 space-y-2"
                                        >
                                          <div className="no-print opacity-0 group-hover/act:opacity-100 focus-within:opacity-100 transition-opacity absolute -top-2.5 right-1 flex items-center gap-1 bg-white border border-slate-200 shadow-sm rounded-lg p-0.5 font-sans">
                                            <button
                                              type="button"
                                              onClick={() =>
                                                void handleCopySingleItem(item)
                                              }
                                              className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-semibold text-slate-600 hover:text-indigo-700 hover:bg-indigo-50 transition-colors"
                                              title="Copiar este ato"
                                            >
                                              {isItemCopied ? (
                                                <Check className="w-3 h-3 text-emerald-600" />
                                              ) : (
                                                <Copy className="w-3 h-3" />
                                              )}
                                              {isItemCopied
                                                ? 'Copiado'
                                                : 'Copiar'}
                                            </button>
                                            <button
                                              type="button"
                                              onClick={() => onEditItem(item)}
                                              className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-semibold text-slate-600 hover:text-indigo-700 hover:bg-indigo-50 transition-colors"
                                              title="Editar este ato"
                                            >
                                              <Pencil className="w-3 h-3" />
                                              Editar
                                            </button>
                                            <button
                                              type="button"
                                              onClick={() =>
                                                onDeleteItem(item.id)
                                              }
                                              className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-semibold text-slate-500 hover:text-red-600 hover:bg-red-50 transition-colors"
                                              title="Remover este ato"
                                            >
                                              <Trash2 className="w-3 h-3" />
                                            </button>
                                          </div>
                                          {paragraphs.map((para, pIdx) => (
                                            <p
                                              key={pIdx}
                                              className="whitespace-pre-line text-justify"
                                            >
                                              {renderParagraphWithLinks(
                                                para.trim(),
                                                itemLinks
                                              )}
                                            </p>
                                          ))}
                                        </div>
                                      );
                                    })}
                                  </div>
                                );
                              })}
                            </div>
                          ))}
                        </div>
                      ))}
                    </div>
                  )}
                </section>
              );
            })}

            {assinante && (
              <div className="mt-10 pt-4 text-center">
                <div className="text-[13.5px] tracking-wide">{assinante}</div>
              </div>
            )}
            </div>
          </div>
        )}

        {/* ABA 2: TEXTO PURO EDITÁVEL */}
        {activeTab === 'texto' && (
          <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-4 space-y-2">
            <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
              <span>
                Edite livremente o texto final abaixo antes de copiar e colar no SEI ou Word.
              </span>
              <span>{effectiveFullText.length} caracteres</span>
            </div>
            <textarea
              rows={28}
              value={effectiveFullText}
              onChange={(e) => setCustomFullText(e.target.value)}
              className="w-full p-4 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 font-serif text-[13.5px] leading-relaxed text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
        )}

        {/* ABA 3: LISTA DE ATOS NA MINUTA */}
        {activeTab === 'lista' && (
          <div className="space-y-3">
            {items.length > 0 && (
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={actFilterQuery}
                  onChange={(e) => setActFilterQuery(e.target.value)}
                  placeholder="Filtrar atos por nome, matrícula ou tipo..."
                  className="w-full pl-9 pr-9 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs sm:text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
                {actFilterQuery && (
                  <button
                    type="button"
                    onClick={() => setActFilterQuery('')}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                    aria-label="Limpar busca"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
            )}

            {items.length === 0 ? (
              <div className="bg-white dark:bg-slate-900 rounded-xl border border-dashed border-slate-300 dark:border-slate-700 p-8 text-center">
                <FileText className="w-10 h-10 text-slate-300 dark:text-slate-600 mx-auto mb-2" />
                <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                  Nenhum ato adicionado ainda
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-sm mx-auto">
                  Preencha o formulário ao lado e clique em &quot;Adicionar Ato à Minuta&quot; ou abra o menu <strong>Modelos</strong> no topo.
                </p>
              </div>
            ) : filteredItems.length === 0 ? (
              <div className="bg-white dark:bg-slate-900 rounded-xl border border-dashed border-slate-300 dark:border-slate-700 p-6 text-center text-xs text-slate-500 dark:text-slate-400">
                Nenhum ato encontrado para &quot;{actFilterQuery}&quot;.
              </div>
            ) : (
              filteredItems.map((item) => {
                const index = items.findIndex((i) => i.id === item.id);
                const effective = getItemEffectiveText(item);
                const itemLinks = extractSeiLinksFromFormValues(item.formValues);
                const isCopied = copiedItemId === item.id;
                return (
                  <div
                    key={item.id}
                    className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-4 shadow-xs space-y-2.5"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-indigo-600 text-white text-[11px] font-bold">
                            {item.parte}ª Parte
                          </span>
                          <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-amber-100 dark:bg-amber-950/60 text-amber-900 dark:text-amber-200 text-[11px] font-semibold">
                            {item.formValues.tipoAfastamento}
                          </span>
                          {item.categoriaMilitar && (
                            <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                              {item.categoriaMilitar}
                            </span>
                          )}
                          {itemLinks.length > 0 && (
                            <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 text-[10.5px] font-semibold">
                              <Link2 className="w-3 h-3" />
                              {itemLinks.length}{' '}
                              {itemLinks.length === 1 ? 'link SEI' : 'links SEI'}
                            </span>
                          )}
                        </div>
                        <div className="text-sm font-bold text-slate-900 dark:text-white mt-1 truncate">
                          {buildIdentificacaoMilitar(item.formValues, true, 'Matr.')}
                        </div>
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          disabled={index === 0}
                          onClick={() => onMoveItem(item.id, 'up')}
                          className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 dark:text-slate-400 disabled:opacity-30"
                          title="Mover para cima"
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          disabled={index === items.length - 1}
                          onClick={() => onMoveItem(item.id, 'down')}
                          className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 dark:text-slate-400 disabled:opacity-30"
                          title="Mover para baixo"
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="bg-slate-50 dark:bg-slate-950 rounded-lg p-2.5 border border-slate-100 dark:border-slate-800">
                      <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-3 font-serif leading-relaxed">
                        {renderParagraphWithLinks(effective, itemLinks)}
                      </p>
                    </div>

                    <div className="flex items-center justify-between gap-2 pt-1 flex-wrap">
                      <button
                        type="button"
                        onClick={() => handleCopySingleItem(item)}
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                          isCopied
                            ? 'bg-emerald-600 text-white'
                            : 'bg-indigo-50 dark:bg-indigo-950/60 hover:bg-indigo-100 dark:hover:bg-indigo-900/60 text-indigo-700 dark:text-indigo-300'
                        }`}
                      >
                        {isCopied ? (
                          <>
                            <Check className="w-3.5 h-3.5" />
                            Copiado!
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" />
                            Copiar este ato
                          </>
                        )}
                      </button>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => onEditItem(item)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                          Editar
                        </button>
                        <button
                          type="button"
                          onClick={() => onDuplicateItem(item)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700"
                          title="Duplicar ato"
                        >
                          <CopyPlus className="w-3.5 h-3.5" />
                          Duplicar
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteItem(item.id)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 border border-red-200 dark:border-red-900/60"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          Remover
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}
      </div>
    </div>
  );
}
