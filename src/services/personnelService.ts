import { PERSONNEL_TABLE, supabase } from '../lib/supabase';
import type { Genero, PostoGraduacao, Quadro } from '../types/minuta';
import { normalizeMatriculaDigits } from '../utils/matricula';

export interface PersonnelRecord {
  id: string;
  nome: string;
  nomeGuerra: string;
  matricula: string;
  matrNorm: string;
  postoGraduacao: PostoGraduacao;
  quadro: Quadro;
  genero: Genero | '';
  rawPosto: string;
  unid: string;
  secao: string;
  ativo: boolean;
  searchableText: string;
}

export interface LoggedInUser {
  id: string;
  nome: string;
  matr: string;
  grad: string;
  quadro: string;
  unid: string;
  secao: string;
  email: string;
  role: string;
}

export interface DetectedColumns {
  nome: string | null;
  nomeGuerra: string | null;
  matricula: string | null;
  posto: string | null;
  quadro: string | null;
  genero: string | null;
  allColumns: string[];
}

export interface PersonnelLoadResult {
  records: PersonnelRecord[];
  detectedColumns: DetectedColumns;
  truncated: boolean;
  source: 'rpc' | 'table';
  accessWarning: string | null;
}

const NAME_CANDIDATES = [
  'nome',
  'nome_completo',
  'full_name',
  'fullname',
  'name',
  'nome_militar',
  'militar',
  'servidor',
];

const WAR_NAME_CANDIDATES = [
  'nome_guerra',
  'nome_de_guerra',
  'war_name',
  'qra',
  'apelido',
];

const MATRICULA_CANDIDATES = [
  'matr',
  'matricula',
  'matr_norm',
  'mat',
  'registration',
  'id_funcional',
  'siape',
];

const POSTO_CANDIDATES = [
  'grad',
  'posto_grad',
  'posto_graduacao',
  'posto',
  'graduacao',
  'rank',
  'patente',
];

const QUADRO_CANDIDATES = ['quadro', 'cadre', 'branch', 'especialidade'];
const GENERO_CANDIDATES = ['genero', 'sexo', 'gender', 'sex'];

