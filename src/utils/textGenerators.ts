import { PARTES_BOLETIM } from '../data/formConfig';
import type {
  CategoriaMilitar,
  FormValues,
  MinutaMetadata,
  ParteBoletimNumber,
  PublicacaoItem,
} from '../types/minuta';
import {
  buildIdentificacaoMilitar,
  diffDaysInclusive,
  formatDateBR,
  formatDiasExtenso,
  formatPeriodoCompactoBR,
  formatPeriodoExtensoBR,
  getCategoriaMilitar,
  getGenderTokens,
} from './formatters';
import {
  escapeHtml,
  extractSeiLinksFromFormValues,
  renderTextToHtmlWithLinks,
  type SeiDocLink,
} from './seiLinks';

export interface GeneratedActMeta {
  parte: ParteBoletimNumber;
  subsecao: string;
  grupoTitulo: string | null;
  categoriaMilitar: CategoriaMilitar | null;
  texto: string;
  links: SeiDocLink[];
}

function buildDeferimentoSufixo(
  reqDocSei: string,
  defDocSei: string,
  dataDeferimentoIso: string,
  docPrefix: 'doc. sei' | 'Doc. sei' = 'doc. sei'
): string {
  const req = reqDocSei.trim() || '[DOC SEI]';
  const def = defDocSei.trim();
  const dataDef = formatDateBR(dataDeferimentoIso);

  if (def) {
    const defDatePart = dataDef ? ` em ${dataDef}` : '';
    return `${docPrefix} ${req}. Deferido${defDatePart} ${docPrefix} ${def}.`;
  }
  return `${docPrefix} ${req}.`;
}

export function buildElogioTemplate(
  values: FormValues,
  estilo: 'individual' | 'recompensa'
): string {
  const idComMat = buildIdentificacaoMilitar(values, true, 'matrícula');
  const idSemMat = buildIdentificacaoMilitar(values, false);
  const g = getGenderTokens(values.postoGraduacao, values.genero);

  if (estilo === 'recompensa') {
    const dias = formatDiasExtenso(values.elogioDiasDispensa || '5', false);
    return `Considerando o elevado comprometimento, a dedicação e o profissionalismo demonstrados ${g.preposicaoPor} ${idComMat}, [descrever a missão, projeto ou atividade desempenhada];

Considerando que ${g.artigo} ${g.substantivo} se dedicou de forma excepcional à execução da missão, contribuindo diretamente para o adequado desenvolvimento dos trabalhos e para a melhoria do ambiente institucional;

Concedo-lhe referência elogiosa e ${dias} de dispensa do serviço como recompensa, nos seguintes termos:

REFERÊNCIA ELOGIOSA

${g.preposicaoACap} ${idComMat}, pelo elevado comprometimento, dedicação e profissionalismo demonstrados [descrever o objeto/projeto da referência elogiosa].

${g.artigoCap} ${g.substantivo} destacou-se pela iniciativa, responsabilidade, zelo e elevado espírito de colaboração no cumprimento da missão, a fim de assegurar a adequada continuidade dos trabalhos e o alcance dos resultados pretendidos.

Sua atuação diligente e eficiente contribuiu de maneira relevante para a melhoria do ambiente institucional, evidenciando qualidades profissionais dignas de reconhecimento e servindo de exemplo aos demais integrantes da Corporação.

Em reconhecimento aos relevantes serviços prestados, concedo-lhe ${dias} de dispensa do serviço como recompensa, a serem usufruídos em período oportuno, mediante prévio ajuste com a chefia imediata e observada a necessidade do serviço.

Diante do exposto, determino a essa Seção Administrativa que adote as providências necessárias à publicação da presente referência elogiosa e da recompensa concedida em Boletim do Comando-Geral, bem como ao respectivo registro nos assentamentos funcionais ${g.preposicaoDe} ${g.substantivo}.`;
  }

  return `É por dever de justiça e em reconhecimento aos relevantes serviços prestados à Polícia Militar do Distrito Federal que consigno a presente referência elogiosa ${g.preposicaoA} ${idComMat}, em razão de sua destacada atuação [informar função/chefia/missão e o período de atuação].

No exercício de suas atribuições, ${g.artigo} ${g.referido} demonstrou elevado senso de responsabilidade, competência técnica, dedicação e comprometimento institucional, conduzindo os trabalhos com profissionalismo e visão estratégica, contribuindo para o aprimoramento das atividades e para o atendimento das demandas da Corporação.

Sua atuação revelou-se especialmente relevante [detalhar principais entregas, projetos ou ações de destaque], iniciativas que exigiram capacidade de planejamento, conhecimento técnico, visão sistêmica e permanente atenção ao interesse público.

Por todo o exposto, manifesto meu reconhecimento e sincera gratidão ${g.preposicaoA} ${idSemMat} pelos excelentes serviços prestados, cuja atuação honrou as funções que lhe foram confiadas e contribuiu de maneira efetiva para o cumprimento da missão institucional da Polícia Militar do Distrito Federal. Formulo-lhe votos de contínuo sucesso em sua trajetória profissional, com a certeza de que os atributos demonstrados continuarão a engrandecer a Corporação e a sociedade a que serve. (INDIVIDUAL)`;
}

