import type {
  FormSectionId,
  FormValues,
  MesAno,
  MinutaMetadata,
  ParteBoletimNumber,
  PostoGraduacao,
  PublicacaoItem,
  Quadro,
  TipoAfastamento,
  TipoCancelamento,
  TipoLicenca,
  TipoRequerimento,
} from '../types/minuta';

export const POSTOS_GRADUACOES: Exclude<PostoGraduacao, ''>[] = [
  'CEL',
  'TC',
  'MAJ',
  'CAP',
  '1º TEN',
  '2º TEN',
  'ST',
  '1º SGT',
  '2º SGT',
  '3º SGT',
  'CB',
  'SD',
  'Funcionário Civil',
];

export const OFICIAIS_POSTOS: PostoGraduacao[] = [
  'CEL',
  'TC',
  'MAJ',
  'CAP',
  '1º TEN',
  '2º TEN',
];

export const PRACAS_GRADUACOES: PostoGraduacao[] = [
  'ST',
  '1º SGT',
  '2º SGT',
  '3º SGT',
  'CB',
  'SD',
];

export const QUADROS: Exclude<Quadro, ''>[] = [
  'QOPM',
  'QOPMA',
  'QOPME',
  'QPPMC',
  'PTTC',
];

export const MESES: Exclude<MesAno, ''>[] = [
  'Janeiro',
  'Fevereiro',
  'Março',
  'Abril',
  'Maio',
  'Junho',
  'Julho',
  'Agosto',
  'Setembro',
  'Outubro',
  'Novembro',
  'Dezembro',
];

export const TIPOS_AFASTAMENTO: {
  value: Exclude<TipoAfastamento, ''>;
  section: FormSectionId;
  parte: ParteBoletimNumber;
  shortDesc: string;
}[] = [
  {
    value: 'Antecipação de Férias',
    section: 'antecipacao',
    parte: 3,
    shortDesc: 'Campos de Antecipação • 3ª Parte',
  },
  {
    value: 'Abono de Ponto Anual',
    section: 'abono',
    parte: 3,
    shortDesc: 'Campos de Abono • 3ª Parte',
  },
  {
    value: 'Abono Natalício',
    section: 'abono_natalicio',
    parte: 3,
    shortDesc: 'Concessão de 01 dia • 3ª Parte',
  },
  {
    value: 'Reprogramação de Férias',
    section: 'reprogramacao',
    parte: 3,
    shortDesc: 'Campos de Reprogramação • 3ª Parte',
  },
  {
    value: 'Dispensa Recompensa',
    section: 'dispensa',
    parte: 4,
    shortDesc: 'Concessão de Dispensa • 4ª Parte',
  },
  {
    value: 'Atestados (LTSP)',
    section: 'ltsp',
    parte: 3,
    shortDesc: 'Afastamento Médico • 3ª Parte',
  },
  {
    value: 'Licenças',
    section: 'licencas',
    parte: 3,
    shortDesc: 'Tipo e Período • 3ª Parte',
  },
  {
    value: 'Gozo de Férias',
    section: 'gozo_ferias',
    parte: 3,
    shortDesc: 'Exercício, Gozo e Atesto • 3ª Parte',
  },
  {
    value: 'Requerimentos',
    section: 'requerimentos',
    parte: 3,
    shortDesc: 'Antecipação / Abono / Reprogramação',
  },
  {
    value: 'Curso',
    section: 'cursos',
    parte: 2,
    shortDesc: 'Registro de Curso • 2ª Parte',
  },
  {
    value: 'Portaria',
    section: 'portarias',
    parte: 3,
    shortDesc: 'Número e Texto • 3ª Parte',
  },
  {
    value: 'Cancelamento',
    section: 'cancelamento',
    parte: 3,
    shortDesc: 'Tornar Sem Efeito (BCG) • 3ª Parte',
  },
  {
    value: 'Elogio',
    section: 'elogio',
    parte: 4,
    shortDesc: 'Referência Elogiosa • 4ª Parte',
  },
];

export const TIPOS_REQUERIMENTO: Exclude<TipoRequerimento, ''>[] = [
  'Antecipação de Férias',
  'Abono',
  'Abono Natalício',
  'Reprogramação de Férias',
];

