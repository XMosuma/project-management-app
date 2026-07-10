import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  DndContext,
  closestCorners,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import { SortableContext, horizontalListSortingStrategy, arrayMove } from '@dnd-kit/sortable';
import { boardsApi } from '../api/boards';
import { listsApi } from '../api/lists';
import { cardsApi } from '../api/cards';
import { projectsApi } from '../api/projects';
import Navbar from '../components/layout/Navbar';
import ListColumn from '../components/kanban/ListColumn';
import CardModal from '../components/kanban/CardModal';

export default function BoardView() {
  const { boardId } = useParams();
  const [board, setBoard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [showListForm, setShowListForm] = useState(false);
  const [listName, setListName] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [projectMembers, setProjectMembers] = useState([]);
  const [selectedCardId, setSelectedCardId] = useState(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } })
  );

  useEffect(() => {
    loadBoard();
  }, [boardId]);

  function loadBoard() {
    setLoading(true);
    boardsApi
      .get(boardId)
      .then((data) => {
        setBoard(normalize(data));
        return projectsApi.get(data.project_id);
      })
      .then((project) => setProjectMembers(project.members || []))
      .catch(() => setError('Could not load this board.'))
      .finally(() => setLoading(false));
  }

  // Ensure lists/cards are always sorted by position, and cards always an array.
  function normalize(data) {
    return {
      ...data,
      lists: [...(data.lists || [])]
        .sort((a, b) => a.position - b.position)
        .map((list) => ({
          ...list,
          cards: [...(list.cards || [])].sort((a, b) => a.position - b.position),
        })),
    };
  }

  async function handleCreateList(e) {
    e.preventDefault();
    if (!listName.trim()) return;
    setSubmitting(true);
    try {
      const list = await listsApi.create(boardId, { name: listName.trim() });
      setBoard((prev) => ({ ...prev, lists: [...prev.lists, { ...list, cards: [] }] }));
      setListName('');
      setShowListForm(false);
    } catch {
      setError('Could not create the list.');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleCreateCard(listId, title) {
    const card = await cardsApi.create(listId, { title });
    setBoard((prev) => ({
      ...prev,
      lists: prev.lists.map((l) =>
        l.id === listId ? { ...l, cards: [...l.cards, card] } : l
      ),
    }));
  }

  async function handleDeleteCard(cardId) {
    setBoard((prev) => ({
      ...prev,
      lists: prev.lists.map((l) => ({
        ...l,
        cards: l.cards.filter((c) => c.id !== cardId),
      })),
    }));
    try {
      await cardsApi.remove(cardId);
    } catch {
      setError('Could not delete the card. Refreshing board.');
      loadBoard();
    }
  }

  async function handleDeleteList(listId) {
    const previous = board;
    setBoard((prev) => ({ ...prev, lists: prev.lists.filter((l) => l.id !== listId) }));
    try {
      await listsApi.remove(listId);
    } catch {
      setError('Could not delete the list.');
      setBoard(previous);
    }
  }

  function findListByCardId(cardId) {
    return board.lists.find((l) => l.cards.some((c) => c.id === cardId));
  }

  // Called by CardModal after a successful title/description/due_date/assignee change,
  // so the summary shown on the board (title, due date, assignee chips) stays in sync.
  function handleCardUpdated(updatedCard) {
    setBoard((prev) => ({
      ...prev,
      lists: prev.lists.map((l) => ({
        ...l,
        cards: l.cards.map((c) => (c.id === updatedCard.id ? { ...c, ...updatedCard } : c)),
      })),
    }));
  }

  function handleCardDeletedFromModal(cardId) {
    setBoard((prev) => ({
      ...prev,
      lists: prev.lists.map((l) => ({
        ...l,
        cards: l.cards.filter((c) => c.id !== cardId),
      })),
    }));
  }

  function handleDragEnd(event) {
    const { active, over } = event;
    if (!over) return;

    const activeType = active.data.current?.type;

    if (activeType === 'list') {
      handleListDragEnd(active, over);
    } else if (activeType === 'card') {
      handleCardDragEnd(active, over);
    }
  }

  function handleListDragEnd(active, over) {
    const activeListId = active.data.current.listId;
    const overListId = over.data.current?.listId ?? null;
    if (overListId === null || overListId === activeListId) return;

    const oldIndex = board.lists.findIndex((l) => l.id === activeListId);
    const newIndex = board.lists.findIndex((l) => l.id === overListId);
    if (oldIndex === -1 || newIndex === -1) return;

    const reordered = arrayMove(board.lists, oldIndex, newIndex);
    setBoard((prev) => ({ ...prev, lists: reordered }));

    listsApi.reorder(activeListId, newIndex).catch(() => {
      setError('Could not save the new list order. Refreshing board.');
      loadBoard();
    });
  }

  function handleCardDragEnd(active, over) {
    const cardId = active.data.current.cardId;
    const sourceList = findListByCardId(cardId);
    if (!sourceList) return;

    const overType = over.data.current?.type;
    const destListId = overType === 'card' ? over.data.current.listId : over.data.current?.listId;
    if (!destListId) return;

    const destList = board.lists.find((l) => l.id === destListId);
    if (!destList) return;

    let destIndex;
    if (overType === 'card') {
      destIndex = destList.cards.findIndex((c) => c.id === over.data.current.cardId);
      if (destIndex === -1) destIndex = destList.cards.length;
    } else {
      // Dropped on the empty area of a list body -> append to the end.
      destIndex = destList.cards.length;
    }

    // Optimistically update local state.
    setBoard((prev) => {
      const lists = prev.lists.map((l) => ({ ...l, cards: [...l.cards] }));
      const fromList = lists.find((l) => l.id === sourceList.id);
      const toList = lists.find((l) => l.id === destListId);

      const cardIndexInSource = fromList.cards.findIndex((c) => c.id === cardId);
      const [movedCard] = fromList.cards.splice(cardIndexInSource, 1);

      let insertAt = destIndex;
      if (fromList.id === toList.id && cardIndexInSource < destIndex) {
        insertAt -= 1;
      }
      toList.cards.splice(insertAt, 0, { ...movedCard, list_id: destListId });

      return { ...prev, lists };
    });

    cardsApi.move(cardId, { listId: destListId, position: destIndex }).catch(() => {
      setError('Could not save the card move. Refreshing board.');
      loadBoard();
    });
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-paper">
        <Navbar />
        <p className="px-6 py-10 text-sm text-ink/60">Loading board…</p>
      </div>
    );
  }

  if (!board) {
    return (
      <div className="min-h-screen bg-paper">
        <Navbar />
        <p className="px-6 py-10 text-sm text-red-600">{error || 'Board not found.'}</p>
      </div>
    );
  }

  const listIds = board.lists.map((l) => `list:${l.id}`);

  return (
    <div className="min-h-screen bg-paper">
      <Navbar />

      <div className="px-6 py-4">
        <Link
          to={`/projects/${board.project_id}`}
          className="mb-2 inline-block text-sm text-ink/50 hover:text-ink"
        >
          ← Back to boards
        </Link>
        <div className="flex items-center justify-between">
          <h1 className="font-display text-2xl text-ink">{board.name}</h1>
          <button
            onClick={() => setShowListForm((v) => !v)}
            className="rounded-md bg-accent px-4 py-2 text-sm font-medium text-paper hover:bg-accent-dark"
          >
            {showListForm ? 'Cancel' : 'New list'}
          </button>
        </div>

        {error && (
          <div className="mt-3 rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">{error}</div>
        )}

        {showListForm && (
          <form onSubmit={handleCreateList} className="mt-3 flex items-end gap-3">
            <input
              autoFocus
              required
              value={listName}
              onChange={(e) => setListName(e.target.value)}
              placeholder="List name (e.g. In Review)"
              className="w-64 rounded-md border border-ink/15 bg-white px-3 py-2 text-sm focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent"
            />
            <button
              type="submit"
              disabled={submitting}
              className="rounded-md bg-accent px-4 py-2 text-sm font-medium text-paper hover:bg-accent-dark disabled:opacity-60"
            >
              Add
            </button>
          </form>
        )}
      </div>

      <DndContext sensors={sensors} collisionDetection={closestCorners} onDragEnd={handleDragEnd}>
        <div className="flex gap-4 overflow-x-auto px-6 pb-10">
          <SortableContext items={listIds} strategy={horizontalListSortingStrategy}>
            {board.lists.map((list) => (
              <ListColumn
                key={list.id}
                list={list}
                onDeleteList={handleDeleteList}
                onDeleteCard={handleDeleteCard}
                onCreateCard={handleCreateCard}
                onOpenCard={setSelectedCardId}
              />
            ))}
          </SortableContext>

          {board.lists.length === 0 && (
            <p className="text-sm text-ink/50">No lists yet — create one to get started.</p>
          )}
        </div>
      </DndContext>

      {selectedCardId && (
        <CardModal
          cardId={selectedCardId}
          projectMembers={projectMembers}
          onClose={() => setSelectedCardId(null)}
          onUpdated={handleCardUpdated}
          onDeleted={handleCardDeletedFromModal}
        />
      )}
    </div>
  );
}