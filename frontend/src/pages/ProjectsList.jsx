import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { projectsApi } from '../api/projects';
import Navbar from '../components/layout/Navbar';

export default function ProjectsList() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    projectsApi
      .list()
      .then(setProjects)
      .catch(() => setError('Could not load your projects.'))
      .finally(() => setLoading(false));
  }, []);

  async function handleCreate(e) {
    e.preventDefault();
    setSubmitting(true);
    try {
      const project = await projectsApi.create({ name, description });
      setProjects((prev) => [...prev, project]);
      setName('');
      setDescription('');
      setShowForm(false);
    } catch {
      setError('Could not create the project. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen bg-paper">
      <Navbar />

      <main className="mx-auto max-w-4xl px-6 py-10">
        <div className="mb-6 flex items-center justify-between">
          <h1 className="font-display text-2xl text-ink">Your projects</h1>
          <button
            onClick={() => setShowForm((v) => !v)}
            className="rounded-md bg-accent px-4 py-2 text-sm font-medium text-paper hover:bg-accent-dark"
          >
            {showForm ? 'Cancel' : 'New project'}
          </button>
        </div>

        {error && (
          <div className="mb-4 rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">{error}</div>
        )}

        {showForm && (
          <form
            onSubmit={handleCreate}
            className="mb-6 space-y-3 rounded-xl border border-ink/10 bg-white p-5"
          >
            <div>
              <label className="mb-1 block text-sm font-medium text-ink">Name</label>
              <input
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-md border border-ink/15 px-3 py-2 text-sm focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent"
                placeholder="Website Redesign"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-ink">
                Description <span className="text-ink/40">(optional)</span>
              </label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={2}
                className="w-full rounded-md border border-ink/15 px-3 py-2 text-sm focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent"
                placeholder="Q3 marketing site overhaul"
              />
            </div>
            <button
              type="submit"
              disabled={submitting}
              className="rounded-md bg-accent px-4 py-2 text-sm font-medium text-paper hover:bg-accent-dark disabled:opacity-60"
            >
              {submitting ? 'Creating…' : 'Create project'}
            </button>
          </form>
        )}

        {loading ? (
          <p className="text-sm text-ink/60">Loading projects…</p>
        ) : projects.length === 0 ? (
          <div className="rounded-xl border border-dashed border-ink/20 bg-white p-10 text-center">
            <p className="text-sm text-ink/60">
              No projects yet. Create one to start building your first board.
            </p>
          </div>
        ) : (
          <ul className="grid gap-3 sm:grid-cols-2">
            {projects.map((project) => (
              <li key={project.id}>
                <Link
                  to={`/projects/${project.id}`}
                  className="block rounded-xl border border-ink/10 bg-white p-5 transition hover:border-accent/40 hover:shadow-sm"
                >
                  <h2 className="font-display text-lg text-ink">{project.name}</h2>
                  {project.description && (
                    <p className="mt-1 line-clamp-2 text-sm text-ink/60">{project.description}</p>
                  )}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </main>
    </div>
  );
}