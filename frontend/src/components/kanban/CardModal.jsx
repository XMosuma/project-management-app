import { useEffect, useState } from 'react';
import { cardsApi } from '../../api/cards';
import { commentsApi } from '../../api/comments';

export default function CardModal({ cardId, projectMembers, onClose, onUpdated, onDeleted }) {
  const [card, setCard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [dueDate, setDueDate] = useState('');

  const [commentBody, setCommentBody] = useState('');
  const [postingComment, setPostingComment] = useState(false);

  useEffect(() => {
    cardsApi
      .get(cardId)
      .then((data) => {
        setCard(data);
        setTitle(data.title);
        setDescription(data.description || '');
        setDueDate(data.due_date ? data.due_date.slice(0, 10) : '');
      })
      .catch(() => setError('Could not load this card.'))
      .finally(() => setLoading(false));
  }, [cardId]);

  async function saveField(fields) {
    try {
      const updated = await cardsApi.update(cardId, fields);
      setCard(updated);
      onUpdated(updated);
    } catch {
      setError('Could not save your change.');
    }
  }

  function handleTitleBlur() {
    if (title.trim() && title !== card.title) {
      saveField({ title: title.trim() });
    }
  }

  function handleDescriptionBlur() {
    if (description !== (card.description || '')) {
      saveField({ description });
    }
  }

  function handleDueDateChange(e) {
    const value = e.target.value;
    setDueDate(value);
    saveField({ due_date: value || null });
  }

  async function toggleAssignee(userId) {
    const isAssigned = card.assignees?.some((a) => a.id === userId);
    try {
      const updated = isAssigned
        ? await cardsApi.unassign(cardId, [userId])
        : await cardsApi.assign(cardId, [userId]);
      setCard(updated);
      onUpdated(updated);
    } catch {
      setError('Could not update assignees.');
    }
  }

  async function handleAddComment(e) {
    e.preventDefault();
    if (!commentBody.trim()) return;
    setPostingComment(true);
    try {
      const comment = await commentsApi.create(cardId, commentBody.trim());
      setCard((prev) => ({ ...prev, comments: [comment, ...(prev.comments || [])] }));
      setCommentBody('');
    } catch {
      setError('Could not post your comment.');
    } finally {
      setPostingComment(false);
    }
  }

  async function handleDeleteComment(commentId) {
    setCard((prev) => ({
      ...prev,
      comments: prev.comments.filter((c) => c.id !== commentId),
    }));
    try {
      await commentsApi.remove(commentId);
    } catch {
      setError('Could not delete the comment.');
    }
  }

  async function handleDeleteCard() {
    if (!confirm('Delete this card? This cannot be undone.')) return;
    try {
      await cardsApi.remove(cardId);
      onDeleted(cardId);
      onClose();
    } catch {
      setError('Could not delete this card.');
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-ink/40 px-4 py-10"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg rounded-xl bg-white p-6 shadow-lg"
      >
        {loading ? (
          <p className="text-sm text-ink/60">Loading card…</p>
        ) : !card ? (
          <p className="text-sm text-red-600">{error || 'Card not found.'}</p>
        ) : (
          <>
            <div className="mb-4 flex items-start justify-between gap-3">
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                onBlur={handleTitleBlur}
                className="w-full font-display text-lg text-ink focus:outline-none focus:ring-1 focus:ring-accent rounded-md px-1 -mx-1"
              />
              <button onClick={onClose} className="shrink-0 text-ink/40 hover:text-ink">
                ✕
              </button>
            </div>

            {error && (
              <div className="mb-3 rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">{error}</div>
            )}

            <div className="mb-4">
              <label className="mb-1 block text-xs font-medium uppercase tracking-wide text-ink/50">
                Due date
              </label>
              <input
                type="date"
                value={dueDate}
                onChange={handleDueDateChange}
                className="rounded-md border border-ink/15 px-3 py-1.5 text-sm focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent"
              />
            </div>

            <div className="mb-4">
              <label className="mb-1 block text-xs font-medium uppercase tracking-wide text-ink/50">
                Description
              </label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                onBlur={handleDescriptionBlur}
                rows={3}
                placeholder="Add a more detailed description…"
                className="w-full rounded-md border border-ink/15 px-3 py-2 text-sm focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent"
              />
            </div>

            <div className="mb-4">
              <label className="mb-1 block text-xs font-medium uppercase tracking-wide text-ink/50">
                Assignees
              </label>
              <div className="flex flex-wrap gap-2">
                {projectMembers.map((member) => {
                  const isAssigned = card.assignees?.some((a) => a.id === member.id);
                  return (
                    <button
                      key={member.id}
                      onClick={() => toggleAssignee(member.id)}
                      className={`rounded-full border px-3 py-1 text-xs font-medium transition ${
                        isAssigned
                          ? 'border-accent bg-accent/10 text-accent-dark'
                          : 'border-ink/15 text-ink/60 hover:bg-ink/5'
                      }`}
                    >
                      {member.name}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mb-4 border-t border-ink/10 pt-4">
              <label className="mb-2 block text-xs font-medium uppercase tracking-wide text-ink/50">
                Comments
              </label>

              <form onSubmit={handleAddComment} className="mb-3 flex gap-2">
                <input
                  value={commentBody}
                  onChange={(e) => setCommentBody(e.target.value)}
                  placeholder="Write a comment…"
                  className="flex-1 rounded-md border border-ink/15 px-3 py-1.5 text-sm focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent"
                />
                <button
                  type="submit"
                  disabled={postingComment}
                  className="rounded-md bg-accent px-3 py-1.5 text-xs font-medium text-paper hover:bg-accent-dark disabled:opacity-60"
                >
                  Post
                </button>
              </form>

              <div className="space-y-3">
                {(card.comments || []).map((comment) => (
                  <div key={comment.id} className="group flex items-start justify-between gap-2">
                    <div>
                      <p className="text-sm text-ink">{comment.body}</p>
                      <p className="mt-0.5 text-xs text-ink/40">
                        {comment.user.name} · {new Date(comment.created_at).toLocaleString()}
                      </p>
                    </div>
                    <button
                      onClick={() => handleDeleteComment(comment.id)}
                      className="shrink-0 text-ink/20 opacity-0 transition group-hover:opacity-100 hover:text-red-600"
                      aria-label="Delete comment"
                    >
                      ×
                    </button>
                  </div>
                ))}
                {(card.comments || []).length === 0 && (
                  <p className="text-xs text-ink/40">No comments yet.</p>
                )}
              </div>
            </div>

            <div className="border-t border-ink/10 pt-4">
              <button
                onClick={handleDeleteCard}
                className="text-xs font-medium text-red-600 hover:underline"
              >
                Delete this card
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}