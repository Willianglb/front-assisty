interface StatCardProps {
  label: string;
  value: string | number;
  hint?: string;
  icon?: string;
  accent?: 'primary' | 'success' | 'warning' | 'info';
}

const accentMap: Record<NonNullable<StatCardProps['accent']>, string> = {
  primary: 'var(--primary)',
  success: 'var(--success)',
  warning: 'var(--warning)',
  info: 'var(--info)',
};

export function StatCard({ label, value, hint, icon = '✨', accent = 'primary' }: StatCardProps) {
  return (
    <div className="card" style={{ display: 'flex', gap: '0.9rem', alignItems: 'center' }}>
      <div
        aria-hidden
        style={{
          width: 44,
          height: 44,
          borderRadius: 10,
          background: `${accentMap[accent]}22`,
          color: accentMap[accent],
          display: 'grid',
          placeItems: 'center',
          fontSize: '1.25rem',
          flexShrink: 0,
        }}
      >
        {icon}
      </div>
      <div style={{ minWidth: 0 }}>
        <div className="muted" style={{ fontSize: '0.78rem', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
          {label}
        </div>
        <div style={{ fontSize: '1.4rem', fontWeight: 700, lineHeight: 1.1 }}>{value}</div>
        {hint && (
          <div className="subtle" style={{ fontSize: '0.78rem', marginTop: 2 }}>
            {hint}
          </div>
        )}
      </div>
    </div>
  );
}
