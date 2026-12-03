import { OFICIAIS_POSTOS, PRACAS_GRADUACOES } from '../data/formConfig';
import type { CategoriaMilitar, FormValues, Genero, PostoGraduacao } from '../types/minuta';

const MESES_LOWER = [
  'janeiro',
  'fevereiro',
  'março',
  'abril',
  'maio',
  'junho',
  'julho',
  'agosto',
  'setembro',
  'outubro',
  'novembro',
  'dezembro',
];

export function formatDateBR(isoDate: string): string {
  if (!isoDate) return '';
  const match = isoDate.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) return isoDate;
  return `${match[3]}/${match[2]}/${match[1]}`;
}

export function formatPeriodoCompactoBR(startIso: string, endIso: string): string {
  const s = startIso.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  const e = endIso.match(/^(\d{4})-(\d{2})-(\d{2})$/);

  if (s && e) {
    const [, sy, sm, sd] = s;
    const [, ey, em, ed] = e;
    if (sy === ey && sm === em && sd === ed) {
      return `${sd}/${sm}/${sy}`;
    }
    if (sy === ey && sm === em) {
      const diff = Number(ed) - Number(sd);
      if (diff === 1) {
        return `${sd} e ${ed}/${em}/${ey}`;
      }
      return `${sd} a ${ed}/${em}/${ey}`;
    }
    if (sy === ey) {
      return `${sd}/${sm} a ${ed}/${em}/${ey}`;
    }
    return `${sd}/${sm}/${sy} a ${ed}/${em}/${ey}`;
  }

  if (s) return `${s[3]}/${s[2]}/${s[1]}`;
  if (e) return `${e[3]}/${e[2]}/${e[1]}`;
  return '[DD a DD/MM/AAAA]';
}

export function formatPeriodoExtensoBR(startIso: string, endIso: string): string {
  const s = startIso.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  const e = endIso.match(/^(\d{4})-(\d{2})-(\d{2})$/);

  if (s && e) {
    const [, sy, sm, sd] = s;
    const [, ey, em, ed] = e;
    const sMes = MESES_LOWER[Number(sm) - 1] ?? sm;
    const eMes = MESES_LOWER[Number(em) - 1] ?? em;

    if (sy === ey && sm === em && sd === ed) {
      return `${sd} de ${sMes} de ${sy}`;
    }
    if (sy === ey && sm === em) {
      const diff = Number(ed) - Number(sd);
      if (diff === 1) {
        return `${sd} e ${ed} de ${eMes} de ${ey}`;
      }
      return `${sd} a ${ed} de ${eMes} de ${ey}`;
    }
    if (sy === ey) {
      return `${sd} de ${sMes} a ${ed} de ${eMes} de ${ey}`;
    }
    return `${sd} de ${sMes} de ${sy} a ${ed} de ${eMes} de ${ey}`;
  }

  return formatPeriodoCompactoBR(startIso, endIso);
}

