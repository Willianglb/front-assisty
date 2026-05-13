import { useCallback, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import type { ClientesFilters, TipoPessoa } from '@/types';

const DEFAULTS: ClientesFilters = {
  page: 1,
  page_size: 10,
  search: '',
  uf: '',
  microrreg: '',
  vendedor: '',
  tp_pessoa: '',
};

const SERIALIZABLE: (keyof ClientesFilters)[] = [
  'page',
  'page_size',
  'search',
  'uf',
  'microrreg',
  'vendedor',
  'tp_pessoa',
];

function parse(params: URLSearchParams): ClientesFilters {
  const page = Number(params.get('page') ?? DEFAULTS.page);
  const pageSize = Number(params.get('page_size') ?? DEFAULTS.page_size);
  return {
    page: Number.isFinite(page) && page > 0 ? page : 1,
    page_size: Number.isFinite(pageSize) && pageSize > 0 ? pageSize : DEFAULTS.page_size,
    search: params.get('search') ?? '',
    uf: (params.get('uf') ?? '').toUpperCase(),
    microrreg: params.get('microrreg') ?? '',
    vendedor: params.get('vendedor') ?? '',
    tp_pessoa: (params.get('tp_pessoa') ?? '') as TipoPessoa | '',
  };
}

export function useClienteFiltersFromUrl() {
  const [params, setParams] = useSearchParams();

  const filters = useMemo(() => parse(params), [params]);

  const setFilters = useCallback(
    (next: Partial<ClientesFilters>) => {
      setParams(
        (prev) => {
          const merged: ClientesFilters = { ...parse(prev), ...next };
          const out = new URLSearchParams();
          for (const key of SERIALIZABLE) {
            const value = merged[key];
            if (value === undefined || value === null || value === '') continue;
            if (key === 'page' && value === 1) continue;
            if (key === 'page_size' && value === DEFAULTS.page_size) continue;
            out.set(key, String(value));
          }
          return out;
        },
        { replace: true }
      );
    },
    [setParams]
  );

  const resetFilters = useCallback(() => setParams(new URLSearchParams(), { replace: true }), [setParams]);

  return { filters, setFilters, resetFilters };
}
