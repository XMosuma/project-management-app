import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();

  return (
    <header className="flex items-center justify-between border-b border-ink/10 bg-white px-6 py-4">
      <Link to="/" className="flex items-center gap-2">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-accent text-paper font-display text-sm">
          B
        </div>
        <span className="font-display text-lg text-ink">Boards</span>
      </Link>
      <div className="flex items-center gap-4">
        <span className="text-sm text-ink/70">{user?.name}</span>
        <button
          onClick={logout}
          className="rounded-md border border-ink/15 px-3 py-1.5 text-sm font-medium text-ink hover:bg-ink/5"
        >
          Sign out
        </button>
      </div>
    </header>
  );
}