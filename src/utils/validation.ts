import { getSectionForTipo } from '../data/formConfig';
import type { FormValues, ValidationErrors } from '../types/minuta';
import { isValidSeiUrl } from './seiLinks';

function validateOptionalUrl(
  errors: ValidationErrors,
  field: keyof FormValues,
  value: string | undefined
): void {
  const trimmed = (value ?? '').trim();
  if (trimmed && !isValidSeiUrl(trimmed)) {
    errors[field] = 'Informe um link válido (ex.: http://sei.df.gov.br/...).';
  }
}

function isNumeric(value: string): boolean {
  const v = value.trim().replace(',', '.');
  return v !== '' && !Number.isNaN(Number(v));
}

function isInteger(value: string): boolean {
  const v = value.trim();
  return /^-?\d+$/.test(v);
}

function isNumberGreaterThanZero(value: string): boolean {
  const v = value.trim().replace(',', '.');
  if (v === '') return false;
  const n = Number(v);
  return !Number.isNaN(n) && n > 0;
}

export function validateStep1(values: FormValues): ValidationErrors {
  const errors: ValidationErrors = {};
  if (!values.tipoAfastamento) {
    errors.tipoAfastamento =
      'Selecione o tipo de afastamento ou publicação para continuar.';
  }
  return errors;
}

function validateAntecipacaoFields(values: FormValues): ValidationErrors {
  const errors: ValidationErrors = {};
  if (!values.antecipacaoAnoReferencia.trim()) {
    errors.antecipacaoAnoReferencia = 'Informe o exercício (ano de referência).';
  }
  if (!values.antecipacaoMesOrigem) {
    errors.antecipacaoMesOrigem = 'Selecione o mês previsto no Calendário de Férias.';
  }
  if (!values.antecipacaoQuantosDias.trim()) {
    errors.antecipacaoQuantosDias = 'Informe a quantidade de dias.';
  } else if (!isInteger(values.antecipacaoQuantosDias)) {
    errors.antecipacaoQuantosDias = 'Insira somente números inteiros.';
  }
  if (!values.antecipacaoDataInicio) {
    errors.antecipacaoDataInicio = 'Informe a Data de Início.';
  }
  if (!values.antecipacaoDataTermino) {
    errors.antecipacaoDataTermino = 'Informe a Data de Término.';
  }
  if (!values.antecipacaoReqDocSei.trim()) {
    errors.antecipacaoReqDocSei = 'Informe o Requerimento DOC SEI.';
  }
  if (
    values.antecipacaoDefDocSei.trim() &&
    !isNumberGreaterThanZero(values.antecipacaoDefDocSei)
  ) {
    errors.antecipacaoDefDocSei = 'Precisa ser um número maior que 0.';
  }
  validateOptionalUrl(errors, 'antecipacaoReqDocSeiUrl', values.antecipacaoReqDocSeiUrl);
  validateOptionalUrl(errors, 'antecipacaoDefDocSeiUrl', values.antecipacaoDefDocSeiUrl);
  return errors;
}

function validateAbonoFields(values: FormValues): ValidationErrors {
  const errors: ValidationErrors = {};
  if (!values.abonoAnoReferencia.trim()) {
    errors.abonoAnoReferencia = 'Informe o Ano de Referência (exercício).';
  }
  if (
    values.abonoQuantosDias.trim() &&
    !isInteger(values.abonoQuantosDias)
  ) {
    errors.abonoQuantosDias = 'Insira somente números inteiros.';
  }
  if (
    !values.abonoDataInicio &&
    !values.abonoDiasFracionados.trim()
  ) {
    errors.abonoDataInicio =
      'Informe a Data de Início (ou preencha Dias Fracionados).';
  }
  if (values.abonoDataInicio && !values.abonoDataTermino) {
    errors.abonoDataTermino = 'Informe a Data de Término.';
  }
  if (!values.abonoReqDocSei.trim()) {
    errors.abonoReqDocSei = 'Informe o Requerimento DOC SEI.';
  } else if (!isNumeric(values.abonoReqDocSei)) {
    errors.abonoReqDocSei = 'Precisa ser um número.';
  }
  if (!values.abonoDefDocSei.trim()) {
    errors.abonoDefDocSei = 'Informe o Deferimento DOC SEI.';
  } else if (!isNumberGreaterThanZero(values.abonoDefDocSei)) {
    errors.abonoDefDocSei = 'Precisa ser um número maior que 0.';
  }
  validateOptionalUrl(errors, 'abonoReqDocSeiUrl', values.abonoReqDocSeiUrl);
  validateOptionalUrl(errors, 'abonoDefDocSeiUrl', values.abonoDefDocSeiUrl);
  return errors;
}

