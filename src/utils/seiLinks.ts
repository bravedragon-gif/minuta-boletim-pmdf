import type { FormValues } from '../types/minuta';

export interface SeiDocLink {
  docNumber: string;
  url: string;
}

export type TextLinkSegment =
  | { type: 'text'; value: string }
  | { type: 'link'; label: string; url: string };

/**
 * Normaliza e valida um link do SEI (aceita http/https; se colado sem protocolo
 * começando com domínio válido, adiciona http://).
 */
export function normalizeSeiUrl(raw: string | undefined | null): string {
  const trimmed = (raw ?? '').trim();
  if (!trimmed) return '';

  const hasProtocol = /^[a-zA-Z][a-zA-Z\d+\-.]*:\/\//.test(trimmed);
  const candidate = hasProtocol ? trimmed : `http://${trimmed}`;

  try {
    const parsed = new URL(candidate);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return '';
    }
    if (!parsed.hostname || !parsed.hostname.includes('.')) {
      return '';
    }
    return candidate;
  } catch {
    return '';
  }
}

export function isValidSeiUrl(raw: string | undefined | null): boolean {
  return Boolean(normalizeSeiUrl(raw));
}

/**
 * Tenta extrair o número do documento SEI a partir de um link do SEI
 * (ex.: ?acao=procedimento_trabalhar&id_procedimento=245411756&id_documento=245416382).
 */
export function extractDocNumberFromSeiUrl(rawUrl: string): string | null {
  const normalized = normalizeSeiUrl(rawUrl);
  if (!normalized) return null;

  try {
    const parsed = new URL(normalized);
    const idDoc =
      parsed.searchParams.get('id_documento') ||
      parsed.searchParams.get('documento_formatado') ||
      parsed.searchParams.get('id_doc');
    if (idDoc && idDoc.trim()) {
      return idDoc.trim();
    }
  } catch {
    return null;
  }
  return null;
}

/**
 * Verifica se o texto colado em um campo numérico parece ser uma URL do SEI.
 */
export function looksLikeUrl(value: string): boolean {
  const trimmed = value.trim();
  return /^https?:\/\//i.test(trimmed) || /^sei\.[a-z0-9.-]+\//i.test(trimmed);
}

/**
 * A partir de um link SEI já informado (ex.: do Requerimento), gera o link de
 * outro documento do mesmo processo substituindo `id_documento`.
 */
export function buildSiblingSeiDocUrl(
  baseUrl: string | undefined | null,
  targetDocNumber: string | undefined | null
): string | null {
  const normalized = normalizeSeiUrl(baseUrl);
  const doc = (targetDocNumber ?? '').trim();
  if (!normalized || !doc) return null;

  try {
    const parsed = new URL(normalized);
    if (!parsed.searchParams.has('id_procedimento')) {
      return null;
    }
    parsed.searchParams.set('id_documento', doc);
    return parsed.toString();
  } catch {
    return null;
  }
}

/**
 * Extrai a lista de pares (número do documento SEI -> URL válida) relevantes
 * para o ato configurado em `FormValues`.
 */
export function extractSeiLinksFromFormValues(
  values: Partial<FormValues> | undefined | null
): SeiDocLink[] {
  if (!values) return [];

  const pairs: Array<[string | undefined, string | undefined]> = [];

  const effectiveType =
    values.tipoAfastamento === 'Requerimentos'
      ? values.requerimentoTipo === 'Abono'
        ? 'Abono de Ponto Anual'
        : values.requerimentoTipo
      : values.tipoAfastamento;

  switch (effectiveType) {
    case 'Antecipação de Férias':
      pairs.push(
        [values.antecipacaoReqDocSei, values.antecipacaoReqDocSeiUrl],
        [values.antecipacaoDefDocSei, values.antecipacaoDefDocSeiUrl]
      );
      break;

    case 'Abono de Ponto Anual':
      pairs.push(
        [values.abonoReqDocSei, values.abonoReqDocSeiUrl],
        [values.abonoDefDocSei, values.abonoDefDocSeiUrl]
      );
      break;

    case 'Abono Natalício':
      pairs.push(
        [values.abonoNatalicioReqDocSei, values.abonoNatalicioReqDocSeiUrl],
        [values.abonoNatalicioDefDocSei, values.abonoNatalicioDefDocSeiUrl]
      );
      break;

    case 'Reprogramação de Férias':
      pairs.push(
        [values.reprogramacaoReqDocSei, values.reprogramacaoReqDocSeiUrl],
        [values.reprogramacaoDefDocSei, values.reprogramacaoDefDocSeiUrl]
      );
      break;

    case 'Curso':
      pairs.push(
        [values.cursoReqDocSei, values.cursoReqDocSeiUrl],
        [values.cursoDefDocSei, values.cursoDefDocSeiUrl]
      );
      break;

    case 'Dispensa Recompensa':
      pairs.push([values.dispensaDocSei, values.dispensaDocSeiUrl]);
      break;

    case 'Atestados (LTSP)':
      pairs.push([values.ltspProcessoSei, values.ltspProcessoSeiUrl]);
      break;

    default:
      break;
  }

  const links: SeiDocLink[] = [];
  for (const [rawDoc, rawUrl] of pairs) {
    const docNumber = (rawDoc ?? '').trim();
    const url = normalizeSeiUrl(rawUrl);
    if (docNumber && url) {
      links.push({ docNumber, url });
    }
  }
  return links;
}