type GeneratedActCore = Omit<GeneratedActMeta, 'links'>;

function buildAntecipacaoAct(
  values: FormValues,
  categoriaAuto: CategoriaMilitar
): GeneratedActCore {
  const idMatr = buildIdentificacaoMilitar(values, true, 'Matr.');
  const calcDias = diffDaysInclusive(
    values.antecipacaoDataInicio,
    values.antecipacaoDataTermino
  );
  const diasValue =
    values.antecipacaoQuantosDias.trim() ||
    (calcDias !== null ? String(calcDias) : '');
  const diasFmt = formatDiasExtenso(diasValue, true);

  const anoRef = values.antecipacaoAnoReferencia.trim() || '[AAAA]';
  const mesOrigem = values.antecipacaoMesOrigem || '[Mês Previsto]';
  const anoOrigem = values.antecipacaoAnoOrigem.trim();
  const calendarioMes = anoOrigem ? `${mesOrigem} de ${anoOrigem}` : mesOrigem;

  const periodoFmt = formatPeriodoCompactoBR(
    values.antecipacaoDataInicio,
    values.antecipacaoDataTermino
  );

  const seiPart = buildDeferimentoSufixo(
    values.antecipacaoReqDocSei,
    values.antecipacaoDefDocSei,
    values.antecipacaoDataDeferimento,
    'doc. sei'
  );

  return {
    parte: 3,
    subsecao: 'Requerimentos/Despachos',
    grupoTitulo: 'ANTECIPAÇÃO DE FÉRIAS',
    categoriaMilitar: categoriaAuto,
    texto: `${idMatr}, requer a antecipação de ${diasFmt} de férias relativas ao exercício de ${anoRef}, previstas no Calendário de Férias para o mês de ${calendarioMes}, no período de ${periodoFmt} ${seiPart}`,
  };
}

function buildAbonoAct(
  values: FormValues,
  categoriaAuto: CategoriaMilitar
): GeneratedActCore {
  const idMatr = buildIdentificacaoMilitar(values, true, 'Matr.');
  const calcDias = diffDaysInclusive(
    values.abonoDataInicio,
    values.abonoDataTermino
  );
  const diasCountStr =
    values.abonoQuantosDias.trim() ||
    (calcDias !== null ? String(calcDias) : '');
  const diasFmt = formatDiasExtenso(diasCountStr, true);

  const anoRef = values.abonoAnoReferencia.trim() || '[AAAA]';
  const fracionados = values.abonoDiasFracionados.trim();

  let periodoPart = '';
  if (fracionados) {
    periodoPart = `, a serem gozados nos dias ${fracionados}`;
  } else if (values.abonoDataInicio || values.abonoDataTermino) {
    const periodoFmt = formatPeriodoCompactoBR(
      values.abonoDataInicio,
      values.abonoDataTermino
    );
    const isSingleDay =
      Boolean(values.abonoDataInicio) &&
      (!values.abonoDataTermino ||
        values.abonoDataInicio === values.abonoDataTermino);
    periodoPart = isSingleDay
      ? `, a ser gozado no dia ${periodoFmt}`
      : `, a serem gozados no período de ${periodoFmt}`;
  }

  const restantesPart = values.abonoDiasRestantes.trim()
    ? `, restando ${formatDiasExtenso(values.abonoDiasRestantes, true)}`
    : '';

  const seiPart = buildDeferimentoSufixo(
    values.abonoReqDocSei,
    values.abonoDefDocSei,
    values.abonoDataDeferimento,
    'doc. sei'
  );

  return {
    parte: 3,
    subsecao: 'Requerimentos/Despachos',
    grupoTitulo: 'ABONO DE PONTO ANUAL',
    categoriaMilitar: categoriaAuto,
    texto: `${idMatr}, requer a concessão de ${diasFmt} de abono de ponto anual, referente ao exercício de ${anoRef}${periodoPart}${restantesPart} ${seiPart}`,
  };
}

