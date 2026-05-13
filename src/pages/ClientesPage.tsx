import { useEffect, useMemo, useState } from 'react';
import { ClienteForm } from '@/components/ClienteForm';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { EmptyState } from '@/components/EmptyState';
import { Modal } from '@/components/Modal';
import { PageHeader } from '@/components/PageHeader';
import { useDebounce } from '@/hooks/useDebounce';
import { useClienteFiltersFromUrl } from '@/hooks/useUrlFilters';
import {
  useClienteDetailQuery,
  useClientesQuery,
  useCreateClienteMutation,
  useDeleteClienteMutation,
  useUpdateClienteMutation,
} from '@/hooks/useClientes';
import { formatCurrency, formatDate, formatTipoPessoa } from '@/lib/format';
import type { ClientesFilters } from '@/types';

export function ClientesPage() {
  const { filters, setFilters, resetFilters } = useClienteFiltersFromUrl();
  const [searchInput, setSearchInput] = useState(filters.search ?? '');
  const debouncedSearch = useDebounce(searchInput, 350);

  useEffect(() => {
    if (debouncedSearch !== filters.search) {
      setFilters({ search: debouncedSearch || '', page: 1 });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedSearch]);

  const appliedFilters = useMemo<ClientesFilters>(
    () => ({
      ...filters,
      search: filters.search?.trim() || undefined,
      uf: filters.uf || undefined,
      microrreg: filters.microrreg || undefined,
      vendedor: filters.vendedor || undefined,
      tp_pessoa: filters.tp_pessoa || undefined,
    }),
    [filters]
  );

  const { data, isLoading, isFetching, isError, refetch } = useClientesQuery(appliedFilters);

  const [createOpen, setCreateOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);

  const editingQuery = useClienteDetailQuery(editingId);
  const createMutation = useCreateClienteMutation();
  const updateMutation = useUpdateClienteMutation();
  const deleteMutation = useDeleteClienteMutation();

  const totalLabel = data ? `${data.total} ${data.total === 1 ? 'cliente' : 'clientes'}` : '—';

  const microrregioesDisponiveis = useMemo(() => {
    if (!data) return [];
    return Array.from(new Set(data.items.map((i) => i.microrreg).filter(Boolean))) as string[];
  }, [data]);

  function changeFilter<K extends keyof ClientesFilters>(key: K, value: ClientesFilters[K]) {
    setFilters({ [key]: value, page: 1 } as Partial<ClientesFilters>);
  }

  function clearFilters() {
    setSearchInput('');
    resetFilters();
  }

  return (
    <>
      <PageHeader
        title="Clientes"
        subtitle="Listagem com mascaramento de CPF/CNPJ e data de nascimento"
        actions={
          <>
            <button className="btn btn-ghost btn-sm" onClick={() => refetch()} disabled={isFetching}>
              {isFetching ? <span className="spinner" /> : '⟳'} Atualizar
            </button>
            <button className="btn" onClick={() => setCreateOpen(true)}>
              + Novo cliente
            </button>
          </>
        }
      />

      <div className="card" style={{ marginBottom: '1rem' }}>
        <div
          style={{
            display: 'grid',
            gap: '0.75rem',
            gridTemplateColumns: 'minmax(220px, 2fr) repeat(4, minmax(120px, 1fr)) auto',
            alignItems: 'end',
          }}
        >
          <div>
            <label className="label" htmlFor="search">Busca</label>
            <input
              id="search"
              className="input"
              placeholder="Nome, CPF, instalação ou cidade"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
            />
          </div>
          <div>
            <label className="label" htmlFor="uf">UF</label>
            <input
              id="uf"
              className="input"
              value={filters.uf ?? ''}
              maxLength={2}
              placeholder="SC"
              onChange={(e) => changeFilter('uf', e.target.value.toUpperCase())}
            />
          </div>
          <div>
            <label className="label" htmlFor="micro">Microrregião</label>
            <select
              id="micro"
              className="select"
              value={filters.microrreg ?? ''}
              onChange={(e) => changeFilter('microrreg', e.target.value)}
            >
              <option value="">Todas</option>
              {microrregioesDisponiveis.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="label" htmlFor="vendedor">Vendedor</label>
            <input
              id="vendedor"
              className="input"
              value={filters.vendedor ?? ''}
              placeholder="ana.comercial"
              onChange={(e) => changeFilter('vendedor', e.target.value)}
            />
          </div>
          <div>
            <label className="label" htmlFor="tp_pessoa">Tipo</label>
            <select
              id="tp_pessoa"
              className="select"
              value={filters.tp_pessoa ?? ''}
              onChange={(e) => changeFilter('tp_pessoa', (e.target.value || '') as ClientesFilters['tp_pessoa'])}
            >
              <option value="">Ambos</option>
              <option value="F">Pessoa Física</option>
              <option value="J">Pessoa Jurídica</option>
            </select>
          </div>
          <button type="button" className="btn btn-ghost btn-sm" onClick={clearFilters}>
            Limpar
          </button>
        </div>
      </div>

      <div className="card" style={{ padding: 0 }}>
        <header
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            padding: '0.85rem 1.1rem',
            borderBottom: '1px solid var(--border)',
          }}
        >
          <strong>{totalLabel}</strong>
          {data && (
            <span className="muted" style={{ fontSize: '0.85rem' }}>
              Página {data.page} de {Math.max(1, data.pages)}
            </span>
          )}
        </header>

        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 920 }}>
            <thead>
              <tr style={{ textAlign: 'left', color: 'var(--text-muted)', fontSize: '0.78rem' }}>
                <Th>ID</Th>
                <Th>Cliente</Th>
                <Th>Documento</Th>
                <Th>Nascimento</Th>
                <Th>Cidade/UF</Th>
                <Th>Micro</Th>
                <Th>Vendedor</Th>
                <Th style={{ textAlign: 'right' }}>Valor</Th>
                <Th>Importação</Th>
                <Th style={{ textAlign: 'right' }}>Ações</Th>
              </tr>
            </thead>
            <tbody>
              {isLoading && (
                <tr>
                  <td colSpan={10} style={{ padding: '2rem', textAlign: 'center' }}>
                    <span className="spinner" />
                  </td>
                </tr>
              )}

              {isError && !isLoading && (
                <tr>
                  <td colSpan={10}>
                    <EmptyState
                      icon="⚠️"
                      title="Não foi possível carregar a lista"
                      description="Verifique se o backend está rodando."
                    />
                  </td>
                </tr>
              )}

              {!isLoading && data && data.items.length === 0 && (
                <tr>
                  <td colSpan={10}>
                    <EmptyState title="Nenhum cliente encontrado" description="Tente ajustar os filtros." />
                  </td>
                </tr>
              )}

              {data?.items.map((cliente) => (
                <tr key={cliente.id_registro} style={{ borderTop: '1px solid var(--border)' }}>
                  <Td><span className="subtle">#{cliente.id_registro}</span></Td>
                  <Td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                      <span className={`badge ${cliente.tp_pessoa === 'F' ? 'badge-pf' : 'badge-pj'}`}>
                        {formatTipoPessoa(cliente.tp_pessoa)}
                      </span>
                      <div>
                        <div style={{ fontWeight: 600 }}>{cliente.contato_nome}</div>
                        <div className="subtle" style={{ fontSize: '0.78rem' }}>
                          {cliente.inst_ref ?? '—'}
                        </div>
                      </div>
                    </div>
                  </Td>
                  <Td>
                    <code style={{ fontSize: '0.85rem' }}>{cliente.doc_cpf}</code>
                  </Td>
                  <Td>{cliente.dt_nasc ?? '—'}</Td>
                  <Td>
                    {cliente.cidade_desc ?? '—'}
                    {cliente.sig_uf ? <span className="muted"> / {cliente.sig_uf}</span> : null}
                  </Td>
                  <Td>
                    {cliente.microrreg ? <span className="badge">{cliente.microrreg}</span> : '—'}
                  </Td>
                  <Td>{cliente.usr_vendedor ?? '—'}</Td>
                  <Td style={{ textAlign: 'right', fontVariantNumeric: 'tabular-nums' }}>
                    {formatCurrency(cliente.vlr_total)}
                  </Td>
                  <Td>{formatDate(cliente.dt_import)}</Td>
                  <Td style={{ textAlign: 'right' }}>
                    <div style={{ display: 'inline-flex', gap: '0.35rem' }}>
                      <button
                        type="button"
                        className="btn btn-ghost btn-sm"
                        onClick={() => setEditingId(cliente.id_registro)}
                        title="Editar"
                      >
                        ✏️ Editar
                      </button>
                      <button
                        type="button"
                        className="btn btn-ghost btn-sm"
                        style={{ color: 'var(--danger)', borderColor: 'var(--danger)' }}
                        onClick={() => setDeletingId(cliente.id_registro)}
                        title="Remover (soft delete)"
                      >
                        🗑️
                      </button>
                    </div>
                  </Td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {data && data.pages > 1 && (
          <footer
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              padding: '0.85rem 1.1rem',
              borderTop: '1px solid var(--border)',
              gap: '0.5rem',
              flexWrap: 'wrap',
            }}
          >
            <div className="muted" style={{ fontSize: '0.85rem' }}>
              Mostrando {data.items.length} de {data.total}
            </div>
            <div style={{ display: 'flex', gap: '0.35rem', alignItems: 'center' }}>
              <button
                className="btn btn-ghost btn-sm"
                onClick={() => setFilters({ page: Math.max(1, filters.page - 1) })}
                disabled={data.page <= 1 || isFetching}
              >
                ← Anterior
              </button>
              <span className="muted" style={{ minWidth: 80, textAlign: 'center', fontSize: '0.85rem' }}>
                {data.page} / {data.pages}
              </span>
              <button
                className="btn btn-ghost btn-sm"
                onClick={() => setFilters({ page: Math.min(data.pages, filters.page + 1) })}
                disabled={data.page >= data.pages || isFetching}
              >
                Próxima →
              </button>
              <select
                className="select"
                style={{ width: 110, marginLeft: '0.5rem' }}
                value={filters.page_size}
                onChange={(e) => setFilters({ page_size: Number(e.target.value), page: 1 })}
              >
                {[5, 10, 20, 50].map((n) => (
                  <option key={n} value={n}>
                    {n} / página
                  </option>
                ))}
              </select>
            </div>
          </footer>
        )}
      </div>

      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Cadastrar cliente"
        width={720}
      >
        <ClienteForm
          submitting={createMutation.isPending}
          onCancel={() => setCreateOpen(false)}
          onSubmit={async (payload) => {
            await createMutation.mutateAsync(payload);
            setCreateOpen(false);
          }}
        />
      </Modal>

      <Modal
        open={editingId !== null}
        onClose={() => setEditingId(null)}
        title="Editar cliente"
        width={720}
      >
        {editingQuery.isLoading ? (
          <div style={{ display: 'grid', placeItems: 'center', padding: '2rem' }}>
            <span className="spinner" />
          </div>
        ) : editingQuery.data ? (
          <ClienteForm
            initialValue={editingQuery.data}
            submitting={updateMutation.isPending}
            onCancel={() => setEditingId(null)}
            onSubmit={async (payload) => {
              if (editingId === null) return;
              await updateMutation.mutateAsync({ id: editingId, payload });
              setEditingId(null);
            }}
          />
        ) : (
          <EmptyState title="Não foi possível carregar o cliente" icon="⚠️" />
        )}
      </Modal>

      <ConfirmDialog
        open={deletingId !== null}
        title="Remover cliente?"
        description="O cliente será arquivado (soft delete) e deixará de aparecer nas listagens."
        confirmLabel="Remover"
        danger
        loading={deleteMutation.isPending}
        onClose={() => setDeletingId(null)}
        onConfirm={async () => {
          if (deletingId === null) return;
          await deleteMutation.mutateAsync(deletingId);
          setDeletingId(null);
        }}
      />
    </>
  );
}

function Th({ children, style }: { children: React.ReactNode; style?: React.CSSProperties }) {
  return (
    <th
      style={{
        padding: '0.7rem 0.85rem',
        fontWeight: 600,
        textTransform: 'uppercase',
        letterSpacing: '0.04em',
        ...style,
      }}
    >
      {children}
    </th>
  );
}

function Td({ children, style }: { children: React.ReactNode; style?: React.CSSProperties }) {
  return (
    <td style={{ padding: '0.7rem 0.85rem', fontSize: '0.9rem', ...style }}>{children}</td>
  );
}
