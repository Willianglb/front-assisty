export function formatCurrency(value: string | number | null | undefined): string {
  if (value === null || value === undefined || value === '') return '—';
  const num = typeof value === 'string' ? Number(value) : value;
  if (Number.isNaN(num)) return '—';
  return num.toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  });
}

export function formatDate(value: string | null | undefined): string {
  if (!value) return '—';
  // value pode vir como '2026-05-10' (Date) — evita TZ shift criando manualmente
  const [year, month, day] = value.slice(0, 10).split('-').map(Number);
  if (!year || !month || !day) return value;
  const date = new Date(year, month - 1, day);
  return date.toLocaleDateString('pt-BR');
}

export function formatTipoPessoa(value: 'F' | 'J'): string {
  return value === 'F' ? 'PF' : 'PJ';
}
