import { useThemeStore } from '@/store/themeStore';

export function ThemeToggle() {
  const theme = useThemeStore((state) => state.theme);
  const toggle = useThemeStore((state) => state.toggle);

  return (
    <button
      type="button"
      onClick={toggle}
      className="btn btn-ghost btn-sm"
      title={`Mudar para tema ${theme === 'dark' ? 'claro' : 'escuro'}`}
      aria-label="Alternar tema"
    >
      {theme === 'dark' ? '☀️' : '🌙'}
      <span style={{ marginLeft: 4 }}>{theme === 'dark' ? 'Claro' : 'Escuro'}</span>
    </button>
  );
}
