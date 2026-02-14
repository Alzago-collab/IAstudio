import { NavLink } from 'react-router-dom';

const navigation = [
  { name: 'Dashboard', path: '/', icon: '📊' },
  { name: 'Agents', path: '/agents', icon: '🤖' },
  { name: 'Équipes', path: '/teams', icon: '👥' },
  { name: 'Modèles', path: '/models', icon: '🧠' },
  { name: 'Analytics', path: '/analytics', icon: '📈' },
  { name: 'Système', path: '/system-info', icon: '⚙️' },
  { name: 'Tutoriel', path: '/tutorial', icon: '🎓' },
  { name: 'Paramètres', path: '/settings', icon: '⚙️' },
];

export default function Sidebar() {
  return (
    <aside className="w-64 bg-surface border-r border-border flex flex-col">
      {/* Logo */}
      <div className="h-16 flex items-center px-6 border-b border-border">
        <h1 className="text-2xl font-bold text-primary">IAstudio</h1>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-4 py-6 space-y-2">
        {navigation.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            end={item.path === '/'}
            className={({ isActive }) =>
              `flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 ${
                isActive
                  ? 'bg-primary text-bg-dark font-semibold'
                  : 'text-text-secondary hover:bg-surface-light hover:text-text-primary'
              }`
            }
          >
            <span className="text-xl">{item.icon}</span>
            <span>{item.name}</span>
          </NavLink>
        ))}
      </nav>

      {/* Footer */}
      <div className="p-4 border-t border-border text-xs text-text-disabled">
        <p>v0.1.0 - Phase 1</p>
        <p className="mt-1">Made with ❤️ by Marc</p>
      </div>
    </aside>
  );
}
