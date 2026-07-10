import { useState } from 'react';
import { useDroppable } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy, useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import CardItem from './CardItem';

export default function ListColumn({ list, onDeleteList, onDeleteCard, onCreateCard, onOpenCard }) {
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const {
    attributes,
    listeners,
    setNodeRef: setSortableRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: `list:${list.id}`,
    data: { type: 'list', listId: list.id },
  });

  const { setNodeRef: setDroppableRef } = useDroppable({
    id: `listbody:${list.id}`,
    data: { type: 'listbody', listId: list.id },
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  const cardIds = list.cards.map((c) => `card:${c.id}`);

  async function handleCreateCard(e) {
    e.preventDefault();
    if (!title.trim()) return;
    setSubmitting(true);
    try {
      await onCreateCard(list.id, title.trim());
      setTitle('');
      setShowForm(false);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      ref={setSortableRef}
      style={style}
      className="flex w-72 shrink-0 flex-col rounded-xl bg-ink/5"
    >
      <div
        {...attributes}
        {...listeners}
        className="flex cursor-grab items-center justify-between px-3 py-2.5 active:cursor-grabbing"
      >
        <h3 className="text-sm font-semibold text-ink">{list.name}</h3>
        <button
          onClick={() => onDeleteList(list.id)}
          className="text-ink/30 hover:text-red-600"
          aria-label="Delete list"
        >
          ×
        </button>
      </div>

      <div ref={setDroppableRef} className="flex-1 space-y-2 px-2 pb-2">
        <SortableContext items={cardIds} strategy={verticalListSortingStrategy}>
          {list.cards.map((card) => (
            <CardItem
              key={card.id}
              card={card}
              listName={list.name}
              onDelete={onDeleteCard}
              onOpen={onOpenCard}
            />
          ))}
        </SortableContext>

        {list.cards.length === 0 && (
          <div className="rounded-lg border border-dashed border-ink/15 p-4 text-center text-xs text-ink/40">
            No cards yet
          </div>
        )}
      </div>

      <div className="px-2 pb-2">
        {showForm ? (
          <form onSubmit={handleCreateCard} className="space-y-2">
            <input
              autoFocus
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Card title"
              className="w-full rounded-md border border-ink/15 bg-white px-2.5 py-1.5 text-sm focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent"
            />
            <div className="flex gap-2">
              <button
                type="submit"
                disabled={submitting}
                className="rounded-md bg-accent px-3 py-1.5 text-xs font-medium text-paper hover:bg-accent-dark disabled:opacity-60"
              >
                Add
              </button>
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="rounded-md px-3 py-1.5 text-xs font-medium text-ink/60 hover:bg-ink/10"
              >
                Cancel
              </button>
            </div>
          </form>
        ) : (
          <button
            onClick={() => setShowForm(true)}
            className="w-full rounded-md px-2.5 py-1.5 text-left text-sm text-ink/50 hover:bg-ink/10 hover:text-ink"
          >
            + Add a card
          </button>
        )}
      </div>
    </div>
  );
}