function buildAbonoNatalicioAct(
  values: FormValues,
  categoriaAuto: CategoriaMilitar
): GeneratedActCore {
  const idMatr = buildIdentificacaoMilitar(values, true, 'Matr.');
  const diasFmt = formatDiasExtenso('1', true);
  const anoRef = values.abonoNatalicioAnoReferencia.trim() || '[AAAA]';
  const dataFmt = formatDateBR(values.abonoNatalicioData) || '[DD/MM/AAAA]';

  const seiPart = buildDeferimentoSufixo(
    values.abonoNatalicioReqDocSei,
    values.abonoNatalicioDefDocSei,
    values.abonoNatalicioDataDeferimento,
    'doc. sei'
  );

  return {
    parte: 3,
    subsecao: 'Requerimentos/Despachos',
    grupoTitulo: 'ABONO NATALÍCIO',
    categoriaMilitar: categoriaAuto,
    texto: `${idMatr}, requer a concessão de ${diasFmt} de abono natalício, referente ao exercício de ${anoRef}, a ser gozado no dia ${dataFmt} ${seiPart}`,
  };
}

function buildReprogramacaoAct(
  values: FormValues,
  categoriaAuto: CategoriaMilitar
): GeneratedActCore {
  const idMat = buildIdentificacaoMilitar(values, true, 'Mat.');
  const anoRef = values.reprogramacaoAnoReferencia.trim() || '[AAAA]';
  const origemFmt = values.reprogramacaoMesOrigem
    ? `${values.reprogramacaoMesOrigem}${values.reprogramacaoAnoOrigem.trim() ? ` de ${values.reprogramacaoAnoOrigem.trim()}` : ''}`
    : '[Mês de Origem]';
  const reprogFmt = values.reprogramacaoMesReprogramado
    ? `${values.reprogramacaoMesReprogramado}${values.reprogramacaoAnoReprogramado.trim() ? ` de ${values.reprogramacaoAnoReprogramado.trim()}` : ''}`
    : '[Mês Reprogramado]';

  const seiPart = buildDeferimentoSufixo(
    values.reprogramacaoReqDocSei,
    values.reprogramacaoDefDocSei,
    values.reprogramacaoDataDeferimento,
    'Doc. sei'
  );

  return {
    parte: 3,
    subsecao: 'Requerimentos/Despachos',
    grupoTitulo: 'REPROGRAMAÇÃO DE FÉRIAS',
    categoriaMilitar: categoriaAuto,
    texto: `${idMat}, requer a Vossa Senhoria a reprogramação de suas férias regulamentares referente ao exercício de ${anoRef}, previstas para ${origemFmt}, a serem gozadas em ${reprogFmt}. ${seiPart}`,
  };
}

