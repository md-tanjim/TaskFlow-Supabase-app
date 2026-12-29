import { useEffect, useState } from 'react'
import { LoaderCircle, X } from 'lucide-react'

function TaskModal({ task, onClose, onSave, saving, saveError }) {
  const [title, setTitle] = useState(task?.title ?? '')
  const [description, setDescription] = useState(task?.description ?? '')
  const [validationError, setValidationError] = useState('')

  useEffect(() => {
    function handleKeyDown(event) {
      if (event.key === 'Escape' && !saving) onClose()
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [onClose, saving])

  async function handleSubmit(event) {
    event.preventDefault()
    const cleanTitle = title.trim()

    if (!cleanTitle) {
      setValidationError('Please enter a task title.')
      return
    }

    setValidationError('')
    await onSave({
      title: cleanTitle,
      description: description.trim(),
    })
  }

  return (
    <div className="modal-backdrop" onMouseDown={(event) => {
      if (!saving && event.target === event.currentTarget) onClose()
    }}>
      <section className="task-modal" role="dialog" aria-modal="true" aria-labelledby="task-modal-title">
        <div className="modal-heading">
          <div>
            <span className="eyebrow">SUPABASE TASK RECORD</span>
            <h2 id="task-modal-title">{task ? 'Edit task' : 'Create a task'}</h2>
            <p>{task ? 'Update the title or description and save your changes.' : 'Add a title and description for your new task.'}</p>
          </div>
          <button className="icon-button modal-close" type="button" onClick={onClose} aria-label="Close dialog" disabled={saving}>
            <X size={19} />
          </button>
        </div>

        <form className="task-form" onSubmit={handleSubmit}>
          <label htmlFor="task-title">Task title <span>*</span></label>
          <input
            id="task-title"
            autoFocus
            maxLength={100}
            placeholder="e.g. Review Supabase documentation"
            value={title}
            onChange={(event) => {
              setTitle(event.target.value)
              if (validationError) setValidationError('')
            }}
            disabled={saving}
            required
          />

          <div className="field-heading">
            <label htmlFor="task-description">Description</label>
            <span>{description.length}/300</span>
          </div>
          <textarea
            id="task-description"
            maxLength={300}
            rows={4}
            placeholder="Add some context about this task..."
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            disabled={saving}
          />

          {validationError && <p className="form-error" role="alert">{validationError}</p>}
          {saveError && <p className="form-error" role="alert">{saveError}</p>}

          <div className="modal-actions">
            <button className="button button-secondary" type="button" onClick={onClose} disabled={saving}>
              Cancel
            </button>
            <button className="button button-primary" type="submit" disabled={saving}>
              {saving && <LoaderCircle size={15} className="spin-icon" />}
              {saving ? 'Saving...' : task ? 'Save changes' : 'Create task'}
            </button>
          </div>
        </form>
      </section>
    </div>
  )
}

export default TaskModal
