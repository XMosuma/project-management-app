import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { boardsApi } from '../api/boards';
import { projectsApi } from '../api/projects';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/layout/Navbar';

export default function ProjectBoards() {
  const { projectId } = useParams();
  const { user } = useAuth();
  const [project, setProject] = useState(null);
  const [boards, setBoards] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [showInviteForm, setShowInviteForm] = useState(false);
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState('member');
  const [inviteError, setInviteError] = useState('');
  const [inviting, setInviting] = useState(false);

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

  async function handleInvite(e) {
    e.preventDefault();
    setInviteError('');
    setInviting(true);
    try {
      const updatedProject = await projectsApi.invite(projectId, {
        email: inviteEmail.trim(),
        role: inviteRole,
      });
      setProject(updatedProject);
      setInviteEmail('');
      setInviteRole('member');
      setShowInviteForm(false);
    } catch (err) {
      const status = err.response?.status;
      if (status === 409) {
        setInviteError('That person is already a member of this project.');
      } else if (status === 422) {
        setInviteError(
          err.response.data.errors?.email?.[0] || 'No user was found with that email.'
        );
      } else {
        setInviteError('Could not send the invite. Please try again.');
      }
    } finally {
      setInviting(false);
    }
  }

  async function handleRemoveMember(userId) {
    if (!confirm('Remove this member from the project?')) return;
    const previous = project;
    setProject((prev) => ({
      ...prev,
      members: prev.members.filter((m) => m.id !== userId),
    }));
    try {
      await projectsApi.removeMember(projectId, userId);
    } catch {
      setError('Could not remove that member.');
      setProject(previous);
    }
  }

  const isOwner = project?.members?.some((m) => m.id === user?.id && m.role === 'owner');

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

        {!loading && project && (
          <section className="mb-6 rounded-xl border border-ink/10 bg-white p-5">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-sm font-semibold text-ink">Team</h2>
              {isOwner && (
                <button
                  onClick={() => setShowInviteForm((v) => !v)}
                  className="text-sm font-medium text-accent hover:text-accent-dark"
                >
                  {showInviteForm ? 'Cancel' : '+ Invite member'}
                </button>
              )}
            </div>

            <ul className="space-y-2">
              {(project.members || []).map((member) => (
                <li
                  key={member.id}
                  className="flex items-center justify-between rounded-md px-2 py-1.5 hover:bg-ink/5"
                >
                  <div>
                    <span className="text-sm text-ink">{member.name}</span>
                    <span className="ml-2 rounded-full bg-ink/10 px-2 py-0.5 text-xs capitalize text-ink/60">
                      {member.role}
                    </span>
                  </div>
                  {isOwner && member.role !== 'owner' && (
                    <button
                      onClick={() => handleRemoveMember(member.id)}
                      className="text-xs text-ink/40 hover:text-red-600"
                    >
                      Remove
                    </button>
                  )}
                </li>
              ))}
            </ul>

            {showInviteForm && (
              <form onSubmit={handleInvite} className="mt-4 flex items-end gap-2 border-t border-ink/10 pt-4">
                <div className="flex-1">
                  <label className="mb-1 block text-xs font-medium text-ink/60">Email</label>
                  <input
                    type="email"
                    required
                    value={inviteEmail}
                    onChange={(e) => setInviteEmail(e.target.value)}
                    placeholder="teammate@example.com"
                    className="w-full rounded-md border border-ink/15 px-3 py-1.5 text-sm focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-ink/60">Role</label>
                  <select
                    value={inviteRole}
                    onChange={(e) => setInviteRole(e.target.value)}
                    className="rounded-md border border-ink/15 px-3 py-1.5 text-sm focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent"
                  >
                    <option value="member">Member</option>
                    <option value="viewer">Viewer</option>
                  </select>
                </div>
                <button
                  type="submit"
                  disabled={inviting}
                  className="rounded-md bg-accent px-4 py-1.5 text-sm font-medium text-paper hover:bg-accent-dark disabled:opacity-60"
                >
                  {inviting ? 'Inviting…' : 'Invite'}
                </button>
              </form>
            )}
            {inviteError && <p className="mt-2 text-xs text-red-600">{inviteError}</p>}
          </section>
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