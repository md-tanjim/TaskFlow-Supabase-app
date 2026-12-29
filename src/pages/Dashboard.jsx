import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  Bell, CheckCheck, ChevronRight, CircleHelp, ClipboardList,
  Command, LayoutDashboard, ListTodo, Menu, Plus, RefreshCw,
  Search, Settings2, Sparkles, Trash2, X,
} from 'lucide-react'
import TaskModal from '../components/dashboard/TaskModal.jsx'
import TaskRow from '../components/dashboard/TaskRow.jsx'
import { createTask, deleteTask, listTasks, updateTask } from '../services/taskService.js'
import './Dashboard.css'

function getErrorMessage(error, fallback) {
  return error?.message || fallback
}

function Dashboard() {
  const [tasks, setTasks] = useState([])
  const [search, setSearch] = useState('')
  const [visibleCount, setVisibleCount] = useState(5)
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [loadError, setLoadError] = useState('')
  const [connectionStatus, setConnectionStatus] = useState('connecting')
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
    setConnectionStatus('connecting')
    setToday(new Date().toDateString())

    try {
      const rows = await listTasks()
      setTasks(rows)
      setConnectionStatus('connected')
      return rows
    } catch (error) {
      console.error('Unable to fetch tasks from Supabase:', error)
      setLoadError(getErrorMessage(error, 'Unable to load tasks from Supabase.'))
      setConnectionStatus('error')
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
        setConnectionStatus('connected')
      } catch (error) {
        if (cancelled) return
        console.error('Unable to fetch tasks from Supabase:', error)
        setLoadError(getErrorMessage(error, 'Unable to load tasks from Supabase.'))
        setConnectionStatus('error')
        setTasks([])
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    fetchInitialTasks()

    return () => {
      cancelled = true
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
      {sidebarOpen && (
        <button className="sidebar-scrim" type="button" aria-label="Close navigation" onClick={() => setSidebarOpen(false)} />
      )}

      <aside className={'dashboard-sidebar ' + (sidebarOpen ? 'sidebar-open' : '')}>
        <div className="sidebar-brand">
          <div className="brand-mark"><CheckCheck size={20} strokeWidth={2.5} /></div>
          <div className="brand-name">task<span>flow</span><small>PERSONAL WORKSPACE</small></div>
          <button className="icon-button sidebar-dismiss" type="button" onClick={() => setSidebarOpen(false)} aria-label="Close menu">
            <X size={18} />
          </button>
        </div>

        <div className="workspace-switcher">
          <div className="workspace-avatar">T</div>
          <div className="workspace-copy"><strong>My workspace</strong><span>Supabase database</span></div>
        </div>

        <div className="sidebar-section-label">WORKSPACE</div>
        <nav className="sidebar-nav" aria-label="Main navigation">
          <button className="nav-item active" type="button" onClick={() => setSidebarOpen(false)}>
            <LayoutDashboard size={18} /><span>Overview</span>
          </button>
          <button className="nav-item nav-subtle-active" type="button" onClick={() => setSidebarOpen(false)}>
            <ListTodo size={18} /><span>All tasks</span><span className="nav-count">{tasks.length}</span>
          </button>
        </nav>

        <div className="sidebar-bottom">
          <div className="sidebar-section-label">PREFERENCES</div>
          <button className="nav-item" type="button" title="Settings will be added in a later step">
            <Settings2 size={18} /><span>Settings</span>
          </button>
          <button className="nav-item" type="button" title="Help will be added later">
            <CircleHelp size={18} /><span>Help & feedback</span>
          </button>
          <div className="sidebar-user">
            <div className="user-avatar">DB</div>
            <div className="sidebar-user-copy"><strong>Database</strong><span>Task records</span></div>
          </div>
        </div>
      </aside>

      <main className="dashboard-main">
        <header className="dashboard-topbar">
          <div className="topbar-left">
            <button className="icon-button mobile-menu" type="button" aria-label="Open navigation" onClick={() => setSidebarOpen(true)}>
              <Menu size={20} />
            </button>
            <div className="breadcrumbs"><span>Workspace</span><ChevronRight size={14} /><strong>Overview</strong></div>
          </div>
          <div className="topbar-right">
            <div className={'demo-indicator connection-' + connectionStatus}>
              <span />
              {connectionStatus === 'connected' ? 'Supabase connected' : connectionStatus === 'error' ? 'Connection error' : 'Connecting'}
            </div>
            <button className="icon-button notification-button" type="button" aria-label="Notifications">
              <Bell size={18} /><i />
            </button>
            <div className="topbar-avatar">DB</div>
          </div>
        </header>

        <div className="dashboard-content">
          <section className="welcome-row">
            <div>
              <div className="welcome-kicker"><Sparkles size={14} /> YOUR PERSONAL TASK SPACE</div>
              <h1>Your tasks, <span>in focus.</span></h1>
              <p>Create, edit and delete task records stored in Supabase.</p>
            </div>
            <button className="button button-primary create-task-button" type="button" onClick={openCreateModal}>
              <Plus size={18} /> Create task
            </button>
          </section>

          <section className="summary-grid" aria-label="Task summary">
            <article className="summary-card summary-card-total">
              <div className="summary-card-top"><span>Total tasks</span><div className="summary-icon"><ListTodo size={18} /></div></div>
              <div className="summary-number">{tasks.length.toString().padStart(2, '0')}</div>
              <div className="summary-caption">Rows returned from Supabase</div>
            </article>
            <article className="summary-card summary-card-progress">
              <div className="summary-card-top"><span>Added today</span><div className="summary-icon"><ClipboardList size={18} /></div></div>
              <div className="summary-number">{tasksAddedToday.toString().padStart(2, '0')}</div>
              <div className="summary-caption">Based on created_at</div>
            </article>
            <article className="summary-card summary-card-done">
              <div className="summary-card-top"><span>With descriptions</span><div className="summary-icon"><CheckCheck size={18} /></div></div>
              <div className="summary-number">{tasksWithDescription.toString().padStart(2, '0')}</div>
              <div className="summary-caption">Tasks containing details</div>
            </article>
          </section>

          <section className="tasks-panel">
            <div className="tasks-panel-heading">
              <div>
                <div className="section-eyebrow">LIVE DATABASE RESULTS</div>
                <h2>My tasks <span className="task-total-badge">{filteredTasks.length}</span></h2>
                <p>Records in your Supabase tasks table.</p>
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
              <div className="task-tabs" role="tablist" aria-label="Task list">
                <button className="task-tab selected" type="button" role="tab" aria-selected="true">
                  All tasks <span>{tasks.length}</span>
                </button>
              </div>
              <label className="task-search">
                <Search size={17} />
                <input type="search" placeholder="Search tasks..." value={search} onChange={(event) => handleSearchChange(event.target.value)} aria-label="Search tasks" />
                {search && (
                  <button type="button" aria-label="Clear search" onClick={() => handleSearchChange('')}>
                    <X size={15} />
                  </button>
                )}
                {!search && <kbd><Command size={11} /> K</kbd>}
              </label>
            </div>

            <div className="task-list" aria-live="polite">
              {loading ? (
                <div className="empty-state">
                  <div className="empty-state-icon"><RefreshCw size={23} /></div>
                  <h3>Loading tasks</h3>
                  <p>Fetching records from Supabase...</p>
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
                  <p>{search ? 'Try another keyword or clear your search.' : 'Create your first task. It will be saved to the Supabase tasks table.'}</p>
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
            {!loading && !loadError && filteredTasks.length > 0 && filteredTasks.length <= visibleTasks.length && (
              <div className="list-footer">All database records are displayed</div>
            )}
          </section>

          <footer className="dashboard-footer">
            <span><span className="footer-dot" /> Supabase data</span>
            <span>Source: public.tasks · CRUD operations use Supabase queries.</span>
          </footer>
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
            <p><strong>{taskToDelete.title}</strong> will be permanently deleted from your Supabase database.</p>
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

