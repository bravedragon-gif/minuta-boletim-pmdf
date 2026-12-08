export type PostoGraduacao =
  | ''
  | 'CEL'
  | 'TC'
  | 'MAJ'
  | 'CAP'
  | '1º TEN'
  | '2º TEN'
  | 'ST'
  | '1º SGT'
  | '2º SGT'
  | '3º SGT'
  | 'CB'
  | 'SD'
  | 'Funcionário Civil';

export type Quadro = '' | 'QOPM' | 'QOPMA' | 'QOPME' | 'QPPMC' | 'PTTC';

export type Genero = 'M' | 'F';

export type TipoAfastamento =
  | ''
  | 'Antecipação de Férias'
  | 'Abono de Ponto Anual'
  | 'Abono Natalício'
  | 'Dispensa Recompensa'
  | 'Atestados (LTSP)'
  | 'Reprogramação de Férias'
  | 'Licenças'
  | 'Gozo de Férias'
  | 'Requerimentos'
  | 'Curso'
  | 'Portaria'
  | 'Cancelamento'
  | 'Elogio';

export type FormSectionId =
  | 'antecipacao'
  | 'abono'
  | 'abono_natalicio'
  | 'dispensa'
  | 'ltsp'
  | 'reprogramacao'
  | 'licencas'
  | 'gozo_ferias'
  | 'requerimentos'
  | 'cursos'
  | 'portarias'
  | 'cancelamento'
  | 'elogio';

export type MesAno =
  | ''
  | 'Janeiro'
  | 'Fevereiro'
  | 'Março'
  | 'Abril'
  | 'Maio'
  | 'Junho'
  | 'Julho'
  | 'Agosto'
  | 'Setembro'
  | 'Outubro'
  | 'Novembro'
  | 'Dezembro';

export type TipoRequerimento =
  | ''
  | 'Antecipação de Férias'
  | 'Reprogramação de Férias'
  | 'Abono'
  | 'Abono Natalício';

export type TipoCancelamento =
  | ''
  | 'Abono de Ponto Anual'
  | 'Abono Natalício'
  | 'Antecipação de Férias'
  | 'Reprogramação de Férias';

export type CategoriaMilitar = 'Oficiais' | 'Praças' | 'Servidores Civis';

export type TipoLicenca =
  | ''
  | 'Paternidade'
  | 'Luto'
  | 'Maternidade'
  | 'Para Tratamento de Pessoa da Família'
  | 'Outro';

export type EstiloElogio = 'individual' | 'recompensa' | 'livre';

export type ParteBoletimNumber = 1 | 2 | 3 | 4 | 5 | 6;

export interface FormValues {
  // Etapa 1 - Identificação do Militar / Servidor
  postoGraduacao: PostoGraduacao;
  quadro: Quadro;
  genero: Genero;
  nomeRequerente: string;
  matricula: string;
  tipoAfastamento: TipoAfastamento;

  // Seletor de subtipo quando a opção "Requerimentos" é escolhida
  requerimentoTipo: TipoRequerimento;

  // Seção própria: ANTECIPAÇÃO DE FÉRIAS
  antecipacaoAnoReferencia: string;
  antecipacaoMesOrigem: MesAno;
  antecipacaoAnoOrigem: string;
  antecipacaoQuantosDias: string;
  antecipacaoDataInicio: string;
  antecipacaoDataTermino: string;
  antecipacaoReqDocSei: string;
  antecipacaoReqDocSeiUrl: string;
  antecipacaoDataDeferimento: string;
  antecipacaoDefDocSei: string;
  antecipacaoDefDocSeiUrl: string;

  // Seção própria: ABONO DE PONTO ANUAL
  abonoAnoReferencia: string;
  abonoQuantosDias: string;
  abonoDataInicio: string;
  abonoDataTermino: string;
  abonoDiasRestantes: string;
  abonoDiasFracionados: string;
  abonoReqDocSei: string;
  abonoReqDocSeiUrl: string;
  abonoDataDeferimento: string;
  abonoDefDocSei: string;
  abonoDefDocSeiUrl: string;