function generateActCoreFromForm(values: FormValues): GeneratedActCore {
  const idComMat = buildIdentificacaoMilitar(values, true, 'matrícula');
  const g = getGenderTokens(values.postoGraduacao, values.genero);
  const categoriaAuto = getCategoriaMilitar(values.postoGraduacao);

  switch (values.tipoAfastamento) {
    case 'Antecipação de Férias':
      return buildAntecipacaoAct(values, categoriaAuto);

    case 'Abono de Ponto Anual':
      return buildAbonoAct(values, categoriaAuto);

    case 'Abono Natalício':
      return buildAbonoNatalicioAct(values, categoriaAuto);

    case 'Reprogramação de Férias':
      return buildReprogramacaoAct(values, categoriaAuto);

    case 'Requerimentos': {
      if (values.requerimentoTipo === 'Antecipação de Férias') {
        return buildAntecipacaoAct(values, categoriaAuto);
      }
      if (values.requerimentoTipo === 'Abono') {
        return buildAbonoAct(values, categoriaAuto);
      }
      if (values.requerimentoTipo === 'Abono Natalício') {
        return buildAbonoNatalicioAct(values, categoriaAuto);
      }
      if (values.requerimentoTipo === 'Reprogramação de Férias') {
        return buildReprogramacaoAct(values, categoriaAuto);
      }
      const idMatr = buildIdentificacaoMilitar(values, true, 'Matr.');
      return {
        parte: 3,
        subsecao: 'Requerimentos/Despachos',
        grupoTitulo: 'REQUERIMENTOS',
        categoriaMilitar: categoriaAuto,
        texto: `${idMatr}, [selecione o objeto do requerimento na etapa 2: Antecipação de Férias, Abono, Abono Natalício ou Reprogramação de Férias].`,
      };
    }

    case 'Dispensa Recompensa': {
      const idMat = buildIdentificacaoMilitar(values, true, 'Mat.');
      const calcDias = diffDaysInclusive(
        values.dispensaDataInicio,
        values.dispensaDataTermino
      );
      const diasValue =
        values.dispensaQuantosDias.trim() ||
        (calcDias !== null ? String(calcDias) : '');
      const dias = formatDiasExtenso(diasValue, true);
      const periodo = formatPeriodoExtensoBR(
        values.dispensaDataInicio,
        values.dispensaDataTermino
      );
      const sei = values.dispensaDocSei.trim() || '[DOC SEI]';
      const motivo = values.dispensaMotivo.trim();
      const motivoPart = motivo ? ` ${motivo}` : '';

      return {
        parte: 4,
        subsecao: 'Dispensa Recompensa/Concessão',
        grupoTitulo: null,
        categoriaMilitar: categoriaAuto,
        texto: `${idMat}, concedido ${dias} de Dispensa Recompensa a serem usufruídos no período de ${periodo}. Doc sei ${sei}.${motivoPart}`,
      };
    }

    case 'Atestados (LTSP)': {
      const idMatr = buildIdentificacaoMilitar(values, true, 'Matr.');
      const calcDias = diffDaysInclusive(
        values.ltspDataInicio,
        values.ltspDataTermino
      );
      const diasValue =
        values.ltspQuantosDias.trim() ||
        (calcDias !== null ? String(calcDias) : '');
      const dias = formatDiasExtenso(diasValue, true);
      const periodo = formatPeriodoCompactoBR(
        values.ltspDataInicio,
        values.ltspDataTermino
      );
      const sei = values.ltspProcessoSei.trim() || '[Nº Processo SEI]';

      return {
        parte: 3,
        subsecao: 'Licença para Tratamento de Saúde Própria (LTSP)',
        grupoTitulo: null,
        categoriaMilitar: categoriaAuto,
        texto: `${idMatr}, homologado afastamento de ${dias} para tratamento de saúde própria (LTSP), no período de ${periodo}, conforme Processo SEI nº ${sei}.`,
      };
    }

    case 'Licenças': {
      const idMatr = buildIdentificacaoMilitar(values, true, 'Matr.');
      const tipoLicenca =
        values.licencaTipo === 'Outro'
          ? values.licencaTipoOutro.trim() || '[Tipo de Licença]'
          : values.licencaTipo || '[Tipo de Licença]';
      const periodo = formatPeriodoCompactoBR(
        values.licencaDataInicio,
        values.licencaDataTermino
      );

      const nomeLicenca = tipoLicenca.toLowerCase().startsWith('licença')
        ? tipoLicenca
        : `Licença ${tipoLicenca}`;

      const iniciouGozo =
        values.licencaTipo === 'Paternidade' ||
        values.licencaTipo === 'Maternidade' ||
        values.licencaTipo === 'Luto';

      const texto = iniciouGozo
        ? `${idMatr}, iniciou o gozo de ${nomeLicenca}, no período de ${periodo}, nos termos da legislação vigente.`
        : `${idMatr}, concedida ${nomeLicenca}, no período de ${periodo}, nos termos da legislação vigente.`;

      return {
        parte: 3,
        subsecao: 'Licenças',
        grupoTitulo: nomeLicenca.toUpperCase(),
        categoriaMilitar: categoriaAuto,
        texto,
      };
    }

    case 'Gozo de Férias': {
      const idMatr = buildIdentificacaoMilitar(values, true, 'Matr.');
      const anoRef = values.gozoAnoReferencia.trim() || '[AAAA]';
      const mesGozo = values.gozoMesGozo || '[Mês]';
      const anoGozo = values.gozoAnoGozo.trim() || '[AAAA]';
      const dias = formatDiasExtenso(values.gozoQuantosDias, true);
      const periodo = formatPeriodoCompactoBR(
        values.gozoDataInicio,
        values.gozoDataTermino
      );
      const restantes = values.gozoDiasRestantes.trim()
        ? formatDiasExtenso(values.gozoDiasRestantes, true)
        : '0 (zero) dias';
      const atesto = values.gozoNumeroAtesto.trim() || '[Nº Atesto]';

      return {
        parte: 3,
        subsecao: 'Gozo de Férias',
        grupoTitulo: 'GOZO DE FÉRIAS',
        categoriaMilitar: categoriaAuto,
        texto: `${idMatr}, entrou em gozo de ${dias} de férias regulamentares relativas ao exercício de ${anoRef}, previstas para o mês de ${mesGozo} de ${anoGozo}, no período de ${periodo}, restando ${restantes}, conforme Atesto nº ${atesto}.`,
      };
    }

    case 'Curso': {
      const idMatr = buildIdentificacaoMilitar(values, true, 'Matr.');
      const nomeCurso = values.cursoNome.trim() || '[Nome do Curso]';
      const realizadoPor = values.cursoRealizadoPor.trim() || '[Instituição]';
      const inicio = formatDateBR(values.cursoDataInicio);
      const termino = formatDateBR(values.cursoDataTermino);
      const ch = values.cursoCargaHoraria.trim() || '[X]';
      const reqSei = values.cursoReqDocSei.trim() || '[DOC SEI]';
      const defSei = values.cursoDefDocSei.trim() || '[DOC SEI]';

      const periodo =
        inicio && termino
          ? `, realizado no período de ${formatPeriodoCompactoBR(values.cursoDataInicio, values.cursoDataTermino)}`
          : inicio
            ? `, iniciado em ${inicio}`
            : '';

      return {
        parte: 2,
        subsecao: 'Cursos e Estágios',
        grupoTitulo: 'REGISTRO DE CURSO',
        categoriaMilitar: categoriaAuto,
        texto: `${idMatr}, requer o registro nos assentamentos funcionais da conclusão do curso "${nomeCurso}", realizado por ${realizadoPor}${periodo}, com carga horária de ${ch} horas-aula, doc. sei ${reqSei}. Deferido doc. sei ${defSei}.`,
      };
    }

    case 'Portaria': {
      const num = values.portariaNumero.trim() || '[Nº]';
      const corpo = values.portariaTexto.trim() || '[Insira o texto da Portaria]';
      const temCabecalho = /^PORTARIA\b/i.test(corpo);
      const texto = temCabecalho ? corpo : `PORTARIA Nº ${num}\n\n${corpo}`;

      return {
        parte: 3,
        subsecao: 'Portarias',
        grupoTitulo: null,
        categoriaMilitar: null,
        texto,
      };
    }

    case 'Cancelamento': {
      const idMatr = buildIdentificacaoMilitar(values, true, 'Matr.');
      const req = values.cancelamentoRequerimento || '[Requerimento]';
      const bcg = values.cancelamentoBcgNumero.trim() || '[Nº]';
      const dataBcg = formatDateBR(values.cancelamentoDataBcg) || '[DD/MM/AAAA]';
      const categoria = values.cancelamentoCategoria || categoriaAuto;
      const exercicio = values.cancelamentoExercicio.trim() || '[AAAA]';

      const extras: string[] = [];
      if (values.cancelamentoRequerimento === 'Reprogramação de Férias') {
        if (values.cancelamentoMesOrigem && values.cancelamentoMesReprogramado) {
          extras.push(
            `de ${values.cancelamentoMesOrigem} para ${values.cancelamentoMesReprogramado}`
          );
        }
      } else {
        const dias = values.cancelamentoQuantosDias.trim();
        const periodo =
          values.cancelamentoDataInicio || values.cancelamentoDataTermino
            ? formatPeriodoCompactoBR(
                values.cancelamentoDataInicio,
                values.cancelamentoDataTermino
              )
            : '';
        const isSingleDay =
          Boolean(values.cancelamentoDataInicio) &&
          (!values.cancelamentoDataTermino ||
            values.cancelamentoDataInicio === values.cancelamentoDataTermino);
        if (dias) extras.push(`relativo a ${formatDiasExtenso(dias, true)}`);
        if (periodo) {
          extras.push(
            isSingleDay ? `no dia ${periodo}` : `no período de ${periodo}`
          );
        }
      }
      const compl = extras.length > 0 ? `, ${extras.join(', ')}` : '';

      return {
        parte: 3,
        subsecao: 'Cancelamento',
        grupoTitulo: `CANCELAMENTO DE ${req.toUpperCase()}`,
        categoriaMilitar: categoria,
        texto: `Torna-se sem efeito a publicação referente ao pedido de ${req}, exercício de ${exercicio}, constante do BCG nº ${bcg}, de ${dataBcg}, em favor ${g.preposicaoDe} ${idMatr}${compl}.`,
      };
    }

    case 'Elogio': {
      const corpo = values.referenciaElogiosa.trim();
      const temCabecalho = /^REFERÊNCIA ELOGIOSA\b/i.test(corpo);
      let textoFinal = corpo;
      if (!corpo) {
        textoFinal = `REFERÊNCIA ELOGIOSA\n\n[Insira o texto da Referência Elogiosa para ${idComMat}]`;
      } else if (!temCabecalho) {
        textoFinal = `REFERÊNCIA ELOGIOSA\n\n${corpo}`;
      }
      return {
        parte: 4,
        subsecao: 'Referência Elogiosa',
        grupoTitulo: null,
        categoriaMilitar: categoriaAuto,
        texto: textoFinal,
      };
    }

    default:
      return {
        parte: 3,
        subsecao: 'Requerimentos/Despachos',
        grupoTitulo: null,
        categoriaMilitar: categoriaAuto,
        texto: '',
      };
  }
}

