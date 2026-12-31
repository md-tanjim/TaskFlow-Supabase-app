import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  CheckCheck, ChevronRight, ClipboardList, ListTodo,
  Plus, RefreshCw, Search, Trash2, X,
} from 'lucide-react'
import Navbar from '../components/Navbar.jsx'
import TaskModal from '../components/dashboard/TaskModal.jsx'
import TaskRow from '../components/dashboard/TaskRow.jsx'
import { createTask, deleteTask, listTasks, updateTask } from '../services/taskService.js'
import './Dashboard.css'
import { supabase } from '../utils/supabase.js'

function getErrorMessage(error, fallback) {
  return error?.message || fallback
}

function Dashboard() {
  const [tasks, setTasks] = useState([])
  const [search, setSearch] = useState('')
  const [visibleCount, setVisibleCount] = useState(5)
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [loadError, setLoadError] = useState('')
  const [today, setToday] = useState('')
  const [modalOpen, setModalOpen] = useState(false)
  const [selectedTask, setSelectedTask] = useState(null)
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState('')
  const [taskToDelete, setTaskToDelete] = useState(null)
  const [deleting, setDeleting] = useState(false)
  const [deleteError, setDeleteError] = useState('')

  const loadTasks = useCallback(async ({ showLoading = true } = {}) => {
    if (showLoading) setLoading(true)
    else setRefreshing(true)

    setLoadError('')
    setToday(new Date().toDateString())

    try {
      const rows = await listTasks()
      setTasks(rows)
      return rows
    } catch (error) {
      console.error('Unable to fetch tasks:', error)
      setLoadError(getErrorMessage(error, 'Unable to load tasks. Please try again.'))
      setTasks([])
      return []
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }, [])

  useEffect(() => {
    let cancelled = false

    async function fetchInitialTasks() {
      try {
        const rows = await listTasks()
        if (cancelled) return
        setTasks(rows)
        setToday(new Date().toDateString())
      } catch (error) {
        if (cancelled) return
        console.error('Unable to fetch tasks:', error)
        setLoadError(getErrorMessage(error, 'Unable to load tasks. Please try again.'))
        setTasks([])
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    fetchInitialTasks()

    return () => {
      cancelled = true
    }
  }, []);


  useEffect(() => {
    const channel = supabase.channel('onTasks')
    channel
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'tasks' }, (payload) => {
        setTasks((prev) => (prev.some((t) => t.id === payload.new.id) ? prev : [payload.new, ...prev]))
      })
      .subscribe((status) => {
        console.log('subscription status : ', status)
      })

    return () => {
      channel.unsubscribe()
    }
  }, [])

  const filteredTasks = useMemo(() => {
    const query = search.trim().toLowerCase()
    if (!query) return tasks

    return tasks.filter((task) => {
      const title = task.title?.toLowerCase() ?? ''
      const description = task.description?.toLowerCase() ?? ''
      return title.includes(query) || description.includes(query)
    })
  }, [tasks, search])

  const visibleTasks = filteredTasks.slice(0, visibleCount)
  const tasksAddedToday = tasks.filter((task) => {
    if (!task.created_at) return false
    const createdAt = new Date(task.created_at)
    return !Number.isNaN(createdAt.getTime()) && createdAt.toDateString() === today
  }).length
  const tasksWithDescription = tasks.filter((task) => Boolean(task.description?.trim())).length

  function handleSearchChange(value) {
    setSearch(value)
    setVisibleCount(5)
  }

  function openCreateModal() {
    setSelectedTask(null)
    setSaveError('')
    setModalOpen(true)
  }

  function openEditModal(task) {
    setSelectedTask(task)
    setSaveError('')
    setModalOpen(true)
  }

  function closeModal() {
    if (saving) return
    setModalOpen(false)
    setSelectedTask(null)
    setSaveError('')
  }

  async function handleSaveTask(values) {
    setSaving(true)
    setSaveError('')

    try {
      if (selectedTask) {
        const updatedTask = await updateTask(selectedTask.id, values)
        setTasks((current) => current.map((task) => (
          task.id === updatedTask.id ? updatedTask : task
        )))
      } else {
        const createdTask = await createTask(values)
        setTasks((current) => [createdTask, ...current])
        setSearch('')
        setVisibleCount(5)
      }

      setModalOpen(false)
      setSelectedTask(null)
      return true
    } catch (error) {
      console.error('Unable to save task:', error)
      setSaveError(getErrorMessage(error, 'The task could not be saved.'))
      return false
    } finally {
      setSaving(false)
    }
  }

  function askToDelete(task) {
    setTaskToDelete(task)
    setDeleteError('')
  }

  async function handleDeleteTask() {
    if (!taskToDelete) return

    setDeleting(true)
    setDeleteError('')

    try {
      await deleteTask(taskToDelete.id)
      setTasks((current) => current.filter((task) => task.id !== taskToDelete.id))
      setTaskToDelete(null)
    } catch (error) {
      console.error('Unable to delete task:', error)
      setDeleteError(getErrorMessage(error, 'The task could not be deleted.'))
    } finally {
      setDeleting(false)
    }
  }

  return (
    <div className="dashboard-app">
      <Navbar />

      <main className="dashboard-main">
        <div className="dashboard-content">
          <section className="welcome-row">
            <div>
              <h1>Your tasks, <span>in focus.</span></h1>
              <p>Create, edit and delete your tasks.</p>
            </div>
            <button className="button button-primary create-task-button" type="button" onClick={openCreateModal}>
              <Plus size={18} /> Create task
            </button>
          </section>

          <section className="summary-grid" aria-label="Task summary">
            <article className="summary-card summary-card-total">
              <div className="summary-card-top"><span>Total tasks</span><div className="summary-icon"><ListTodo size={18} /></div></div>
              <div className="summary-number">{tasks.length.toString().padStart(2, '0')}</div>
            </article>
            <article className="summary-card summary-card-progress">
              <div className="summary-card-top"><span>Added today</span><div className="summary-icon"><ClipboardList size={18} /></div></div>
              <div className="summary-number">{tasksAddedToday.toString().padStart(2, '0')}</div>
            </article>
            <article className="summary-card summary-card-done">
              <div className="summary-card-top"><span>With descriptions</span><div className="summary-icon"><CheckCheck size={18} /></div></div>
              <div className="summary-number">{tasksWithDescription.toString().padStart(2, '0')}</div>
            </article>
          </section>

          <section className="tasks-panel">
            <div className="tasks-panel-heading">
              <div>
                <h2>My tasks <span className="task-total-badge">{filteredTasks.length}</span></h2>
              </div>
              <div className="task-heading-actions">
                <button className="button button-outline" type="button" onClick={() => loadTasks({ showLoading: false })} disabled={refreshing}>
                  <RefreshCw size={16} className={refreshing ? 'spin-icon' : ''} />
                  {refreshing ? 'Refreshing' : 'Refresh'}
                </button>
                <button className="button button-primary" type="button" onClick={openCreateModal}>
                  <Plus size={17} /> Add new
                </button>
              </div>
            </div>

            <div className="task-toolbar">
              <label className="task-search">
                <Search size={17} />
                <input type="search" placeholder="Search tasks..." value={search} onChange={(event) => handleSearchChange(event.target.value)} aria-label="Search tasks" />
                {search && (
                  <button type="button" aria-label="Clear search" onClick={() => handleSearchChange('')}>
                    <X size={15} />
                  </button>
                )}
              </label>
            </div>

            <div className="task-list" aria-live="polite">
              {loading ? (
                <div className="empty-state">
                  <div className="empty-state-icon"><RefreshCw size={23} /></div>
                  <h3>Loading tasks</h3>
                  <p>Fetching your tasks...</p>
                </div>
              ) : loadError ? (
                <div className="empty-state">
                  <div className="empty-state-icon"><X size={23} /></div>
                  <h3>Could not load tasks</h3>
                  <p>{loadError}</p>
                  <button className="button button-outline" type="button" onClick={() => loadTasks()}>
                    Try again
                  </button>
                </div>
              ) : visibleTasks.length > 0 ? (
                visibleTasks.map((task) => (
                  <TaskRow key={task.id} task={task} onEdit={openEditModal} onDelete={askToDelete} />
                ))
              ) : (
                <div className="empty-state">
                  <div className="empty-state-icon"><Search size={23} /></div>
                  <h3>{search ? 'No matching tasks' : 'No tasks yet'}</h3>
                  <p>{search ? 'Try another keyword or clear your search.' : 'Create your first task to get started.'}</p>
                  {search ? (
                    <button className="button button-outline" type="button" onClick={() => handleSearchChange('')}>
                      Clear search
                    </button>
                  ) : (
                    <button className="button button-primary" type="button" onClick={openCreateModal}>
                      <Plus size={16} /> Create task
                    </button>
                  )}
                </div>
              )}
            </div>

            {!loading && !loadError && filteredTasks.length > visibleTasks.length && (
              <div className="load-more-row">
                <button className="button button-load-more" type="button" onClick={() => setVisibleCount((count) => count + 5)}>
                  Load more tasks <ChevronRight size={16} />
                </button>
                <span>Showing {visibleTasks.length} of {filteredTasks.length}</span>
              </div>
            )}
          </section>
        </div>
      </main>

      {modalOpen && (
        <TaskModal task={selectedTask} onClose={closeModal} onSave={handleSaveTask} saving={saving} saveError={saveError} />
      )}

      {taskToDelete && (
        <div className="modal-backdrop" onMouseDown={(event) => {
          if (!deleting && event.target === event.currentTarget) setTaskToDelete(null)
        }}>
          <section className="confirm-modal" role="alertdialog" aria-modal="true" aria-labelledby="delete-title">
            <div className="confirm-icon"><Trash2 size={20} /></div>
            <h2 id="delete-title">Delete this task?</h2>
            <p><strong>{taskToDelete.title}</strong> will be permanently deleted.</p>
            {deleteError && <p className="form-error" role="alert">{deleteError}</p>}
            <div className="modal-actions">
              <button className="button button-secondary" type="button" onClick={() => setTaskToDelete(null)} disabled={deleting}>
                Cancel
              </button>
              <button className="button button-danger" type="button" onClick={handleDeleteTask} disabled={deleting}>
                <Trash2 size={15} /> {deleting ? 'Deleting...' : 'Delete task'}
              </button>
            </div>
          </section>
        </div>
      )}
    </div>
  )
}

export default Dashboard