export const TIPOS_CANCELAMENTO: Exclude<TipoCancelamento, ''>[] = [
  'Abono de Ponto Anual',
  'Abono Natalício',
  'Antecipação de Férias',
  'Reprogramação de Férias',
];

export const TIPOS_LICENCA: Exclude<TipoLicenca, ''>[] = [
  'Paternidade',
  'Luto',
  'Maternidade',
  'Para Tratamento de Pessoa da Família',
  'Outro',
];

export const PARTES_BOLETIM: {
  numero: ParteBoletimNumber;
  titulo: string;
  subtituloFixo?: string;
}[] = [
  { numero: 1, titulo: '1ª PARTE – SERVIÇOS DIÁRIOS' },
  { numero: 2, titulo: '2ª PARTE – ENSINO E INSTRUÇÃO' },
  {
    numero: 3,
    titulo: '3ª PARTE – ASSUNTOS GERAIS E ADMINISTRATIVOS',
    subtituloFixo: 'I. ASSUNTOS ADMINISTRATIVOS',
  },
  { numero: 4, titulo: '4ª PARTE – JUSTIÇA', subtituloFixo: 'I. JUSTIÇA' },
  { numero: 5, titulo: '5ª PARTE – COMUNICAÇÃO ORGANIZACIONAL' },
  { numero: 6, titulo: '6ª PARTE – ASSUNTOS FINANCEIROS' },
];

export const DEFAULT_MINUTA_METADATA: MinutaMetadata = {
  numeroMinuta: '009',
  tipoBoletim: 'Boletim Ostensivo',
  tituloAtos: 'ATOS DO CHEFE DO DEPARTAMENTO DE LOGÍSTICA E FINANÇAS',
  assinanteNome: 'ERIC RODRIGUES DE SALES',
  assinanteMatricula: '00811653',
};

export const EXEMPLO_MINUTA_005_METADATA: MinutaMetadata = {
  numeroMinuta: '005',
  tipoBoletim: 'Boletim Ostensivo',
  tituloAtos: 'ATOS DO DIRETOR DE INFRAESTRUTURA',
  assinanteNome: 'JORGE MARCOS XAVIER DA SILVA',
  assinanteMatricula: '00503681',
};

export function createEmptyFormValues(): FormValues {
  return {
    postoGraduacao: '',
    quadro: '',
    genero: 'M',
    nomeRequerente: '',
    matricula: '',
    tipoAfastamento: '',

    requerimentoTipo: '',

    antecipacaoAnoReferencia: '',
    antecipacaoMesOrigem: '',
    antecipacaoAnoOrigem: '',
    antecipacaoQuantosDias: '',
    antecipacaoDataInicio: '',
    antecipacaoDataTermino: '',
    antecipacaoReqDocSei: '',
    antecipacaoReqDocSeiUrl: '',
    antecipacaoDataDeferimento: '',
    antecipacaoDefDocSei: '',
    antecipacaoDefDocSeiUrl: '',

    abonoAnoReferencia: '',
    abonoQuantosDias: '',
    abonoDataInicio: '',
    abonoDataTermino: '',
    abonoDiasRestantes: '',
    abonoDiasFracionados: '',
    abonoReqDocSei: '',
    abonoReqDocSeiUrl: '',
    abonoDataDeferimento: '',
    abonoDefDocSei: '',
    abonoDefDocSeiUrl: '',

    abonoNatalicioAnoReferencia: '',
    abonoNatalicioData: '',
    abonoNatalicioReqDocSei: '',
    abonoNatalicioReqDocSeiUrl: '',
    abonoNatalicioDataDeferimento: '',
    abonoNatalicioDefDocSei: '',
    abonoNatalicioDefDocSeiUrl: '',

    reprogramacaoAnoReferencia: '',
    reprogramacaoMesOrigem: '',
    reprogramacaoAnoOrigem: '',
    reprogramacaoMesReprogramado: '',
    reprogramacaoAnoReprogramado: '',
    reprogramacaoReqDocSei: '',
    reprogramacaoReqDocSeiUrl: '',
    reprogramacaoDataDeferimento: '',
    reprogramacaoDefDocSei: '',
    reprogramacaoDefDocSeiUrl: '',

    dispensaQuantosDias: '',
    dispensaDataInicio: '',
    dispensaDataTermino: '',
    dispensaDocSei: '',
    dispensaDocSeiUrl: '',
    dispensaMotivo: '',

    ltspQuantosDias: '',
    ltspDataInicio: '',
    ltspDataTermino: '',
    ltspProcessoSei: '',
    ltspProcessoSeiUrl: '',

    licencaTipo: '',
    licencaTipoOutro: '',
    licencaDataInicio: '',
    licencaDataTermino: '',

    gozoAnoReferencia: '',
    gozoMesGozo: '',
    gozoAnoGozo: '',
    gozoQuantosDias: '',
    gozoDataInicio: '',
    gozoDataTermino: '',
    gozoDiasRestantes: '',
    gozoNumeroAtesto: '',

    cursoNome: '',
    cursoRealizadoPor: '',
    cursoDataInicio: '',
    cursoDataTermino: '',
    cursoCargaHoraria: '',
    cursoReqDocSei: '',
    cursoReqDocSeiUrl: '',
    cursoDefDocSei: '',
    cursoDefDocSeiUrl: '',

    portariaNumero: '',
    portariaTexto: '',

    cancelamentoRequerimento: '',
    cancelamentoBcgNumero: '',
    cancelamentoDataBcg: '',
    cancelamentoCategoria: '',
    cancelamentoExercicio: '',
    cancelamentoQuantosDias: '',
    cancelamentoDataInicio: '',
    cancelamentoDataTermino: '',
    cancelamentoMesOrigem: '',
    cancelamentoMesReprogramado: '',

    elogioEstilo: 'individual',
    elogioDiasDispensa: '5',
    referenciaElogiosa: '',
  };
}