function validateAbonoNatalicioFields(values: FormValues): ValidationErrors {
  const errors: ValidationErrors = {};
  if (!values.abonoNatalicioAnoReferencia.trim()) {
    errors.abonoNatalicioAnoReferencia =
      'Informe o Ano de Referência (exercício).';
  }
  if (!values.abonoNatalicioData) {
    errors.abonoNatalicioData = 'Informe a Data do Abono Natalício.';
  }
  if (!values.abonoNatalicioReqDocSei.trim()) {
    errors.abonoNatalicioReqDocSei = 'Informe o Requerimento DOC SEI.';
  } else if (!isNumeric(values.abonoNatalicioReqDocSei)) {
    errors.abonoNatalicioReqDocSei = 'Precisa ser um número.';
  }
  if (!values.abonoNatalicioDefDocSei.trim()) {
    errors.abonoNatalicioDefDocSei = 'Informe o Deferimento DOC SEI.';
  } else if (!isNumberGreaterThanZero(values.abonoNatalicioDefDocSei)) {
    errors.abonoNatalicioDefDocSei = 'Precisa ser um número maior que 0.';
  }
  validateOptionalUrl(
    errors,
    'abonoNatalicioReqDocSeiUrl',
    values.abonoNatalicioReqDocSeiUrl
  );
  validateOptionalUrl(
    errors,
    'abonoNatalicioDefDocSeiUrl',
    values.abonoNatalicioDefDocSeiUrl
  );
  return errors;
}

function validateReprogramacaoFields(values: FormValues): ValidationErrors {
  const errors: ValidationErrors = {};
  if (!values.reprogramacaoAnoReferencia.trim()) {
    errors.reprogramacaoAnoReferencia = 'Informe o exercício (ano de referência).';
  }
  if (!values.reprogramacaoMesOrigem) {
    errors.reprogramacaoMesOrigem = 'Selecione o Mês de Origem.';
  }
  if (!values.reprogramacaoMesReprogramado) {
    errors.reprogramacaoMesReprogramado = 'Selecione o Mês Reprogramado.';
  }
  if (!values.reprogramacaoReqDocSei.trim()) {
    errors.reprogramacaoReqDocSei = 'Informe o Requerimento DOC SEI.';
  } else if (!isNumeric(values.reprogramacaoReqDocSei)) {
    errors.reprogramacaoReqDocSei = 'Precisa ser um número.';
  }
  if (!values.reprogramacaoDefDocSei.trim()) {
    errors.reprogramacaoDefDocSei = 'Informe o Deferimento DOC SEI.';
  } else if (!isNumberGreaterThanZero(values.reprogramacaoDefDocSei)) {
    errors.reprogramacaoDefDocSei = 'Precisa ser um número maior que 0.';
  }
  validateOptionalUrl(
    errors,
    'reprogramacaoReqDocSeiUrl',
    values.reprogramacaoReqDocSeiUrl
  );
  validateOptionalUrl(
    errors,
    'reprogramacaoDefDocSeiUrl',
    values.reprogramacaoDefDocSeiUrl
  );
  return errors;
}

