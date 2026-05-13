import { useMemo } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { EmptyState } from '@/components/EmptyState';
import { PageHeader } from '@/components/PageHeader';
import { StatCard } from '@/components/StatCard';
import { useDashboardQuery } from '@/hooks/useDashboard';
import { formatCurrency, formatDate } from '@/lib/format';
import { useThemeStore } from '@/store/themeStore';

const PALETTE = ['#2563eb', '#16a34a', '#d97706', '#7c3aed', '#0891b2', '#dc2626'];

export function DashboardPage() {
  const theme = useThemeStore((state) => state.theme);
  const { data, isLoading, isError, refetch, isFetching } = useDashboardQuery();

  const importChartData = useMemo(() => {
    if (!data) return [];
    const byImport = new Map<string, Record<string, number | string>>();
    for (const item of data.importacoes) {
      const key = item.dt_import ?? '—';
      const row = byImport.get(key) ?? { dt_import: key };
      row[item.microrreg ?? 'N/D'] = ((row[item.microrreg ?? 'N/D'] as number) ?? 0) + item.total_clientes;
      byImport.set(key, row);
    }
    return Array.from(byImport.values()).sort((a, b) =>
      String(a.dt_import).localeCompare(String(b.dt_import))
    );
  }, [data]);

  const microRegioesSet = useMemo(() => {
    if (!data) return [] as string[];
    return Array.from(new Set(data.importacoes.map((i) => i.microrreg ?? 'N/D')));
  }, [data]);

  const vendasPorVendedor = useMemo(() => {
    if (!data) return [];
    const map = new Map<string, number>();
    for (const venda of data.vendas) {
      const key = venda.usr_vendedor ?? 'N/D';
      map.set(key, (map.get(key) ?? 0) + Number(venda.valor_total ?? 0));
    }
    return Array.from(map.entries())
      .map(([usr_vendedor, valor]) => ({ usr_vendedor, valor }))
      .sort((a, b) => b.valor - a.valor);
  }, [data]);

  const vendasPorMicrorregiao = useMemo(() => {
    if (!data) return [];
    const map = new Map<string, number>();
    for (const venda of data.vendas) {
      const key = venda.microrreg ?? 'N/D';
      map.set(key, (map.get(key) ?? 0) + Number(venda.valor_total ?? 0));
    }
    return Array.from(map.entries()).map(([microrreg, valor]) => ({ microrreg, valor }));
  }, [data]);

  const axisColor = theme === 'dark' ? '#94a3b8' : '#64748b';
  const gridColor = theme === 'dark' ? '#1f2c47' : '#e2e8f0';

  if (isLoading) {
    return (
      <>
        <PageHeader title="Dashboard" subtitle="Visão consolidada dos dados de clientes" />
        <div className="card" style={{ display: 'grid', placeItems: 'center', padding: '4rem 0' }}>
          <span className="spinner" />
        </div>
      </>
    );
  }

  if (isError || !data) {
    return (
      <>
        <PageHeader title="Dashboard" subtitle="Visão consolidada dos dados de clientes" />
        <div className="card">
          <EmptyState
            icon="⚠️"
            title="Não foi possível carregar o dashboard"
            description="Verifique se o backend está rodando e tente novamente."
          />
          <div style={{ display: 'flex', justifyContent: 'center' }}>
            <button className="btn" onClick={() => refetch()}>
              Tentar novamente
            </button>
          </div>
        </div>
      </>
    );
  }

  const { resumo } = data;

  return (
    <>
      <PageHeader
        title="Dashboard"
        subtitle="Indicadores alimentados pelas procedures do banco"
        actions={
          <button
            className="btn btn-ghost btn-sm"
            onClick={() => refetch()}
            disabled={isFetching}
            title="Atualizar"
          >
            {isFetching ? <span className="spinner" /> : '⟳'} Atualizar
          </button>
        }
      />

      <section
        style={{
          display: 'grid',
          gap: '1rem',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          marginBottom: '1.5rem',
        }}
      >
        <StatCard
          icon="👥"
          accent="primary"
          label="Clientes importados"
          value={resumo.total_clientes.toLocaleString('pt-BR')}
          hint="Soma da Procedure 1"
        />
        <StatCard
          icon="🗺️"
          accent="info"
          label="Microrregiões"
          value={resumo.total_microrregioes}
          hint="Distintas nas importações"
        />
        <StatCard
          icon="🧑‍💼"
          accent="warning"
          label="Vendedores ativos"
          value={resumo.total_vendedores}
          hint="Distintos com vendas"
        />
        <StatCard
          icon="💰"
          accent="success"
          label="Total vendido"
          value={formatCurrency(resumo.valor_total_vendido)}
          hint="Soma da Procedure 2"
        />
      </section>

      <section style={{ display: 'grid', gap: '1rem', gridTemplateColumns: '1fr 1fr' }}>
        <div className="card" style={{ minHeight: 340, gridColumn: 'span 2' }}>
          <header style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
            <h3 style={{ margin: 0, fontSize: '1rem' }}>Clientes importados por data e microrregião</h3>
            <span className="badge">sp_clientes_por_importacao</span>
          </header>
          {importChartData.length === 0 ? (
            <EmptyState icon="📈" title="Sem importações para exibir" />
          ) : (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={importChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
                <XAxis
                  dataKey="dt_import"
                  tickFormatter={(value) => formatDate(String(value))}
                  stroke={axisColor}
                  fontSize={12}
                />
                <YAxis allowDecimals={false} stroke={axisColor} fontSize={12} />
                <Tooltip
                  labelFormatter={(value) => formatDate(String(value))}
                  contentStyle={{
                    background: 'var(--bg-elevated)',
                    border: '1px solid var(--border)',
                    borderRadius: 8,
                  }}
                />
                <Legend />
                {microRegioesSet.map((micro, idx) => (
                  <Bar key={micro} dataKey={micro} stackId="a" fill={PALETTE[idx % PALETTE.length]} />
                ))}
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        <div className="card" style={{ minHeight: 340 }}>
          <header style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
            <h3 style={{ margin: 0, fontSize: '1rem' }}>Vendas por vendedor</h3>
            <span className="badge">sp_vendas_por_vendedor</span>
          </header>
          {vendasPorVendedor.length === 0 ? (
            <EmptyState icon="💸" title="Sem vendas registradas" />
          ) : (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={vendasPorVendedor} layout="vertical" margin={{ left: 24 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
                <XAxis type="number" stroke={axisColor} fontSize={12} tickFormatter={(v) => `R$ ${v}`} />
                <YAxis type="category" dataKey="usr_vendedor" stroke={axisColor} fontSize={12} width={120} />
                <Tooltip
                  formatter={(value: number) => formatCurrency(value)}
                  contentStyle={{
                    background: 'var(--bg-elevated)',
                    border: '1px solid var(--border)',
                    borderRadius: 8,
                  }}
                />
                <Bar dataKey="valor" fill="#2563eb" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        <div className="card" style={{ minHeight: 340 }}>
          <header style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
            <h3 style={{ margin: 0, fontSize: '1rem' }}>Vendas por microrregião</h3>
            <span className="badge">agregação</span>
          </header>
          {vendasPorMicrorregiao.length === 0 ? (
            <EmptyState icon="🥧" title="Sem dados para exibir" />
          ) : (
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={vendasPorMicrorregiao}
                  dataKey="valor"
                  nameKey="microrreg"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={2}
                >
                  {vendasPorMicrorregiao.map((_, idx) => (
                    <Cell key={idx} fill={PALETTE[idx % PALETTE.length]} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value: number) => formatCurrency(value)}
                  contentStyle={{
                    background: 'var(--bg-elevated)',
                    border: '1px solid var(--border)',
                    borderRadius: 8,
                  }}
                />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>
      </section>

      <section style={{ marginTop: '1.5rem' }}>
        <div className="card">
          <h3 style={{ marginTop: 0, fontSize: '1rem' }}>Detalhamento — vendas por vendedor × microrregião</h3>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ textAlign: 'left', color: 'var(--text-muted)', fontSize: '0.78rem' }}>
                  <th style={{ padding: '0.55rem 0.6rem', borderBottom: '1px solid var(--border)' }}>Vendedor</th>
                  <th style={{ padding: '0.55rem 0.6rem', borderBottom: '1px solid var(--border)' }}>Microrregião</th>
                  <th style={{ padding: '0.55rem 0.6rem', borderBottom: '1px solid var(--border)', textAlign: 'right' }}>
                    Valor total
                  </th>
                </tr>
              </thead>
              <tbody>
                {data.vendas.map((venda, idx) => (
                  <tr key={`${venda.usr_vendedor}-${venda.microrreg}-${idx}`}>
                    <td style={{ padding: '0.55rem 0.6rem', borderBottom: '1px solid var(--border)' }}>
                      {venda.usr_vendedor ?? '—'}
                    </td>
                    <td style={{ padding: '0.55rem 0.6rem', borderBottom: '1px solid var(--border)' }}>
                      <span className="badge">{venda.microrreg ?? '—'}</span>
                    </td>
                    <td
                      style={{
                        padding: '0.55rem 0.6rem',
                        borderBottom: '1px solid var(--border)',
                        textAlign: 'right',
                        fontVariantNumeric: 'tabular-nums',
                      }}
                    >
                      {formatCurrency(venda.valor_total)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </>
  );
}