export function getSectionForTipo(tipo: TipoAfastamento): FormSectionId {
  const found = TIPOS_AFASTAMENTO.find((t) => t.value === tipo);
  return found ? found.section : 'elogio';
}

export function getSectionTitle(section: FormSectionId): string {
  switch (section) {
    case 'antecipacao':
      return 'Antecipação de Férias';
    case 'abono':
      return 'Abono de Ponto Anual';
    case 'abono_natalicio':
      return 'Abono Natalício';
    case 'reprogramacao':
      return 'Reprogramação de Férias';
    case 'dispensa':
      return 'Dispensa Recompensa';
    case 'ltsp':
      return 'Atestados (LTSP)';
    case 'licencas':
      return 'Licenças';
    case 'gozo_ferias':
      return 'Gozo de Férias';
    case 'requerimentos':
      return 'Requerimentos';
    case 'cursos':
      return 'Cursos';
    case 'portarias':
      return 'Portarias';
    case 'cancelamento':
      return 'Cancelamento';
    case 'elogio':
      return 'Elogio';
  }
}

export const EXEMPLO_MINUTA_005_ITEMS: PublicacaoItem[] = [
  {
    id: 'exemplo-005-1',
    createdAt: '2026-12-01T17:10:00.000Z',
    parte: 3,
    subsecao: 'Requerimentos/Despachos',
    grupoTitulo: 'ANTECIPAÇÃO DE FÉRIAS',
    categoriaMilitar: 'Praças',
    formValues: {
      ...createEmptyFormValues(),
      postoGraduacao: '1º SGT',
      quadro: 'QPPMC',
      genero: 'M',
      nomeRequerente: 'ESAÚ BATISTA RIBEIRO',
      matricula: '73.676/7',
      tipoAfastamento: 'Antecipação de Férias',
      antecipacaoAnoReferencia: '2026',
      antecipacaoMesOrigem: 'Março',
      antecipacaoAnoOrigem: '2027',
      antecipacaoQuantosDias: '12',
      antecipacaoDataInicio: '2027-01-04',
      antecipacaoDataTermino: '2027-01-15',
      antecipacaoReqDocSei: '219677236',
      antecipacaoDataDeferimento: '2026-11-16',
      antecipacaoDefDocSei: '220079217',
    },
    textoGerado:
      '1º SGT QPPMC ESAÚ BATISTA RIBEIRO, Matr. 73.676/7, requer a antecipação de 12 (doze) dias de férias relativas ao exercício de 2026, previstas no Calendário de Férias para o mês de Março de 2027, no período de 04 a 15/01/2027 doc. sei 219677236. Deferido em 16/11/2026 doc. sei 220079217.',
    textoEditado: null,
  },
  {
    id: 'exemplo-005-2',
    createdAt: '2026-12-01T17:11:00.000Z',
    parte: 3,
    subsecao: 'Requerimentos/Despachos',
    grupoTitulo: 'ANTECIPAÇÃO DE FÉRIAS',
    categoriaMilitar: 'Praças',
    formValues: {
      ...createEmptyFormValues(),
      postoGraduacao: 'CB',
      quadro: 'QPPMC',
      genero: 'M',
      nomeRequerente: 'LEONARDO CAMPOS DE SOUSA',
      matricula: '735.830/X',
      tipoAfastamento: 'Antecipação de Férias',
      antecipacaoAnoReferencia: '2025',
      antecipacaoMesOrigem: 'Setembro',
      antecipacaoAnoOrigem: '2026',
      antecipacaoQuantosDias: '9',
      antecipacaoDataInicio: '2026-07-21',
      antecipacaoDataTermino: '2026-07-29',
      antecipacaoReqDocSei: '203696355',
      antecipacaoDataDeferimento: '2026-06-10',
      antecipacaoDefDocSei: '205360722',
    },
    textoGerado:
      'CB QPPMC LEONARDO CAMPOS DE SOUSA, Matr. 735.830/X, requer a antecipação de 09 (nove) dias de férias relativas ao exercício de 2025, previstas no Calendário de Férias para o mês de Setembro de 2026, no período de 21 a 29/07/2026 doc. sei 203696355. Deferido em 10/06/2026 doc. sei 205360722.',
    textoEditado: null,
  },
  {
    id: 'exemplo-005-3',
    createdAt: '2026-12-01T17:12:00.000Z',
    parte: 3,
    subsecao: 'Requerimentos/Despachos',
    grupoTitulo: 'ABONO DE PONTO ANUAL',
    categoriaMilitar: 'Praças',
    formValues: {
      ...createEmptyFormValues(),
      postoGraduacao: '1º SGT',
      quadro: 'QPPMC',
      genero: 'M',
      nomeRequerente: 'TIMÓTEO OLIVEIRA BARROS',
      matricula: '24.320/5',
      tipoAfastamento: 'Abono de Ponto Anual',
      abonoAnoReferencia: '2025',
      abonoQuantosDias: '4',
      abonoDataInicio: '2026-11-24',
      abonoDataTermino: '2026-11-27',
      abonoReqDocSei: '219468558',
      abonoDataDeferimento: '2026-11-18',
      abonoDefDocSei: '220364255',
    },
    textoGerado:
      '1º SGT QPPMC TIMÓTEO OLIVEIRA BARROS, Matr. 24.320/5, requer a concessão de 04 (quatro) dias de abono de ponto anual, referente ao exercício de 2025, a serem gozados no período de 24 a 27/11/2026 doc. sei 219468558. Deferido em 18/11/2026 doc. sei 220364255.',
    textoEditado: null,
  },
  {
    id: 'exemplo-005-4',
    createdAt: '2026-12-01T17:13:00.000Z',
    parte: 3,
    subsecao: 'Requerimentos/Despachos',
    grupoTitulo: 'ABONO DE PONTO ANUAL',
    categoriaMilitar: 'Praças',
    formValues: {
      ...createEmptyFormValues(),
      postoGraduacao: 'CB',
      quadro: 'QPPMC',
      genero: 'M',
      nomeRequerente: 'LEONARDO GONTIJO PRUDÊNCIO',
      matricula: '735.524/6',
      tipoAfastamento: 'Abono de Ponto Anual',
      abonoAnoReferencia: '2025',
      abonoQuantosDias: '2',
      abonoDataInicio: '2026-11-18',
      abonoDataTermino: '2026-11-19',
      abonoReqDocSei: '219321825',
      abonoDataDeferimento: '2026-11-19',
      abonoDefDocSei: '220435065',
    },
    textoGerado:
      'CB QPPMC LEONARDO GONTIJO PRUDÊNCIO, Matr. 735.524/6, requer a concessão de 02 (dois) dias de abono de ponto anual, referente ao exercício de 2025, a serem gozados no período de 18 e 19/11/2026 doc. sei 219321825. Deferido em 19/11/2026 doc. sei 220435065.',
    textoEditado: null,
  },
  {
    id: 'exemplo-005-5',
    createdAt: '2026-12-01T17:14:00.000Z',
    parte: 3,
    subsecao: 'Requerimentos/Despachos',
    grupoTitulo: 'REPROGRAMAÇÃO DE FÉRIAS',
    categoriaMilitar: 'Oficiais',
    formValues: {
      ...createEmptyFormValues(),
      postoGraduacao: 'MAJ',
      quadro: 'QOPM',
      genero: 'F',
      nomeRequerente: 'FERNANDA CAROLINE DE OLIVEIRA LEITE PEREIRA',
      matricula: '199.941/9',
      tipoAfastamento: 'Reprogramação de Férias',
      reprogramacaoAnoReferencia: '2026',
      reprogramacaoMesOrigem: 'Janeiro',
      reprogramacaoAnoOrigem: '2027',
      reprogramacaoMesReprogramado: 'Novembro',
      reprogramacaoAnoReprogramado: '2027',
      reprogramacaoReqDocSei: '220213952',
      reprogramacaoDataDeferimento: '2026-11-18',
      reprogramacaoDefDocSei: '220230288',
    },
    textoGerado:
      'MAJ QOPM FERNANDA CAROLINE DE OLIVEIRA LEITE PEREIRA, Mat. 199.941/9, requer a Vossa Senhoria a reprogramação de suas férias regulamentares referente ao exercício de 2026, previstas para Janeiro de 2027, a serem gozadas em Novembro de 2027. Doc. sei 220213952. Deferido em 18/11/2026 Doc. sei 220230288.',
    textoEditado: null,
  },
  {
    id: 'exemplo-005-6',
    createdAt: '2026-12-01T17:15:00.000Z',
    parte: 3,
    subsecao: 'Requerimentos/Despachos',
    grupoTitulo: 'ABONO DE PONTO ANUAL',
    categoriaMilitar: 'Oficiais',
    formValues: {
      ...createEmptyFormValues(),
      postoGraduacao: 'CAP',
      quadro: 'QOPM',
      genero: 'M',
      nomeRequerente: 'MARCUS UÍTALO MARQUES MENEZES',
      matricula: '21.932/0',
      tipoAfastamento: 'Abono de Ponto Anual',
      abonoAnoReferencia: '2025',
      abonoQuantosDias: '5',
      abonoDataInicio: '2026-11-23',
      abonoDataTermino: '2026-11-27',
      abonoReqDocSei: '219352936',
      abonoDataDeferimento: '2026-11-09',
      abonoDefDocSei: '219387422',
    },
    textoGerado:
      'CAP QOPM MARCUS UÍTALO MARQUES MENEZES, Matr. 21.932/0, requer a concessão de 05 (cinco) dias de abono de ponto anual, referente ao exercício de 2025, a serem gozados no período de 23 a 27/11/2026 doc. sei 219352936. Deferido em 09/11/2026 doc. sei 219387422.',
    textoEditado: null,
  },
  {
    id: 'exemplo-005-7',
    createdAt: '2026-12-01T17:16:00.000Z',
    parte: 4,
    subsecao: 'Dispensa Recompensa/Concessão',
    grupoTitulo: null,
    categoriaMilitar: 'Oficiais',
    formValues: {
      ...createEmptyFormValues(),
      postoGraduacao: 'TC',
      quadro: 'QOPM',
      genero: 'M',
      nomeRequerente: 'RODRIGO DE ARAÚJO RIBEIRO',
      matricula: '50.805/5',
      tipoAfastamento: 'Dispensa Recompensa',
      dispensaQuantosDias: '20',
      dispensaDataInicio: '2026-11-05',
      dispensaDataTermino: '2026-11-24',
      dispensaDocSei: '219140204',
    },
    textoGerado:
      'TC QOPM RODRIGO DE ARAÚJO RIBEIRO, Mat. 50.805/5, concedido 20 (vinte) dias de Dispensa Recompensa a serem usufruídos no período de 05 a 24 de novembro de 2026. Doc sei 219140204.',
    textoEditado: null,
  },
];