export function generateActFromForm(values: FormValues): GeneratedActMeta {
  const core = generateActCoreFromForm(values);
  return {
    ...core,
    links: extractSeiLinksFromFormValues(values),
  };
}

export interface GroupedTitleBlock {
  grupoTitulo: string | null;
  items: PublicacaoItem[];
}

export interface GroupedCategoryBlock {
  categoria: CategoriaMilitar | null;
  numeroLabel: string | null;
  groups: GroupedTitleBlock[];
}

export interface GroupedSubsectionBlock {
  letraLabel: string;
  subsecao: string;
  categories: GroupedCategoryBlock[];
}

export interface AssembledParte {
  numero: ParteBoletimNumber;
  titulo: string;
  subtituloFixo?: string;
  subsections: GroupedSubsectionBlock[];
}

const CATEGORY_ORDER: CategoriaMilitar[] = [
  'Oficiais',
  'Praças',
  'Servidores Civis',
];

function groupItemsByTitulo(items: PublicacaoItem[]): GroupedTitleBlock[] {
  const map = new Map<string, GroupedTitleBlock>();
  const ordered: GroupedTitleBlock[] = [];

  for (const item of items) {
    const title = item.grupoTitulo ?? null;
    if (title === null) {
      ordered.push({ grupoTitulo: null, items: [item] });
      continue;
    }

    const existing = map.get(title);
    if (existing) {
      existing.items.push(item);
    } else {
      const block: GroupedTitleBlock = { grupoTitulo: title, items: [item] };
      map.set(title, block);
      ordered.push(block);
    }
  }

  return ordered;
}

