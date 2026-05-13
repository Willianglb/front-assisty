import { FormEvent, useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { loginRequest } from '@/api/auth';
import { extractErrorMessage } from '@/lib/http';
import { useAuthStore } from '@/store/authStore';
import { ThemeToggle } from '@/components/ThemeToggle';

export function LoginPage() {
  const { isAuthenticated, login } = useAuthStore();
  const navigate = useNavigate();
  const location = useLocation();
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('admin123');
  const [loading, setLoading] = useState(false);

  if (isAuthenticated()) {
    const from = (location.state as { from?: Location })?.from?.pathname ?? '/dashboard';
    return <Navigate to={from} replace />;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    try {
      const response = await loginRequest({ username, password });
      login({
        token: response.access_token,
        username,
        expiresIn: response.expires_in,
      });
      toast.success('Bem-vindo!');
      navigate('/dashboard', { replace: true });
    } catch (error) {
      toast.error(extractErrorMessage(error, 'Não foi possível autenticar'));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'grid',
        placeItems: 'center',
        padding: '1.5rem',
        background:
          'radial-gradient(circle at top, rgba(37,99,235,0.12), transparent 50%), var(--bg)',
      }}
    >
      <div style={{ position: 'absolute', top: 16, right: 16 }}>
        <ThemeToggle />
      </div>

      <div className="card" style={{ width: '100%', maxWidth: 400, padding: '2rem' }}>
        <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
          <div style={{ fontSize: '2rem' }}>⚡</div>
          <h1 style={{ margin: '0.25rem 0', fontSize: '1.4rem' }}>Assisty</h1>
          <p className="muted" style={{ margin: 0, fontSize: '0.9rem' }}>
            Acesse para gerenciar clientes
          </p>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
          <div>
            <label htmlFor="username" className="label">
              Usuário
            </label>
            <input
              id="username"
              className="input"
              autoComplete="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
            />
          </div>
          <div>
            <label htmlFor="password" className="label">
              Senha
            </label>
            <input
              id="password"
              type="password"
              className="input"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          <button type="submit" className="btn" disabled={loading} style={{ marginTop: '0.5rem' }}>
            {loading ? <span className="spinner" /> : null}
            {loading ? 'Entrando...' : 'Entrar'}
          </button>
        </form>

        <div
          className="muted"
          style={{
            marginTop: '1.25rem',
            fontSize: '0.78rem',
            textAlign: 'center',
          }}
        >
          Credenciais padrão: <strong>admin / admin123</strong>
        </div>
      </div>
    </div>
  );
}
