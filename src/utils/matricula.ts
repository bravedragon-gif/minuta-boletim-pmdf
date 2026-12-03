/** Matrícula numérica com dígito verificador opcional X (mesma regra do SecAdmin). */
export function normalizeMatriculaDigits(value: string | null | undefined): string {
  const normalized = String(value ?? '')
    .toUpperCase()
    .replace(/[\s./-]/g, '');
  return /^[0-9]+X?$/.test(normalized) ? normalized : '';
}

export function emailFromMatricula(matr: string): string {
  return `${normalizeMatriculaDigits(matr)}@app.local`;
}
