import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuthStore } from '@/store/authStore';
import { ThemeToggle } from './ThemeToggle';

const navItems = [
  { to: '/dashboard', label: 'Dashboard', icon: '📊' },
  { to: '/clientes', label: 'Clientes', icon: '👥' },
];

export function Layout() {
  const navigate = useNavigate();
  const { username, logout } = useAuthStore();

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <div className="app-shell">
      <aside
        style={{
          background: 'var(--bg-elevated)',
          borderRight: '1px solid var(--border)',
          padding: '1.25rem 1rem',
          display: 'flex',
          flexDirection: 'column',
          gap: '1rem',
        }}
      >
        <div>
          <div style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--primary)' }}>
            ⚡ Assisty
          </div>
          <div className="subtle" style={{ fontSize: '0.75rem' }}>
            Gestão de clientes
          </div>
        </div>

        <nav style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem', marginTop: '0.5rem' }}>
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              style={({ isActive }) => ({
                display: 'flex',
                alignItems: 'center',
                gap: '0.6rem',
                padding: '0.55rem 0.75rem',
                borderRadius: 8,
                color: isActive ? 'var(--primary-fg)' : 'var(--text)',
                background: isActive ? 'var(--primary)' : 'transparent',
                fontWeight: isActive ? 600 : 500,
                transition: 'background 0.15s ease',
              })}
            >
              <span>{item.icon}</span>
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>

        <div style={{ marginTop: 'auto', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          <div
            className="card"
            style={{ padding: '0.7rem 0.85rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}
          >
            <div
              style={{
                width: 32,
                height: 32,
                borderRadius: '50%',
                background: 'var(--primary)',
                color: 'var(--primary-fg)',
                display: 'grid',
                placeItems: 'center',
                fontWeight: 700,
              }}
            >
              {(username ?? '?').slice(0, 1).toUpperCase()}
            </div>
            <div style={{ fontSize: '0.85rem' }}>
              <div style={{ fontWeight: 600 }}>{username}</div>
              <div className="subtle" style={{ fontSize: '0.72rem' }}>
                operador
              </div>
            </div>
          </div>
          <ThemeToggle />
          <button type="button" onClick={handleLogout} className="btn btn-ghost btn-sm">
            Sair
          </button>
        </div>
      </aside>

      <main style={{ padding: '1.5rem 1.75rem 2.5rem', overflowX: 'auto' }}>
        <Outlet />
      </main>
    </div>
  );
}
