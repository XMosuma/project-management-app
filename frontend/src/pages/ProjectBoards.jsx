import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { boardsApi } from '../api/boards';
import { projectsApi } from '../api/projects';
import Navbar from '../components/layout/Navbar';

export default function ProjectBoards() {
  const { projectId } = useParams();
  const [project, setProject] = useState(null);
  const [boards, setBoards] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    Promise.all([projectsApi.get(projectId), boardsApi.listForProject(projectId)])
      .then(([proj, boardList]) => {
        setProject(proj);
        setBoards(boardList);
      })
      .catch(() => setError('Could not load this project.'))
      .finally(() => setLoading(false));
  }, [projectId]);

  async function handleCreate(e) {
    e.preventDefault();
    setSubmitting(true);
    try {
      const board = await boardsApi.create(projectId, { name });
      setBoards((prev) => [...prev, board]);
      setName('');
      setShowForm(false);
    } catch {
      setError('Could not create the board. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen bg-paper">
      <Navbar />

      <main className="mx-auto max-w-4xl px-6 py-10">
        <Link to="/" className="mb-2 inline-block text-sm text-ink/50 hover:text-ink">
          ← All projects
        </Link>

        <div className="mb-6 flex items-center justify-between">
          <h1 className="font-display text-2xl text-ink">
            {loading ? 'Loading…' : project?.name}
          </h1>
          <button
            onClick={() => setShowForm((v) => !v)}
            className="rounded-md bg-accent px-4 py-2 text-sm font-medium text-paper hover:bg-accent-dark"
          >
            {showForm ? 'Cancel' : 'New board'}
          </button>
        </div>

        {error && (
          <div className="mb-4 rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">{error}</div>
        )}

        {showForm && (
          <form
            onSubmit={handleCreate}
            className="mb-6 flex items-end gap-3 rounded-xl border border-ink/10 bg-white p-5"
          >
            <div className="flex-1">
              <label className="mb-1 block text-sm font-medium text-ink">Board name</label>
              <input
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-md border border-ink/15 px-3 py-2 text-sm focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent"
                placeholder="Sprint 1"
              />
            </div>
            <button
              type="submit"
              disabled={submitting}
              className="rounded-md bg-accent px-4 py-2 text-sm font-medium text-paper hover:bg-accent-dark disabled:opacity-60"
            >
              {submitting ? 'Creating…' : 'Create'}
            </button>
          </form>
        )}

        {!loading && boards.length === 0 ? (
          <div className="rounded-xl border border-dashed border-ink/20 bg-white p-10 text-center">
            <p className="text-sm text-ink/60">No boards yet. Create one to start adding lists and cards.</p>
          </div>
        ) : (
          <ul className="grid gap-3 sm:grid-cols-2">
            {boards.map((board) => (
              <li key={board.id}>
                <Link
                  to={`/boards/${board.id}`}
                  className="block rounded-xl border border-ink/10 bg-white p-5 transition hover:border-accent/40 hover:shadow-sm"
                >
                  <h2 className="font-display text-lg text-ink">{board.name}</h2>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </main>
    </div>
  );
}