export function assembleMinutaStructure(items: PublicacaoItem[]): AssembledParte[] {
  return PARTES_BOLETIM.map((parteDef) => {
    const partItems = items.filter((item) => item.parte === parteDef.numero);
    if (partItems.length === 0) {
      return {
        ...parteDef,
        subsections: [],
      };
    }

    const subMap = new Map<string, PublicacaoItem[]>();
    for (const item of partItems) {
      const list = subMap.get(item.subsecao) ?? [];
      list.push(item);
      subMap.set(item.subsecao, list);
    }

    const subsections: GroupedSubsectionBlock[] = [];
    let letterIdx = 0;

    for (const [subsecao, subItems] of subMap.entries()) {
      const letter = String.fromCharCode(97 + letterIdx);
      letterIdx += 1;

      const hasCategorized = subItems.some((i) => i.categoriaMilitar !== null);
      const categories: GroupedCategoryBlock[] = [];

      if (!hasCategorized) {
        categories.push({
          categoria: null,
          numeroLabel: null,
          groups: groupItemsByTitulo(subItems),
        });
      } else {
        let catNum = 1;
        for (const cat of CATEGORY_ORDER) {
          const catItems = subItems.filter((i) => i.categoriaMilitar === cat);
          if (catItems.length > 0) {
            categories.push({
              categoria: cat,
              numeroLabel: `${catNum}) ${cat}`,
              groups: groupItemsByTitulo(catItems),
            });
            catNum += 1;
          }
        }
        const uncategorized = subItems.filter((i) => i.categoriaMilitar === null);
        if (uncategorized.length > 0) {
          categories.push({
            categoria: null,
            numeroLabel: null,
            groups: groupItemsByTitulo(uncategorized),
          });
        }
      }

      subsections.push({
        letraLabel: `${letter}. ${subsecao}`,
        subsecao,
        categories,
      });
    }

    return {
      ...parteDef,
      subsections,
    };
  });
}

export function getItemEffectiveText(item: PublicacaoItem): string {
  return (item.textoEditado ?? item.textoGerado).trim();
}

export function getItemCopyText(item: PublicacaoItem): string {
  const body = getItemEffectiveText(item);
  if (item.grupoTitulo && !body.startsWith(item.grupoTitulo)) {
    return `${item.grupoTitulo}\n\n${body}`;
  }
  return body;
}

