export function onlyDigits(value: string): string {
  return value.replace(/\D/g, '');
}

export function maskCPF(value: string): string {
  const digits = onlyDigits(value).slice(0, 11);
  return digits
    .replace(/(\d{3})(\d)/, '$1.$2')
    .replace(/(\d{3})(\d)/, '$1.$2')
    .replace(/(\d{3})(\d{1,2})$/, '$1-$2');
}

export function maskCNPJ(value: string): string {
  const digits = onlyDigits(value).slice(0, 14);
  return digits
    .replace(/(\d{2})(\d)/, '$1.$2')
    .replace(/(\d{3})(\d)/, '$1.$2')
    .replace(/(\d{3})(\d)/, '$1/$2')
    .replace(/(\d{4})(\d{1,2})$/, '$1-$2');
}

export function maskDocument(value: string, tp: 'F' | 'J'): string {
  return tp === 'F' ? maskCPF(value) : maskCNPJ(value);
}

export function maskCEP(value: string): string {
  const digits = onlyDigits(value).slice(0, 8);
  return digits.replace(/(\d{5})(\d)/, '$1-$2');
}

export function maskPhone(value: string): string {
  const digits = onlyDigits(value).slice(0, 11);
  if (digits.length <= 10) {
    return digits.replace(/(\d{2})(\d{4})(\d)/, '($1) $2-$3').trim();
  }
  return digits.replace(/(\d{2})(\d{5})(\d)/, '($1) $2-$3').trim();
}

// ---- Validação CPF/CNPJ -----------------------------------------------------

export function isValidCPF(value: string): boolean {
  const cpf = onlyDigits(value);
  if (cpf.length !== 11 || /^(\d)\1+$/.test(cpf)) return false;

  const dv = (digits: string, factorStart: number) => {
    const total = digits
      .split('')
      .reduce((acc, d, i) => acc + Number(d) * (factorStart - i), 0);
    const rest = (total * 10) % 11;
    return rest === 10 ? 0 : rest;
  };

  return dv(cpf.slice(0, 9), 10) === Number(cpf[9]) && dv(cpf.slice(0, 10), 11) === Number(cpf[10]);
}

export function isValidCNPJ(value: string): boolean {
  const cnpj = onlyDigits(value);
  if (cnpj.length !== 14 || /^(\d)\1+$/.test(cnpj)) return false;

  const weights1 = [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];
  const weights2 = [6, ...weights1];

  const dv = (digits: string, weights: number[]) => {
    const total = digits.split('').reduce((acc, d, i) => acc + Number(d) * weights[i], 0);
    const rest = total % 11;
    return rest < 2 ? 0 : 11 - rest;
  };

  return (
    dv(cnpj.slice(0, 12), weights1) === Number(cnpj[12]) &&
    dv(cnpj.slice(0, 13), weights2) === Number(cnpj[13])
  );
}

export function isValidDocument(value: string, tp: 'F' | 'J'): boolean {
  return tp === 'F' ? isValidCPF(value) : isValidCNPJ(value);
}