export const EXEMPLO_MINUTA_009_ITEMS: PublicacaoItem[] = [
  {
    id: 'exemplo-009-1',
    createdAt: '2026-12-01T17:40:00.000Z',
    parte: 4,
    subsecao: 'Referência Elogiosa',
    grupoTitulo: null,
    categoriaMilitar: 'Oficiais',
    formValues: {
      ...createEmptyFormValues(),
      postoGraduacao: 'MAJ',
      quadro: 'QOPM',
      genero: 'M',
      nomeRequerente: 'LEONARDO ANTUNES LOBO',
      matricula: '',
      tipoAfastamento: 'Elogio',
      elogioEstilo: 'individual',
      referenciaElogiosa: `É por dever de justiça e em reconhecimento aos relevantes serviços prestados à Polícia Militar do Distrito Federal que consigno a presente referência elogiosa ao MAJ QOPM LEONARDO ANTUNES LOBO, em razão de sua destacada atuação à frente da Chefia da Assessoria de Elaboração de Projetos do Departamento de Logística e Finanças (AEP/DLF), no período de 15/07/2024 a 11/11/2026.

Durante os mais de dois anos no exercício de suas atribuições, o referido Oficial demonstrou elevado senso de responsabilidade, competência técnica, dedicação e comprometimento institucional, desempenhando papel fundamental no planejamento e na coordenação de contratações de bens e serviços de interesse da Corporação. À frente da AEP/DLF, conduziu os trabalhos com profissionalismo e visão estratégica, contribuindo para o aprimoramento dos processos de planejamento das contratações públicas e para o atendimento das demandas logísticas das diversas unidades da PMDF.

Sua atuação revelou-se especialmente relevante na elaboração e no desenvolvimento de documentos e artefatos de planejamento das contratações, no assessoramento à condução de projetos alinhados ao planejamento estratégico institucional e na articulação com as áreas responsáveis pelo planejamento orçamentário. Nesse contexto, participou ativamente do planejamento de contratações de expressiva importância para a Corporação, destacando-se aquelas destinadas ao fornecimento de combustíveis para toda a PMDF e à implantação do Centro Integrado de Comando e Controle Metropolitano (CICCM), iniciativas que exigiram capacidade de planejamento, conhecimento técnico, visão sistêmica e permanente atenção ao interesse público.

Ressalta-se, ainda, sua dedicação na condução das atividades inerentes à Assessoria, que abrangem desde a elaboração da documentação técnica necessária ao planejamento das contratações até o acompanhamento dos projetos em andamento e os procedimentos relacionados a adesões a atas de registro de preços e licitações de outros órgãos. O desempenho dessas atribuições demanda organização, precisão, capacidade de articulação e profundo compromisso com a eficiência administrativa, qualidades demonstradas pelo Oficial ao longo de sua gestão.

Ao chefiar a AEP/DLF, o MAJ QOPM LEONARDO ANTUNES LOBO evidenciou não apenas domínio técnico e capacidade gerencial, mas também espírito público, iniciativa e dedicação à missão institucional. Sua contribuição foi significativa para o fortalecimento da governança logística, para a qualificação dos processos de contratação e para a busca de soluções capazes de atender às necessidades da Corporação, refletindo positivamente nos resultados alcançados pelo Departamento de Logística e Finanças.

Por todo o exposto, manifesto meu reconhecimento e sincera gratidão ao MAJ QOPM LEONARDO ANTUNES LOBO pelos excelentes serviços prestados, cuja atuação honrou as funções que lhe foram confiadas e contribuiu de maneira efetiva para o cumprimento da missão institucional da Polícia Militar do Distrito Federal. Formulo-lhe votos de contínuo sucesso em sua trajetória profissional, com a certeza de que os atributos demonstrados continuarão a engrandecer a Corporação e a sociedade a que serve. (INDIVIDUAL)`,
    },
    textoGerado: `REFERÊNCIA ELOGIOSA

É por dever de justiça e em reconhecimento aos relevantes serviços prestados à Polícia Militar do Distrito Federal que consigno a presente referência elogiosa ao MAJ QOPM LEONARDO ANTUNES LOBO, em razão de sua destacada atuação à frente da Chefia da Assessoria de Elaboração de Projetos do Departamento de Logística e Finanças (AEP/DLF), no período de 15/07/2024 a 11/11/2026.

Durante os mais de dois anos no exercício de suas atribuições, o referido Oficial demonstrou elevado senso de responsabilidade, competência técnica, dedicação e comprometimento institucional, desempenhando papel fundamental no planejamento e na coordenação de contratações de bens e serviços de interesse da Corporação. À frente da AEP/DLF, conduziu os trabalhos com profissionalismo e visão estratégica, contribuindo para o aprimoramento dos processos de planejamento das contratações públicas e para o atendimento das demandas logísticas das diversas unidades da PMDF.

Sua atuação revelou-se especialmente relevante na elaboração e no desenvolvimento de documentos e artefatos de planejamento das contratações, no assessoramento à condução de projetos alinhados ao planejamento estratégico institucional e na articulação com as áreas responsáveis pelo planejamento orçamentário. Nesse contexto, participou ativamente do planejamento de contratações de expressiva importância para a Corporação, destacando-se aquelas destinadas ao fornecimento de combustíveis para toda a PMDF e à implantação do Centro Integrado de Comando e Controle Metropolitano (CICCM), iniciativas que exigiram capacidade de planejamento, conhecimento técnico, visão sistêmica e permanente atenção ao interesse público.

Ressalta-se, ainda, sua dedicação na condução das atividades inerentes à Assessoria, que abrangem desde a elaboração da documentação técnica necessária ao planejamento das contratações até o acompanhamento dos projetos em andamento e os procedimentos relacionados a adesões a atas de registro de preços e licitações de outros órgãos. O desempenho dessas atribuições demanda organização, precisão, capacidade de articulação e profundo compromisso com a eficiência administrativa, qualidades demonstradas pelo Oficial ao longo de sua gestão.

Ao chefiar a AEP/DLF, o MAJ QOPM LEONARDO ANTUNES LOBO evidenciou não apenas domínio técnico e capacidade gerencial, mas também espírito público, iniciativa e dedicação à missão institucional. Sua contribuição foi significativa para o fortalecimento da governança logística, para a qualificação dos processos de contratação e para a busca de soluções capazes de atender às necessidades da Corporação, refletindo positivamente nos resultados alcançados pelo Departamento de Logística e Finanças.

Por todo o exposto, manifesto meu reconhecimento e sincera gratidão ao MAJ QOPM LEONARDO ANTUNES LOBO pelos excelentes serviços prestados, cuja atuação honrou as funções que lhe foram confiadas e contribuiu de maneira efetiva para o cumprimento da missão institucional da Polícia Militar do Distrito Federal. Formulo-lhe votos de contínuo sucesso em sua trajetória profissional, com a certeza de que os atributos demonstrados continuarão a engrandecer a Corporação e a sociedade a que serve. (INDIVIDUAL)`,
    textoEditado: null,
  },
  {
    id: 'exemplo-009-2',
    createdAt: '2026-12-01T17:45:00.000Z',
    parte: 4,
    subsecao: 'Referência Elogiosa',
    grupoTitulo: null,
    categoriaMilitar: 'Oficiais',
    formValues: {
      ...createEmptyFormValues(),
      postoGraduacao: 'MAJ',
      quadro: 'QOPM',
      genero: 'F',
      nomeRequerente: 'FERNANDA CAROLINE DE OLIVEIRA LEITE PEREIRA',
      matricula: '199.941/9',
      tipoAfastamento: 'Elogio',
      elogioEstilo: 'recompensa',
      elogioDiasDispensa: '5',
      referenciaElogiosa: `Considerando o elevado comprometimento, a dedicação e o profissionalismo demonstrados pela MAJ QOPM FERNANDA CAROLINE DE OLIVEIRA LEITE PEREIRA, matrícula 199.941/9, na elaboração, coordenação e acompanhamento do projeto de adequação e modernização da sala do Comandante-Geral;

Considerando que a Oficial se dedicou de forma excepcional à execução da missão, inclusive durante seu período de férias, contribuindo diretamente para o adequado desenvolvimento dos trabalhos e para a melhoria do ambiente institucional;

Concedo-lhe referência elogiosa e 5 (cinco) dias de dispensa do serviço como recompensa, nos seguintes termos:

REFERÊNCIA ELOGIOSA

À MAJ QOPM FERNANDA CAROLINE DE OLIVEIRA LEITE PEREIRA, matrícula 199.941/9, pelo elevado comprometimento, dedicação e profissionalismo demonstrados na elaboração, coordenação e acompanhamento do projeto de adequação e modernização da sala do Comandante-Geral.

A Oficial destacou-se pela iniciativa, responsabilidade, zelo e elevado espírito de colaboração no cumprimento da missão, dedicando-se de forma excepcional às atividades necessárias à execução do projeto, inclusive durante seu período de férias, a fim de assegurar a adequada continuidade dos trabalhos e o alcance dos resultados pretendidos.

Sua atuação diligente e eficiente contribuiu de maneira relevante para a melhoria do ambiente institucional, evidenciando qualidades profissionais dignas de reconhecimento e servindo de exemplo aos demais integrantes da Corporação.

Em reconhecimento aos relevantes serviços prestados, concedo-lhe 5 (cinco) dias de dispensa do serviço como recompensa, a serem usufruídos em período oportuno, mediante prévio ajuste com a chefia imediata e observada a necessidade do serviço.

Diante do exposto, determino a essa Seção Administrativa que adote as providências necessárias à publicação da presente referência elogiosa e da recompensa concedida em Boletim do Comando-Geral, bem como ao respectivo registro nos assentamentos funcionais da Oficial.`,
    },
    textoGerado: `REFERÊNCIA ELOGIOSA

Considerando o elevado comprometimento, a dedicação e o profissionalismo demonstrados pela MAJ QOPM FERNANDA CAROLINE DE OLIVEIRA LEITE PEREIRA, matrícula 199.941/9, na elaboração, coordenação e acompanhamento do projeto de adequação e modernização da sala do Comandante-Geral;

Considerando que a Oficial se dedicou de forma excepcional à execução da missão, inclusive durante seu período de férias, contribuindo diretamente para o adequado desenvolvimento dos trabalhos e para a melhoria do ambiente institucional;

Concedo-lhe referência elogiosa e 5 (cinco) dias de dispensa do serviço como recompensa, nos seguintes termos:

REFERÊNCIA ELOGIOSA

À MAJ QOPM FERNANDA CAROLINE DE OLIVEIRA LEITE PEREIRA, matrícula 199.941/9, pelo elevado comprometimento, dedicação e profissionalismo demonstrados na elaboração, coordenação e acompanhamento do projeto de adequação e modernização da sala do Comandante-Geral.

A Oficial destacou-se pela iniciativa, responsabilidade, zelo e elevado espírito de colaboração no cumprimento da missão, dedicando-se de forma excepcional às atividades necessárias à execução do projeto, inclusive durante seu período de férias, a fim de assegurar a adequada continuidade dos trabalhos e o alcance dos resultados pretendidos.

Sua atuação diligente e eficiente contribuiu de maneira relevante para a melhoria do ambiente institucional, evidenciando qualidades profissionais dignas de reconhecimento e servindo de exemplo aos demais integrantes da Corporação.

Em reconhecimento aos relevantes serviços prestados, concedo-lhe 5 (cinco) dias de dispensa do serviço como recompensa, a serem usufruídos em período oportuno, mediante prévio ajuste com a chefia imediata e observada a necessidade do serviço.

Diante do exposto, determino a essa Seção Administrativa que adote as providências necessárias à publicação da presente referência elogiosa e da recompensa concedida em Boletim do Comando-Geral, bem como ao respectivo registro nos assentamentos funcionais da Oficial.`,
    textoEditado: null,
  },
];