export function assembleGroupPlainText(group: GroupedTitleBlock): string {
  const lines: string[] = [];
  if (group.grupoTitulo) {
    lines.push(group.grupoTitulo);
    lines.push('');
  }
  for (const item of group.items) {
    lines.push(getItemEffectiveText(item));
    lines.push('');
  }
  return lines.join('\n').replace(/\n{3,}/g, '\n\n').trim();
}

export function assemblePartePlainText(parte: AssembledParte): string {
  const lines: string[] = [parte.titulo, ''];
  if (parte.subsections.length === 0) {
    lines.push('Sem alteração');
    return lines.join('\n');
  }
  if (parte.subtituloFixo) {
    lines.push(parte.subtituloFixo, '');
  }
  for (const sub of parte.subsections) {
    lines.push(sub.letraLabel, '');
    for (const cat of sub.categories) {
      if (cat.numeroLabel) {
        lines.push(cat.numeroLabel, '');
      }
      for (const group of cat.groups) {
        lines.push(assembleGroupPlainText(group), '');
      }
    }
  }
  return lines.join('\n').replace(/\n{3,}/g, '\n\n').trim();
}

export function assembleMinutaPlainText(
  metadata: MinutaMetadata,
  items: PublicacaoItem[]
): string {
  const assembled = assembleMinutaStructure(items);
  const lines: string[] = [];

  lines.push(
    `MINUTA ${metadata.numeroMinuta.trim() || '___'} ${metadata.tipoBoletim.trim() || 'Boletim Ostensivo'}`
  );
  lines.push('');
  lines.push(
    metadata.tituloAtos.trim() ||
      'ATOS DO CHEFE DO DEPARTAMENTO DE LOGÍSTICA E FINANÇAS'
  );
  lines.push('');

  for (const parte of assembled) {
    lines.push(parte.titulo);
    lines.push('');

    if (parte.subsections.length === 0) {
      lines.push('Sem alteração');
      lines.push('');
      continue;
    }

    if (parte.subtituloFixo) {
      lines.push(parte.subtituloFixo);
      lines.push('');
    }

    for (const sub of parte.subsections) {
      lines.push(sub.letraLabel);
      lines.push('');

      for (const cat of sub.categories) {
        if (cat.numeroLabel) {
          lines.push(cat.numeroLabel);
          lines.push('');
        }

        for (const group of cat.groups) {
          if (group.grupoTitulo) {
            lines.push(group.grupoTitulo);
            lines.push('');
          }

          for (const item of group.items) {
            lines.push(getItemEffectiveText(item));
            lines.push('');
          }
        }
      }
    }
  }

  const assinante = [
    metadata.assinanteNome.trim().toUpperCase(),
    metadata.assinanteMatricula.trim(),
  ]
    .filter(Boolean)
    .join(' - ');

  if (assinante) {
    lines.push(assinante);
  }

  return lines.join('\n').replace(/\n{3,}/g, '\n\n').trim();
}

function renderParagraphsHtml(text: string, links: SeiDocLink[]): string[] {
  const paragraphs = text.split(/\n\s*\n/);
  const blocks: string[] = [];
  for (const para of paragraphs) {
    const clean = para.trim();
    if (!clean) continue;
    blocks.push(
      `<p style="font-family:'Times New Roman',serif;font-size:10.5pt;text-align:justify;line-height:1.45;margin:0 0 8pt 0;">${renderTextToHtmlWithLinks(clean, links)}</p>`
    );
  }
  return blocks;
}

export function assembleActHtml(text: string, links: SeiDocLink[]): string {
  return `<div>${renderParagraphsHtml(text, links).join('')}</div>`;
}

export function assembleGroupHtml(group: GroupedTitleBlock): string {
  const blocks: string[] = [];
  if (group.grupoTitulo) {
    blocks.push(
      `<p style="font-family:'Times New Roman',serif;font-size:10.5pt;margin:10pt 0 8pt 0;">${escapeHtml(group.grupoTitulo)}</p>`
    );
  }
  for (const item of group.items) {
    const links = extractSeiLinksFromFormValues(item.formValues);
    blocks.push(...renderParagraphsHtml(getItemEffectiveText(item), links));
  }
  return `<div>${blocks.join('')}</div>`;
}