export function validateStep2(values: FormValues): ValidationErrors {
  const errors: ValidationErrors = {};
  const section = getSectionForTipo(values.tipoAfastamento);

  switch (section) {
    case 'antecipacao':
      return validateAntecipacaoFields(values);

    case 'abono':
      return validateAbonoFields(values);

    case 'abono_natalicio':
      return validateAbonoNatalicioFields(values);

    case 'reprogramacao':
      return validateReprogramacaoFields(values);

    case 'requerimentos': {
      if (!values.requerimentoTipo) {
        return { requerimentoTipo: 'Selecione o objeto do requerimento.' };
      }
      if (values.requerimentoTipo === 'Antecipação de Férias') {
        return validateAntecipacaoFields(values);
      }
      if (values.requerimentoTipo === 'Abono') {
        return validateAbonoFields(values);
      }
      if (values.requerimentoTipo === 'Abono Natalício') {
        return validateAbonoNatalicioFields(values);
      }
      return validateReprogramacaoFields(values);
    }

    case 'dispensa': {
      if (!values.dispensaQuantosDias.trim()) {
        errors.dispensaQuantosDias = 'Informe a quantidade de dias.';
      } else if (!isInteger(values.dispensaQuantosDias)) {
        errors.dispensaQuantosDias = 'Insira somente números inteiros.';
      }
      if (!values.dispensaDataInicio) {
        errors.dispensaDataInicio = 'Informe a Data de Início.';
      }
      if (!values.dispensaDataTermino) {
        errors.dispensaDataTermino = 'Informe a Data de Término.';
      }
      if (!values.dispensaDocSei.trim()) {
        errors.dispensaDocSei = 'Informe o DOC / Processo SEI.';
      }
      validateOptionalUrl(errors, 'dispensaDocSeiUrl', values.dispensaDocSeiUrl);
      break;
    }

    case 'ltsp': {
      if (!values.ltspQuantosDias.trim()) {
        errors.ltspQuantosDias = 'Informe a quantidade de dias.';
      } else if (!isInteger(values.ltspQuantosDias)) {
        errors.ltspQuantosDias = 'Insira somente números inteiros.';
      }
      if (!values.ltspDataInicio) {
        errors.ltspDataInicio = 'Informe a Data de Início.';
      }
      if (!values.ltspDataTermino) {
        errors.ltspDataTermino = 'Informe a Data de Término.';
      }
      if (!values.ltspProcessoSei.trim()) {
        errors.ltspProcessoSei = 'Informe o Processo / DOC SEI.';
      }
      validateOptionalUrl(errors, 'ltspProcessoSeiUrl', values.ltspProcessoSeiUrl);
      break;
    }

    case 'licencas': {
      if (!values.licencaTipo) {
        errors.licencaTipo = 'Selecione o tipo de licença.';
      } else if (
        values.licencaTipo === 'Outro' &&
        !values.licencaTipoOutro.trim()
      ) {
        errors.licencaTipoOutro = 'Especifique o tipo de licença.';
      }
      if (!values.licencaDataInicio) {
        errors.licencaDataInicio = 'Informe a Data de Início.';
      }
      if (!values.licencaDataTermino) {
        errors.licencaDataTermino = 'Informe a Data de Término.';
      }
      break;
    }

    case 'gozo_ferias': {
      if (!values.gozoAnoReferencia.trim()) {
        errors.gozoAnoReferencia = 'Informe o Ano de Referência (4 dígitos).';
      } else if (!/^\d{4}$/.test(values.gozoAnoReferencia.trim())) {
        errors.gozoAnoReferencia = 'Ano com 4 dígitos (ex.: 2025).';
      }
      if (!values.gozoMesGozo) {
        errors.gozoMesGozo = 'Selecione o Mês de Gozo.';
      }
      if (!values.gozoAnoGozo.trim()) {
        errors.gozoAnoGozo = 'Informe o Ano de Gozo (4 dígitos).';
      } else if (!/^\d{4}$/.test(values.gozoAnoGozo.trim())) {
        errors.gozoAnoGozo = 'Ano de 4 dígitos (ex.: 2026).';
      }
      if (!values.gozoQuantosDias.trim()) {
        errors.gozoQuantosDias = 'Informe a quantidade de dias.';
      } else if (!isInteger(values.gozoQuantosDias)) {
        errors.gozoQuantosDias = 'Insira somente números inteiros.';
      }
      if (!values.gozoDataInicio) {
        errors.gozoDataInicio = 'Informe a Data de Início.';
      }
      if (!values.gozoDataTermino) {
        errors.gozoDataTermino = 'Informe a Data de Término.';
      }
      if (!values.gozoDiasRestantes.trim()) {
        errors.gozoDiasRestantes = 'Informe os Dias Restantes.';
      } else if (!isInteger(values.gozoDiasRestantes)) {
        errors.gozoDiasRestantes = 'Insira somente números inteiros.';
      }
      if (!values.gozoNumeroAtesto.trim()) {
        errors.gozoNumeroAtesto = 'Informe o Nº do Atesto.';
      } else if (!isNumeric(values.gozoNumeroAtesto)) {
        errors.gozoNumeroAtesto = 'Precisa ser um número.';
      }
      break;
    }

    case 'cursos': {
      if (!values.cursoNome.trim()) {
        errors.cursoNome = 'Informe o Nome do Curso.';
      }
      if (!values.cursoRealizadoPor.trim()) {
        errors.cursoRealizadoPor = 'Informe a instituição realizadora.';
      }
      if (!values.cursoCargaHoraria.trim()) {
        errors.cursoCargaHoraria = 'Informe a Carga Horária.';
      } else if (!isNumeric(values.cursoCargaHoraria)) {
        errors.cursoCargaHoraria = 'Precisa ser um número.';
      }
      if (!values.cursoReqDocSei.trim()) {
        errors.cursoReqDocSei = 'Informe o Requerimento DOC SEI.';
      } else if (!isNumeric(values.cursoReqDocSei)) {
        errors.cursoReqDocSei = 'Precisa ser um número.';
      }
      if (!values.cursoDefDocSei.trim()) {
        errors.cursoDefDocSei = 'Informe o Deferimento DOC SEI.';
      } else if (!isNumberGreaterThanZero(values.cursoDefDocSei)) {
        errors.cursoDefDocSei = 'Precisa ser um número maior que 0.';
      }
      validateOptionalUrl(errors, 'cursoReqDocSeiUrl', values.cursoReqDocSeiUrl);
      validateOptionalUrl(errors, 'cursoDefDocSeiUrl', values.cursoDefDocSeiUrl);
      break;
    }

    case 'portarias': {
      if (!values.portariaNumero.trim()) {
        errors.portariaNumero = 'Informe o Número da Portaria.';
      }
      if (!values.portariaTexto.trim()) {
        errors.portariaTexto = 'Insira o texto da Portaria.';
      }
      break;
    }

    case 'cancelamento': {
      if (!values.cancelamentoRequerimento) {
        errors.cancelamentoRequerimento = 'Selecione o requerimento a cancelar.';
      }
      if (!values.cancelamentoBcgNumero.trim()) {
        errors.cancelamentoBcgNumero = 'Informe o número do BCG.';
      } else if (!isNumeric(values.cancelamentoBcgNumero)) {
        errors.cancelamentoBcgNumero = 'Precisa ser um número.';
      }
      if (!values.cancelamentoDataBcg) {
        errors.cancelamentoDataBcg = 'Informe a data do BCG.';
      }
      if (!values.cancelamentoCategoria) {
        errors.cancelamentoCategoria = 'Selecione Oficiais ou Praças.';
      }
      if (!values.cancelamentoExercicio.trim()) {
        errors.cancelamentoExercicio = 'Informe o exercício.';
      } else if (!isNumeric(values.cancelamentoExercicio)) {
        errors.cancelamentoExercicio = 'Precisa ser um número.';
      }
      break;
    }

    case 'elogio': {
      if (!values.referenciaElogiosa.trim()) {
        errors.referenciaElogiosa =
          'Campo obrigatório: insira o texto da Referência Elogiosa.';
      }
      break;
    }
  }

  return errors;
}