export function addDaysToIsoDate(isoDate: string, days: number): string {
  if (!isoDate || Number.isNaN(days) || days <= 0) return '';
  const parts = isoDate.split('-').map(Number);
  if (parts.length !== 3) return '';
  const date = new Date(parts[0], parts[1] - 1, parts[2]);
  date.setDate(date.getDate() + (days - 1));
  const yyyy = date.getFullYear();
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const dd = String(date.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

export function diffDaysInclusive(startIso: string, endIso: string): number | null {
  if (!startIso || !endIso) return null;
  const s = startIso.split('-').map(Number);
  const e = endIso.split('-').map(Number);
  if (s.length !== 3 || e.length !== 3) return null;
  const start = Date.UTC(s[0], s[1] - 1, s[2]);
  const end = Date.UTC(e[0], e[1] - 1, e[2]);
  const diff = Math.round((end - start) / 86400000) + 1;
  return diff > 0 ? diff : null;
}

const UNIDADES = [
  'zero',
  'um',
  'dois',
  'três',
  'quatro',
  'cinco',
  'seis',
  'sete',
  'oito',
  'nove',
  'dez',
  'onze',
  'doze',
  'treze',
  'quatorze',
  'quinze',
  'dezesseis',
  'dezessete',
  'dezoito',
  'dezenove',
];

const DEZENAS = [
  '',
  '',
  'vinte',
  'trinta',
  'quarenta',
  'cinquenta',
  'sessenta',
  'setenta',
  'oitenta',
  'noventa',
];

const CENTENAS = [
  '',
  'cento',
  'duzentos',
  'trezentos',
  'quatrocentos',
  'quinhentos',
  'seiscentos',
  'setecentos',
  'oitocentos',
  'novecentos',
];

export function numeroPorExtenso(n: number): string {
  if (!Number.isFinite(n) || n < 0 || !Number.isInteger(n)) return '';
  if (n < 20) return UNIDADES[n];
  if (n < 100) {
    const d = Math.floor(n / 10);
    const u = n % 10;
    return u === 0 ? DEZENAS[d] : `${DEZENAS[d]} e ${UNIDADES[u]}`;
  }
  if (n === 100) return 'cem';
  if (n < 1000) {
    const c = Math.floor(n / 100);
    const resto = n % 100;
    return resto === 0 ? CENTENAS[c] : `${CENTENAS[c]} e ${numeroPorExtenso(resto)}`;
  }
  return String(n);
}

export function formatDiasExtenso(rawDays: string, zeroPad = false): string {
  const trimmed = rawDays.trim();
  if (!trimmed) return '[XX] dias';
  const parsed = Number(trimmed);
  if (Number.isInteger(parsed) && parsed >= 0) {
    const numStr =
      zeroPad && parsed >= 1 && parsed < 10 ? `0${parsed}` : String(parsed);
    const extenso = numeroPorExtenso(parsed);
    const label = parsed === 1 ? 'dia' : 'dias';
    return `${numStr} (${extenso}) ${label}`;
  }
  return `${trimmed} dias`;
}

export function getCategoriaMilitar(posto: PostoGraduacao): CategoriaMilitar {
  if (posto === 'Funcionário Civil') return 'Servidores Civis';
  if (OFICIAIS_POSTOS.includes(posto)) return 'Oficiais';
  if (PRACAS_GRADUACOES.includes(posto)) return 'Praças';
  return 'Oficiais';
}

export function buildIdentificacaoMilitar(
  values: Pick<FormValues, 'postoGraduacao' | 'quadro' | 'nomeRequerente' | 'matricula'>,
  includeMatricula = true,
  matriculaLabel: 'matrícula' | 'Matr.' | 'Mat.' = 'matrícula'
): string {
  const parts: string[] = [];
  if (values.postoGraduacao) {
    if (values.postoGraduacao === 'Funcionário Civil') {
      parts.push('Servidor(a) Civil');
    } else {
      parts.push(values.postoGraduacao);
    }
  }
  if (values.quadro && values.postoGraduacao !== 'Funcionário Civil') {
    parts.push(values.quadro);
  }
  const nome = values.nomeRequerente.trim().toUpperCase();
  if (nome) {
    parts.push(nome);
  }
  const base = parts.join(' ').trim() || '[POSTO/GRADUAÇÃO QUADRO NOME COMPLETO]';
  const mat = values.matricula.trim();
  if (includeMatricula && mat) {
    return `${base}, ${matriculaLabel} ${mat}`;
  }
  return base;
}

export interface GenderTokens {
  artigo: string; // o / a
  artigoCap: string; // O / A
  preposicaoA: string; // ao / à
  preposicaoACap: string; // Ao / À
  preposicaoPor: string; // pelo / pela
  preposicaoDe: string; // do / da
  substantivo: string; // Oficial / policial militar / servidor(a)
  referido: string; // referido Oficial / referida Oficial
}

export function getGenderTokens(
  posto: PostoGraduacao,
  genero: Genero
): GenderTokens {
  const isFem = genero === 'F';
  const isOficial = OFICIAIS_POSTOS.includes(posto);
  const isCivil = posto === 'Funcionário Civil';

  const substantivo = isCivil
    ? isFem
      ? 'Servidora'
      : 'Servidor'
    : isOficial
      ? 'Oficial'
      : 'policial militar';

  return {
    artigo: isFem ? 'a' : 'o',
    artigoCap: isFem ? 'A' : 'O',
    preposicaoA: isFem ? 'à' : 'ao',
    preposicaoACap: isFem ? 'À' : 'Ao',
    preposicaoPor: isFem ? 'pela' : 'pelo',
    preposicaoDe: isFem ? 'da' : 'do',
    substantivo,
    referido: isFem ? `referida ${substantivo}` : `referido ${substantivo}`,
  };
}
