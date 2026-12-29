import { Clock3, Pencil, Trash2 } from 'lucide-react'

function formatCreatedAt(value) {
  if (!value) return 'Date not available'

  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return 'Date not available'

  return new Intl.DateTimeFormat(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(date)
}

function TaskRow({ task, onEdit, onDelete }) {
  return (
    <article className="task-row">
      <div className="task-copy">
        <div className="task-title-line"><h3>{task.title}</h3></div>
        {task.description && <p>{task.description}</p>}
        <div className="task-meta">
          <span className="task-date"><Clock3 size={13} />{formatCreatedAt(task.created_at)}</span>
        </div>
      </div>
      <div className="task-actions">
        <button className="icon-button" type="button" aria-label={'Edit ' + task.title} title="Edit task" onClick={() => onEdit(task)}>
          <Pencil size={16} />
        </button>
        <button className="icon-button icon-button-danger" type="button" aria-label={'Delete ' + task.title} title="Delete task" onClick={() => onDelete(task)}>
          <Trash2 size={16} />
        </button>
      </div>
    </article>
  )
}

export default TaskRow