export function assembleParteHtml(parte: AssembledParte): string {
  const blocks: string[] = [];
  blocks.push(
    `<p style="font-family:'Times New Roman',serif;font-size:11pt;margin:14pt 0 8pt 0;">${escapeHtml(parte.titulo)}</p>`
  );
  if (parte.subsections.length === 0) {
    blocks.push(
      `<p style="font-family:'Times New Roman',serif;font-size:10.5pt;margin:0 0 10pt 0;">Sem alteração</p>`
    );
    return `<div>${blocks.join('')}</div>`;
  }
  if (parte.subtituloFixo) {
    blocks.push(
      `<p style="font-family:'Times New Roman',serif;font-size:10.5pt;margin:6pt 0 8pt 0;">${escapeHtml(parte.subtituloFixo)}</p>`
    );
  }
  for (const sub of parte.subsections) {
    blocks.push(
      `<p style="font-family:'Times New Roman',serif;font-size:10.5pt;margin:6pt 0 8pt 0;">${escapeHtml(sub.letraLabel)}</p>`
    );
    for (const cat of sub.categories) {
      if (cat.numeroLabel) {
        blocks.push(
          `<p style="font-family:'Times New Roman',serif;font-size:10.5pt;margin:8pt 0 8pt 0;">${escapeHtml(cat.numeroLabel)}</p>`
        );
      }
      for (const group of cat.groups) {
        if (group.grupoTitulo) {
          blocks.push(
            `<p style="font-family:'Times New Roman',serif;font-size:10.5pt;margin:10pt 0 8pt 0;">${escapeHtml(group.grupoTitulo)}</p>`
          );
        }
        for (const item of group.items) {
          const links = extractSeiLinksFromFormValues(item.formValues);
          blocks.push(...renderParagraphsHtml(getItemEffectiveText(item), links));
        }
      }
    }
  }
  return `<div>${blocks.join('')}</div>`;
}

export function assembleMinutaHtml(
  metadata: MinutaMetadata,
  items: PublicacaoItem[]
): string {
  const assembled = assembleMinutaStructure(items);
  const blocks: string[] = [];

  blocks.push(
    `<p style="font-family:'Times New Roman',serif;font-size:12pt;font-weight:bold;margin:0 0 12pt 0;">MINUTA ${escapeHtml(metadata.numeroMinuta.trim() || '___')} ${escapeHtml(metadata.tipoBoletim.trim() || 'Boletim Ostensivo')}</p>`
  );
  blocks.push(
    `<p style="font-family:'Times New Roman',serif;font-size:11pt;text-align:center;margin:0 0 16pt 0;">${escapeHtml(metadata.tituloAtos.trim() || 'ATOS DO CHEFE DO DEPARTAMENTO DE LOGÍSTICA E FINANÇAS')}</p>`
  );

  for (const parte of assembled) {
    blocks.push(
      `<p style="font-family:'Times New Roman',serif;font-size:11pt;margin:14pt 0 8pt 0;">${escapeHtml(parte.titulo)}</p>`
    );

    if (parte.subsections.length === 0) {
      blocks.push(
        `<p style="font-family:'Times New Roman',serif;font-size:10.5pt;margin:0 0 10pt 0;">Sem alteração</p>`
      );
      continue;
    }

    if (parte.subtituloFixo) {
      blocks.push(
        `<p style="font-family:'Times New Roman',serif;font-size:10.5pt;margin:6pt 0 8pt 0;">${escapeHtml(parte.subtituloFixo)}</p>`
      );
    }

    for (const sub of parte.subsections) {
      blocks.push(
        `<p style="font-family:'Times New Roman',serif;font-size:10.5pt;margin:6pt 0 8pt 0;">${escapeHtml(sub.letraLabel)}</p>`
      );
      for (const cat of sub.categories) {
        if (cat.numeroLabel) {
          blocks.push(
            `<p style="font-family:'Times New Roman',serif;font-size:10.5pt;margin:8pt 0 8pt 0;">${escapeHtml(cat.numeroLabel)}</p>`
          );
        }
        for (const group of cat.groups) {
          if (group.grupoTitulo) {
            blocks.push(
              `<p style="font-family:'Times New Roman',serif;font-size:10.5pt;margin:10pt 0 8pt 0;">${escapeHtml(group.grupoTitulo)}</p>`
            );
          }
          for (const item of group.items) {
            const links = extractSeiLinksFromFormValues(item.formValues);
            blocks.push(
              ...renderParagraphsHtml(getItemEffectiveText(item), links)
            );
          }
        }
      }
    }
  }

  const assinante = [
    metadata.assinanteNome.trim().toUpperCase(),
    metadata.assinanteMatricula.trim(),
  ]
    .filter(Boolean)
    .join(' - ');

  if (assinante) {
    blocks.push(
      `<p style="font-family:'Times New Roman',serif;font-size:11pt;text-align:center;margin:24pt 0 0 0;">${escapeHtml(assinante)}</p>`
    );
  }

  return `<div>${blocks.join('')}</div>`;
}
