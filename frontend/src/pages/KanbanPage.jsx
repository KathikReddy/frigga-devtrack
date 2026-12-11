import { useCallback, useEffect, useState } from 'react'
import { ArrowDown, ArrowUp, CirclePlus, Pencil, Search, Trash2 } from 'lucide-react'
import toast from 'react-hot-toast'
import { getApiError, issueApi, projectApi } from '../services/api'
import { EmptyState, ErrorState, LoadingState } from '../components/ui/Feedback'
import ConfirmDialog from '../components/ui/ConfirmDialog'
import IssueDialog, { ISSUE_STATUSES } from '../components/issues/IssueDialog'
import { formatDate } from '../utils/date'

const columnColors = ['#8c86ee', '#5f7de8', '#e3a34e', '#38ad80']

export default function KanbanPage() {
  const [issues, setIssues] = useState([])
  const [projects, setProjects] = useState([])
  const [projectId, setProjectId] = useState('')
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [creating, setCreating] = useState(false)
  const [editing, setEditing] = useState(null)
  const [deleting, setDeleting] = useState(null)
  const [moving, setMoving] = useState('')

  useEffect(() => {
    projectApi.list()
      .then(({ data }) => setProjects(data.data))
      .catch((requestError) => toast.error(getApiError(requestError)))
  }, [])

  const loadIssues = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const params = { limit: 100 }
      if (projectId) params.projectId = projectId
      if (search.trim()) params.search = search.trim()
      const { data } = await issueApi.list(params)
      setIssues(data.data)
    } catch (requestError) {
      setError(getApiError(requestError))
    } finally {
      setLoading(false)
    }
  }, [projectId, search])

  useEffect(() => { loadIssues() }, [loadIssues])

  async function moveIssue(issue, direction) {
    const currentIndex = ISSUE_STATUSES.indexOf(issue.status)
    const nextIndex = currentIndex + direction
    if (nextIndex < 0 || nextIndex >= ISSUE_STATUSES.length) return
    const nextStatus = ISSUE_STATUSES[nextIndex]
    setMoving(issue._id)
    try {
      await issueApi.update(issue._id, { status: nextStatus })
      setIssues((current) => current.map((item) => item._id === issue._id ? { ...item, status: nextStatus } : item))
      toast.success(`Moved to ${nextStatus}.`)
    } catch (requestError) {
      toast.error(getApiError(requestError))
    } finally {
      setMoving('')
    }
  }

  async function removeIssue() {
    try {
      await issueApi.remove(deleting._id)
      toast.success('Issue deleted.')
      setDeleting(null)
      loadIssues()
    } catch (requestError) {
      toast.error(getApiError(requestError))
      throw requestError
    }
  }

  const hasFilters = Boolean(search || projectId)

  return (
    <>
      <div className="board-toolbar panel">
        <div className="search-field board-search"><Search size={16} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search issues…" aria-label="Search board" /></div>
        <select className="filter-select" aria-label="Filter board by project" value={projectId} onChange={(event) => setProjectId(event.target.value)}><option value="">All projects</option>{projects.map((project) => <option value={project._id} key={project._id}>{project.name}</option>)}</select>
        <span className="result-count">{issues.length} issues</span>
        <button className="button button-primary" onClick={() => setCreating(true)}><CirclePlus size={15} />New issue</button>
      </div>
      {loading ? <LoadingState label="Loading your board…" /> : error ? <ErrorState message={error} onRetry={loadIssues} /> : issues.length === 0 && !hasFilters ? <EmptyState title="Your board is ready" description="Create an issue to see it move through your workflow." action={<button className="button button-primary" onClick={() => setCreating(true)}><CirclePlus size={15} />Create issue</button>} /> : issues.length === 0 ? <EmptyState title="No issues match this view" description="Choose another project or search term." search /> : (
        <div className="kanban-board">
          {ISSUE_STATUSES.map((status, index) => {
            const columnIssues = issues.filter((issue) => issue.status === status)
            return <section className="kanban-column" key={status}>
              <header className="kanban-column-head"><div className="kanban-title"><i style={{ background: columnColors[index] }} /><h2>{status}</h2><span>{columnIssues.length}</span></div><button className="icon-button" aria-label={`Add issue to ${status}`} onClick={() => setCreating(true)}><CirclePlus size={16} /></button></header>
              <div className="kanban-cards">
                {columnIssues.map((issue) => <article className={`kanban-card panel ${moving === issue._id ? 'card-moving' : ''}`} key={issue._id}>
                  <div className="kanban-card-top"><span className={`type-marker type-${issue.type}`} /> <span className="kanban-type">{issue.type}</span><div className="kanban-card-actions"><button className="icon-button" aria-label={`Edit ${issue.title}`} onClick={() => setEditing(issue)}><Pencil size={13} /></button><button className="icon-button danger-hover" aria-label={`Delete ${issue.title}`} onClick={() => setDeleting(issue)}><Trash2 size={13} /></button></div></div>
                  <h3>{issue.title}</h3>
                  {issue.description && <p className="kanban-description">{issue.description}</p>}
                  <div className="kanban-card-meta"><span className={`priority-pill priority-${issue.priority}`}>{issue.priority}</span>{issue.dueDate && <span className={`kanban-due ${new Date(issue.dueDate) < new Date() && status !== 'Completed' ? 'overdue-date' : ''}`}>{formatDate(issue.dueDate, { month: 'short', day: 'numeric' })}</span>}</div>
                  <div className="kanban-card-footer"><span>{issue.project?.name || 'Project'}</span><div className="move-controls"><button className="icon-button" disabled={index === 0 || moving === issue._id} aria-label={`Move ${issue.title} to previous status`} onClick={() => moveIssue(issue, -1)}><ArrowUp size={14} /></button><button className="icon-button" disabled={index === ISSUE_STATUSES.length - 1 || moving === issue._id} aria-label={`Move ${issue.title} to next status`} onClick={() => moveIssue(issue, 1)}><ArrowDown size={14} /></button></div></div>
                </article>)}
                {!columnIssues.length && <div className="kanban-empty">Drop issues here by changing their status.</div>}
              </div>
            </section>
          })}
        </div>
      )}
      {creating && <IssueDialog initialProjectId={projectId} onClose={() => setCreating(false)} onSaved={loadIssues} />}
      {editing && <IssueDialog issue={editing} onClose={() => setEditing(null)} onSaved={loadIssues} />}
      {deleting && <ConfirmDialog title="Delete this issue?" message={`“${deleting.title}” will be deleted permanently.`} onClose={() => setDeleting(null)} onConfirm={removeIssue} />}
    </>
  )
}