  // Seção própria: ABONO NATALÍCIO (01 dia)
  abonoNatalicioAnoReferencia: string;
  abonoNatalicioData: string;
  abonoNatalicioReqDocSei: string;
  abonoNatalicioReqDocSeiUrl: string;
  abonoNatalicioDataDeferimento: string;
  abonoNatalicioDefDocSei: string;
  abonoNatalicioDefDocSeiUrl: string;

  // Seção própria: REPROGRAMAÇÃO DE FÉRIAS
  reprogramacaoAnoReferencia: string;
  reprogramacaoMesOrigem: MesAno;
  reprogramacaoAnoOrigem: string;
  reprogramacaoMesReprogramado: MesAno;
  reprogramacaoAnoReprogramado: string;
  reprogramacaoReqDocSei: string;
  reprogramacaoReqDocSeiUrl: string;
  reprogramacaoDataDeferimento: string;
  reprogramacaoDefDocSei: string;
  reprogramacaoDefDocSeiUrl: string;

  // Seção própria: DISPENSA RECOMPENSA
  dispensaQuantosDias: string;
  dispensaDataInicio: string;
  dispensaDataTermino: string;
  dispensaDocSei: string;
  dispensaDocSeiUrl: string;
  dispensaMotivo: string;

  // Seção própria: ATESTADOS (LTSP)
  ltspQuantosDias: string;
  ltspDataInicio: string;
  ltspDataTermino: string;
  ltspProcessoSei: string;
  ltspProcessoSeiUrl: string;

  // Seção própria: LICENÇAS
  licencaTipo: TipoLicenca;
  licencaTipoOutro: string;
  licencaDataInicio: string;
  licencaDataTermino: string;

  // Seção própria: GOZO DE FÉRIAS
  gozoAnoReferencia: string;
  gozoMesGozo: MesAno;
  gozoAnoGozo: string;
  gozoQuantosDias: string;
  gozoDataInicio: string;
  gozoDataTermino: string;
  gozoDiasRestantes: string;
  gozoNumeroAtesto: string;

  // Seção própria: CURSOS
  cursoNome: string;
  cursoRealizadoPor: string;
  cursoDataInicio: string;
  cursoDataTermino: string;
  cursoCargaHoraria: string;
  cursoReqDocSei: string;
  cursoReqDocSeiUrl: string;
  cursoDefDocSei: string;
  cursoDefDocSeiUrl: string;

  // Seção própria: PORTARIAS
  portariaNumero: string;
  portariaTexto: string;

  // Seção própria: CANCELAMENTO
  cancelamentoRequerimento: TipoCancelamento;
  cancelamentoBcgNumero: string;
  cancelamentoDataBcg: string;
  cancelamentoCategoria: '' | 'Oficiais' | 'Praças';
  cancelamentoExercicio: string;
  cancelamentoQuantosDias: string;
  cancelamentoDataInicio: string;
  cancelamentoDataTermino: string;
  cancelamentoMesOrigem: MesAno;
  cancelamentoMesReprogramado: MesAno;

  // Seção própria: ELOGIO
  elogioEstilo: EstiloElogio;
  elogioDiasDispensa: string;
  referenciaElogiosa: string;
}

export interface MinutaMetadata {
  numeroMinuta: string;
  tipoBoletim: string;
  tituloAtos: string;
  assinanteNome: string;
  assinanteMatricula: string;
}

export interface PublicacaoItem {
  id: string;
  createdAt: string;
  formValues: FormValues;
  parte: ParteBoletimNumber;
  subsecao: string;
  grupoTitulo?: string | null;
  categoriaMilitar: CategoriaMilitar | null;
  textoGerado: string;
  textoEditado: string | null;
}

export interface SavedMinuta {
  id: string;
  updatedAt: string;
  metadata: MinutaMetadata;
  items: PublicacaoItem[];
}

export type ThemeMode = 'light' | 'dark';

export type ValidationErrors = Partial<Record<keyof FormValues, string>>;
