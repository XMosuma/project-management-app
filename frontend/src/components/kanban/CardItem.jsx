import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

// Maps a list's name to a status color. Matched loosely by keyword so it still
// works with slightly different naming ("Not Started", "In Review", "Complete", etc.).
function getStatusColor(listName) {
  const name = (listName || '').toLowerCase();

  if (name.includes('done') || name.includes('complete')) {
    return 'green';
  }
  if (name.includes('progress') || name.includes('review') || name.includes('doing')) {
    return 'blue';
  }
  return 'gray'; // default: "To Do", "Backlog", "Not Started", etc.
}

const COLOR_CLASSES = {
  gray: 'border-l-4 border-l-ink/25',
  blue: 'border-l-4 border-l-blue-500',
  green: 'border-l-4 border-l-green-500',
  red: 'border-l-4 border-l-red-500',
};

export default function CardItem({ card, listName, onDelete, onOpen }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: `card:${card.id}`,
    data: { type: 'card', cardId: card.id, listId: card.list_id },
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.4 : 1,
  };

  const statusColor = getStatusColor(listName);

  // A card is overdue if it has a due date in the past and isn't already in a "done" list.
  const isOverdue =
    card.due_date &&
    statusColor !== 'green' &&
    new Date(card.due_date) < new Date(new Date().toDateString());

  const colorKey = isOverdue ? 'red' : statusColor;

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      onClick={() => onOpen(card.id)}
      className={`group cursor-grab rounded-lg border border-ink/10 bg-white p-3 shadow-sm active:cursor-grabbing ${COLOR_CLASSES[colorKey]}`}
    >
      <div className="flex items-start justify-between gap-2">
        <p className="text-sm text-ink">{card.title}</p>
        <button
          onClick={(e) => {
            e.stopPropagation();
            onDelete(card.id);
          }}
          className="shrink-0 text-ink/30 opacity-0 transition group-hover:opacity-100 hover:text-red-600"
          aria-label="Delete card"
        >
          ×
        </button>
      </div>
      {(card.due_date || card.comments_count > 0 || (card.assignees && card.assignees.length > 0)) && (
        <div className="mt-1.5 flex items-center gap-2 text-xs">
          {card.due_date && (
            <span className={isOverdue ? 'font-medium text-red-600' : 'text-ink/50'}>
              {isOverdue ? 'Overdue' : 'Due'} {new Date(card.due_date).toLocaleDateString()}
            </span>
          )}
          {card.comments_count > 0 && <span className="text-ink/50">💬 {card.comments_count}</span>}
          {card.assignees && card.assignees.length > 0 && (
            <span className="text-ink/50">
              {card.assignees.map((a) => a.name.split(' ')[0]).join(', ')}
            </span>
          )}
        </div>
      )}
    </div>
  );
}