function escapeRegExp(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function isAlphaNum(ch: string | undefined): boolean {
  if (!ch) return false;
  return /[A-Za-z0-9]/.test(ch);
}

/**
 * Divide um texto em segmentos de texto comum e hiperlinks de documentos SEI,
 * substituindo apenas o número do documento pelo hiperlink correspondente.
 */
export function tokenizeTextWithSeiLinks(
  text: string,
  links: SeiDocLink[]
): TextLinkSegment[] {
  if (!text || links.length === 0) {
    return text ? [{ type: 'text', value: text }] : [];
  }

  const urlQueues = new Map<string, string[]>();
  const uniqueDocNumbers: string[] = [];

  for (const link of links) {
    const doc = link.docNumber.trim();
    const url = normalizeSeiUrl(link.url);
    if (!doc || !url) continue;
    const queue = urlQueues.get(doc);
    if (queue) {
      queue.push(url);
    } else {
      urlQueues.set(doc, [url]);
      uniqueDocNumbers.push(doc);
    }
  }

  if (uniqueDocNumbers.length === 0) {
    return [{ type: 'text', value: text }];
  }

  // Ordena por tamanho decrescente para evitar casamento parcial
  uniqueDocNumbers.sort((a, b) => b.length - a.length);
  const pattern = new RegExp(
    uniqueDocNumbers.map(escapeRegExp).join('|'),
    'g'
  );

  const segments: TextLinkSegment[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = pattern.exec(text)) !== null) {
    const matchedText = match[0];
    const start = match.index;
    const end = start + matchedText.length;

    // Garante fronteira fora de sequências alfanuméricas
    if (isAlphaNum(text[start - 1]) || isAlphaNum(text[end])) {
      continue;
    }

    if (start > lastIndex) {
      segments.push({ type: 'text', value: text.slice(lastIndex, start) });
    }

    const queue = urlQueues.get(matchedText)!;
    const url = queue.length > 1 ? queue.shift()! : queue[0];
    segments.push({ type: 'link', label: matchedText, url });
    lastIndex = end;
  }

  if (lastIndex < text.length) {
    segments.push({ type: 'text', value: text.slice(lastIndex) });
  }

  return segments.length > 0 ? segments : [{ type: 'text', value: text }];
}

export function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

export function escapeHtmlAttr(text: string): string {
  return escapeHtml(text).replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

/**
 * Converte um parágrafo de texto puro em HTML com hiperlinks clicáveis nos
 * números de documento SEI (pronto para colar no SEI ou Microsoft Word).
 */
export function renderTextToHtmlWithLinks(
  text: string,
  links: SeiDocLink[]
): string {
  const segments = tokenizeTextWithSeiLinks(text, links);
  return segments
    .map((seg) => {
      if (seg.type === 'link') {
        return `<a href="${escapeHtmlAttr(seg.url)}" target="_blank" rel="noopener noreferrer" style="color:#0563C1;text-decoration:underline;">${escapeHtml(seg.label)}</a>`;
      }
      return escapeHtml(seg.value).replace(/\n/g, '<br/>');
    })
    .join('');
}