export function normalizeSearchText(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

function findColumnKey(keys: string[], candidates: string[]): string | null {
  const lowerMap = new Map(keys.map((k) => [k.toLowerCase(), k]));
  for (const candidate of candidates) {
    const exact = lowerMap.get(candidate);
    if (exact) return exact;
  }
  for (const candidate of candidates) {
    const partial = keys.find((k) => k.toLowerCase().includes(candidate));
    if (partial) return partial;
  }
  return null;
}

function detectColumnsFromRow(row: Record<string, unknown>): DetectedColumns {
  const keys = Object.keys(row);
  return {
    nome: findColumnKey(keys, NAME_CANDIDATES),
    nomeGuerra: findColumnKey(keys, WAR_NAME_CANDIDATES),
    matricula: findColumnKey(keys, MATRICULA_CANDIDATES),
    posto: findColumnKey(keys, POSTO_CANDIDATES),
    quadro: findColumnKey(keys, QUADRO_CANDIDATES),
    genero: findColumnKey(keys, GENERO_CANDIDATES),
    allColumns: keys,
  };
}

function strVal(value: unknown): string {
  if (value === null || value === undefined) return '';
  return String(value).trim();
}

export function normalizeQuadro(raw: string, isPttc = false): Quadro {
  if (isPttc) return 'PTTC';
  const upper = normalizeSearchText(raw).toUpperCase();
  if (!upper) return '';
  if (upper.includes('PTTC')) return 'PTTC';
  if (upper.includes('QOPMA')) return 'QOPMA';
  if (upper.includes('QOPME')) return 'QOPME';
  if (upper.includes('QOPM')) return 'QOPM';
  if (upper.includes('QPPMC')) return 'QPPMC';
  return '';
}

export function normalizePostoGraduacao(raw: string): PostoGraduacao {
  const upper = normalizeSearchText(raw)
    .toUpperCase()
    .replace(/[º°ª]/g, '')
    .replace(/[.-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  if (!upper) return '';

  if (upper.includes('CIVIL') || upper === 'F CIVIL' || upper === 'FCIVIL') {
    return 'Funcionário Civil';
  }
  if (/\b(TC|TEN CEL|TENENTE CORONEL)\b/.test(upper)) return 'TC';
  if (/\b(CEL|CORONEL)\b/.test(upper)) return 'CEL';
  if (/\b(MAJ|MAJOR)\b/.test(upper)) return 'MAJ';
  if (/\b(CAP|CAPITAO)\b/.test(upper)) return 'CAP';
  if (/\b(1 TEN|1TEN|PRIMEIRO TENENTE)\b/.test(upper)) return '1º TEN';
  if (/\b(2 TEN|2TEN|SEGUNDO TENENTE)\b/.test(upper)) return '2º TEN';
  if (/\b(ST|SUBTEN|SUBTENENTE|SUB TEN)\b/.test(upper)) return 'ST';
  if (/\b(1 SGT|1SGT|PRIMEIRO SARGENTO)\b/.test(upper)) return '1º SGT';
  if (/\b(2 SGT|2SGT|SEGUNDO SARGENTO)\b/.test(upper)) return '2º SGT';
  if (/\b(3 SGT|3SGT|TERCEIRO SARGENTO)\b/.test(upper)) return '3º SGT';
  if (/\b(CB|CABO)\b/.test(upper)) return 'CB';
  if (/\b(SD|SOLDADO)\b/.test(upper)) return 'SD';

  return '';
}

function normalizeGenero(raw: string): Genero | '' {
  const upper = normalizeSearchText(raw).toUpperCase();
  if (!upper) return '';
  if (upper === 'F' || upper.startsWith('FEM')) return 'F';
  if (upper === 'M' || upper.startsWith('MASC') || upper === 'MALE') return 'M';
  return '';
}

function mapRowToPersonnel(
  row: Record<string, unknown>,
  cols: DetectedColumns,
  index: number
): PersonnelRecord | null {
  const nome = cols.nome ? strVal(row[cols.nome]) : strVal(row.nome);
  const nomeGuerra = cols.nomeGuerra ? strVal(row[cols.nomeGuerra]) : '';
  const matricula =
    strVal(row.matr) ||
    (cols.matricula ? strVal(row[cols.matricula]) : '') ||
    strVal(row.matr_norm);
  const matrNorm =
    strVal(row.matr_norm) || normalizeMatriculaDigits(matricula);
  const rawPosto =
    strVal(row.grad) ||
    strVal(row.posto_grad) ||
    (cols.posto ? strVal(row[cols.posto]) : '');
  const rawQuadro =
    strVal(row.quadro) || (cols.quadro ? strVal(row[cols.quadro]) : '');
  const isPttc = row.pttc === true || String(row.pttc).toLowerCase() === 'true';
  const rawGenero = cols.genero ? strVal(row[cols.genero]) : '';
  const unid = strVal(row.unid);
  const secao = strVal(row.secao);
  const ativo = row.ativo !== false;

  const displayName = nome || nomeGuerra;
  if (!displayName && !matricula) return null;

  const postoGraduacao = normalizePostoGraduacao(rawPosto);
  const quadro =
    normalizeQuadro(rawQuadro, isPttc) || normalizeQuadro(rawPosto, isPttc);
  const genero = normalizeGenero(rawGenero);

  const id = strVal(row.id ?? row.uuid ?? `${matrNorm || matricula}-${index}`);
  const searchableText = normalizeSearchText(
    [
      displayName,
      nomeGuerra,
      matricula,
      matrNorm,
      rawPosto,
      rawQuadro,
      isPttc ? 'pttc' : '',
      unid,
      secao,
    ]
      .filter(Boolean)
      .join(' ')
  );

  return {
    id,
    nome: displayName,
    nomeGuerra,
    matricula,
    matrNorm,
    postoGraduacao,
    quadro,
    genero,
    rawPosto,
    unid,
    secao,
    ativo,
    searchableText,
  };
}

const MAX_CACHE_ROWS = 3000;
const DIRECTORY_RPC_NAME = 'get_minuta_personnel_directory';

function buildLoadResultFromRows(
  rows: Record<string, unknown>[],
  source: 'rpc' | 'table',
  accessWarning: string | null
): PersonnelLoadResult {
  if (rows.length === 0) {
    return {
      records: [],
      detectedColumns: {
        nome: null,
        nomeGuerra: null,
        matricula: null,
        posto: null,
        quadro: null,
        genero: null,
        allColumns: [],
      },
      truncated: false,
      source,
      accessWarning,
    };
  }

  const detectedColumns = detectColumnsFromRow(rows[0]);
  const records: PersonnelRecord[] = [];
  rows.forEach((row, idx) => {
    const mapped = mapRowToPersonnel(row, detectedColumns, idx);
    if (mapped) records.push(mapped);
  });

  records.sort((a, b) => {
    if (a.ativo !== b.ativo) return a.ativo ? -1 : 1;
    return a.nome.localeCompare(b.nome, 'pt-BR');
  });

  return {
    records,
    detectedColumns,
    truncated: source === 'table' && rows.length >= MAX_CACHE_ROWS,
    source,
    accessWarning,
  };
}

export async function fetchAllPersonnel(): Promise<PersonnelLoadResult> {
  if (!supabase) {
    throw new Error('Supabase não configurado no arquivo .env.');
  }

  // 1. Verifica se a conta exige troca de senha temporária no SecAdmin
  let accessState: string | null = null;
  try {
    const stateRes = await supabase.rpc('current_access_state');
    if (!stateRes.error && typeof stateRes.data === 'string') {
      accessState = stateRes.data;
    }
  } catch {
    // RPC opcional
  }

  if (accessState === 'PASSWORD_REQUIRED') {
    return buildLoadResultFromRows(
      [],
      'rpc',
      'Sua conta está com troca de senha obrigatória pendente no sistema Seção Administrativa. Altere sua senha lá e faça login novamente para consultar o efetivo.'
    );
  }

  // 2. Tenta primeiro a RPC segura de diretório (funciona para qualquer usuário ativo sem relaxar RLS)
  const rpcRes = await supabase.rpc(DIRECTORY_RPC_NAME);
  if (!rpcRes.error && Array.isArray(rpcRes.data)) {
    const rpcRows = rpcRes.data as Record<string, unknown>[];
    const warning =
      rpcRows.length === 0
        ? 'Nenhum policial retornado pela consulta de efetivo. Verifique se sua conta está ativa no Seção Administrativa.'
        : null;
    return buildLoadResultFromRows(rpcRows, 'rpc', warning);
  }

  // 3. Fallback automático para leitura direta da tabela personnel (respeitando RLS atual)
  const { data, error } = await supabase
    .from(PERSONNEL_TABLE)
    .select('*')
    .limit(MAX_CACHE_ROWS);

  if (error) {
    throw new Error(error.message || 'Erro ao consultar a tabela personnel.');
  }

  const rows = (data ?? []) as Record<string, unknown>[];
  let warning: string | null = null;

  if (rows.length <= 1) {
    warning =
      'Seu perfil atual no Seção Administrativa só possui acesso ao próprio registro pela política RLS da tabela personnel. Para consultar outros policiais, solicite ao administrador executar a função SQL get_minuta_personnel_directory no Supabase (ou liberar permissão personnel.read).';
  }

  return buildLoadResultFromRows(rows, 'table', warning);
}

export function filterPersonnelLocally(
  records: PersonnelRecord[],
  query: string,
  limit = 8
): PersonnelRecord[] {
  const norm = normalizeSearchText(query);
  if (!norm) return [];

  const normStripped = norm.replace(/[./-]/g, '');
  const tokens = norm.split(' ').filter(Boolean);
  const matches: { record: PersonnelRecord; score: number }[] = [];

  for (const record of records) {
    const allMatch = tokens.every((tok) => {
      if (record.searchableText.includes(tok)) return true;
      const stripped = tok.replace(/[./-]/g, '');
      return stripped.length > 0 && record.searchableText.includes(stripped);
    });
    if (!allMatch) continue;

    const normName = normalizeSearchText(record.nome);
    const normWar = normalizeSearchText(record.nomeGuerra);
    const normMatr = normalizeSearchText(record.matrNorm || record.matricula).replace(
      /[./-]/g,
      ''
    );

    let score = record.ativo ? 10 : 1;
    if (normStripped && normMatr === normStripped) score += 8;
    else if (normStripped && normMatr.startsWith(normStripped)) score += 6;
    else if (normName.startsWith(norm)) score += 5;
    else if (normWar && normWar.startsWith(norm)) score += 4;
    else if (normName.includes(norm)) score += 2;

    matches.push({ record, score });
  }

  matches.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    return a.record.nome.localeCompare(b.record.nome, 'pt-BR');
  });

  return matches.slice(0, limit).map((m) => m.record);
}

export async function searchPersonnelRemote(
  query: string,
  cols: DetectedColumns,
  limit = 10
): Promise<PersonnelRecord[]> {
  if (!supabase || !cols.nome) return [];
  const trimmed = query.trim();
  if (trimmed.length < 2) return [];

  const filters = [`${cols.nome}.ilike.%${trimmed}%`];
  if (cols.nomeGuerra) filters.push(`${cols.nomeGuerra}.ilike.%${trimmed}%`);
  if (cols.matricula) filters.push(`${cols.matricula}.ilike.%${trimmed}%`);
  if (cols.allColumns.includes('matr_norm')) {
    const clean = normalizeMatriculaDigits(trimmed);
    if (clean) filters.push(`matr_norm.ilike.%${clean}%`);
  }

  const { data, error } = await supabase
    .from(PERSONNEL_TABLE)
    .select('*')
    .or(filters.join(','))
    .limit(limit);

  if (error || !data) return [];

  const rows = data as Record<string, unknown>[];
  return rows
    .map((row, idx) => mapRowToPersonnel(row, cols, idx))
    .filter((r): r is PersonnelRecord => r !== null);
}

export async function resolveLoggedInPersonnel(
  authUserId: string,
  authEmail: string | undefined
): Promise<LoggedInUser | null> {
  if (!supabase) return null;

  let { data: row, error } = await supabase
    .from(PERSONNEL_TABLE)
    .select('*')
    .eq('auth_user_id', authUserId)
    .maybeSingle();

  if (error) throw error;

  const email = (authEmail ?? '').trim();
  if (!row && email) {
    const legacy = await supabase
      .from(PERSONNEL_TABLE)
      .select('*')
      .is('auth_user_id', null)
      .eq('email', email)
      .maybeSingle();
    if (legacy.error) throw legacy.error;
    row = legacy.data;
  }

  const emailMatr = normalizeMatriculaDigits(email.split('@')[0]);
  if (!row && emailMatr) {
    const legacy = await supabase
      .from(PERSONNEL_TABLE)
      .select('*')
      .is('auth_user_id', null)
      .eq('matr_norm', emailMatr)
      .maybeSingle();
    if (legacy.error) throw legacy.error;
    row = legacy.data;
  }

  if (!row || row.ativo === false) {
    return null;
  }

  return {
    id: strVal(row.id) || authUserId,
    nome: strVal(row.nome),
    matr: strVal(row.matr) || strVal(row.matr_norm) || emailMatr,
    grad: strVal(row.grad) || strVal(row.posto_grad),
    quadro: row.pttc === true ? 'PTTC' : strVal(row.quadro),
    unid: strVal(row.unid),
    secao: strVal(row.secao),
    email: strVal(row.email) || email,
    role: strVal(row.role) || 'USER',
  };
}
