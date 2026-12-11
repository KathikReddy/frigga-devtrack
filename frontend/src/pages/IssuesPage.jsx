import { useCallback, useEffect, useMemo, useState } from 'react'
import { CalendarDays, ChevronLeft, ChevronRight, CirclePlus, Pencil, Search, Trash2 } from 'lucide-react'
import { useSearchParams } from 'react-router-dom'
import toast from 'react-hot-toast'
import { getApiError, issueApi, projectApi } from '../services/api'
import { EmptyState, ErrorState, LoadingState } from '../components/ui/Feedback'
import ConfirmDialog from '../components/ui/ConfirmDialog'
import IssueDialog, { ISSUE_PRIORITIES, ISSUE_STATUSES, ISSUE_TYPES } from '../components/issues/IssueDialog'
import { formatDate } from '../utils/date'

const PAGE_SIZE = 10

export default function IssuesPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [issues, setIssues] = useState([])
  const [projects, setProjects] = useState([])
  const [pagination, setPagination] = useState({ page: 1, total: 0 })
  const [search, setSearch] = useState(searchParams.get('search') || '')
  const [filters, setFilters] = useState({
    projectId: searchParams.get('projectId') || '',
    status: searchParams.get('status') || '',
    priority: '',
    type: '',
    dueBefore: '',
    dueAfter: '',
  })
  const [overdueOnly, setOverdueOnly] = useState(searchParams.get('overdue') === 'true')
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [editing, setEditing] = useState(null)
  const [creating, setCreating] = useState(false)
  const [deleting, setDeleting] = useState(null)

  useEffect(() => {
    projectApi.list()
      .then(({ data }) => setProjects(data.data))
      .catch((requestError) => toast.error(getApiError(requestError)))
  }, [])

  const loadIssues = useCallback(async () => {
    setLoading(true)
    setError('')
    const params = { page, limit: PAGE_SIZE }
    if (filters.projectId) params.projectId = filters.projectId
    if (filters.status) params.status = filters.status
    if (filters.priority) params.priority = filters.priority
    if (filters.type) params.type = filters.type
    if (filters.dueBefore) params.dueBefore = new Date(`${filters.dueBefore}T23:59:59`).toISOString()
    if (filters.dueAfter) params.dueAfter = new Date(`${filters.dueAfter}T00:00:00`).toISOString()
    if (search.trim()) params.search = search.trim()
    if (overdueOnly) params.dueBefore = new Date().toISOString()

    try {
      const { data } = await issueApi.list(params)
      let nextIssues = data.data
      if (overdueOnly) nextIssues = nextIssues.filter((issue) => issue.status !== 'Completed' && issue.dueDate && new Date(issue.dueDate) < new Date())
      setIssues(nextIssues)
      setPagination(data.pagination)
    } catch (requestError) {
      setError(getApiError(requestError))
    } finally {
      setLoading(false)
    }
  }, [page, filters, search, overdueOnly])

  useEffect(() => { loadIssues() }, [loadIssues])

  useEffect(() => {
    const timer = window.setTimeout(() => setPage(1), 0)
    return () => window.clearTimeout(timer)
  }, [search, filters, overdueOnly])

  useEffect(() => {
    const next = new URLSearchParams()
    if (filters.projectId) next.set('projectId', filters.projectId)
    if (filters.status) next.set('status', filters.status)
    if (search.trim()) next.set('search', search.trim())
    if (overdueOnly) next.set('overdue', 'true')
    setSearchParams(next, { replace: true })
  }, [filters.projectId, filters.status, search, overdueOnly, setSearchParams])

  const maxPages = Math.max(1, Math.ceil((pagination.total || 0) / PAGE_SIZE))
  const shownCount = useMemo(() => overdueOnly ? issues.length : pagination.total, [overdueOnly, issues.length, pagination.total])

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

  return (
    <>
      <div className="issues-toolbar panel">
        <div className="search-field issue-search"><Search size={16} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search issues…" aria-label="Search issues" /></div>
        <select className="filter-select" aria-label="Filter by project" value={filters.projectId} onChange={(event) => setFilters((current) => ({ ...current, projectId: event.target.value }))}><option value="">All projects</option>{projects.map((project) => <option key={project._id} value={project._id}>{project.name}</option>)}</select>
        <select className="filter-select" aria-label="Filter by status" value={filters.status} onChange={(event) => setFilters((current) => ({ ...current, status: event.target.value }))}><option value="">All statuses</option>{ISSUE_STATUSES.map((status) => <option key={status}>{status}</option>)}</select>
        <select className="filter-select" aria-label="Filter by priority" value={filters.priority} onChange={(event) => setFilters((current) => ({ ...current, priority: event.target.value }))}><option value="">All priorities</option>{ISSUE_PRIORITIES.map((priority) => <option key={priority}>{priority}</option>)}</select>
        <select className="filter-select" aria-label="Filter by type" value={filters.type} onChange={(event) => setFilters((current) => ({ ...current, type: event.target.value }))}><option value="">All types</option>{ISSUE_TYPES.map((type) => <option key={type}>{type}</option>)}</select>
        <label className="date-filter"><span>Due after</span><input type="date" aria-label="Due after" value={filters.dueAfter} onChange={(event) => setFilters((current) => ({ ...current, dueAfter: event.target.value }))} /></label>
        <label className="date-filter"><span>Due before</span><input type="date" aria-label="Due before" value={filters.dueBefore} onChange={(event) => setFilters((current) => ({ ...current, dueBefore: event.target.value }))} /></label>
        <label className={`overdue-toggle ${overdueOnly ? 'selected' : ''}`}><input type="checkbox" checked={overdueOnly} onChange={(event) => setOverdueOnly(event.target.checked)} />Overdue</label>
        <button className="button button-primary issue-create-button" onClick={() => setCreating(true)}><CirclePlus size={15} />New issue</button>
      </div>
      {loading ? <LoadingState label="Loading issues…" /> : error ? <ErrorState message={error} onRetry={loadIssues} /> : issues.length === 0 ? <EmptyState title={search || Object.values(filters).some(Boolean) || overdueOnly ? 'No issues match these filters' : 'No issues yet'} description={search || Object.values(filters).some(Boolean) || overdueOnly ? 'Adjust your search or filters to see more results.' : 'Create an issue to start tracking work.'} action={!search && !overdueOnly && <button className="button button-primary" onClick={() => setCreating(true)}><CirclePlus size={15} />Create issue</button>} search={Boolean(search || overdueOnly)} /> : (
        <section className="panel issues-table-panel">
          <div className="table-scroll"><table className="data-table issues-table"><thead><tr><th>Issue</th><th>Project</th><th>Status</th><th>Priority</th><th>Due date</th><th><span className="sr-only">Actions</span></th></tr></thead><tbody>
            {issues.map((issue) => <tr key={issue._id}><td><div className="issue-title-cell"><span className={`type-marker type-${issue.type}`} /> <div><strong className="table-title">{issue.title}</strong><small className="table-description">{issue.type}</small></div></div></td><td>{issue.project?.name || projects.find((project) => project._id === issue.project)?.name || '—'}</td><td><span className={`status-pill status-${statusSlug(issue.status)}`}>{issue.status}</span></td><td><span className={`priority-pill priority-${issue.priority}`}>{issue.priority}</span></td><td><span className={issue.dueDate && new Date(issue.dueDate) < new Date() && issue.status !== 'Completed' ? 'overdue-date' : ''}><CalendarDays size={12} />{formatDate(issue.dueDate, { month: 'short', day: 'numeric' })}</span></td><td><div className="table-actions"><button className="icon-button" aria-label={`Edit ${issue.title}`} onClick={() => setEditing(issue)}><Pencil size={14} /></button><button className="icon-button danger-hover" aria-label={`Delete ${issue.title}`} onClick={() => setDeleting(issue)}><Trash2 size={14} /></button></div></td></tr>)}
          </tbody></table></div>
          <footer className="table-footer"><span>Showing {Math.min((page - 1) * PAGE_SIZE + 1, pagination.total)}–{Math.min(page * PAGE_SIZE, pagination.total)} of {shownCount} issues</span><div className="pagination"><button className="icon-button" disabled={page <= 1} aria-label="Previous page" onClick={() => setPage((current) => Math.max(1, current - 1))}><ChevronLeft size={16} /></button><span>Page {page} of {maxPages}</span><button className="icon-button" disabled={page >= maxPages} aria-label="Next page" onClick={() => setPage((current) => Math.min(maxPages, current + 1))}><ChevronRight size={16} /></button></div></footer>
        </section>
      )}
      {creating && <IssueDialog initialProjectId={filters.projectId} onClose={() => setCreating(false)} onSaved={loadIssues} />}
      {editing && <IssueDialog issue={editing} onClose={() => setEditing(null)} onSaved={loadIssues} />}
      {deleting && <ConfirmDialog title="Delete this issue?" message={`“${deleting.title}” will be deleted permanently.`} onClose={() => setDeleting(null)} onConfirm={removeIssue} />}
    </>
  )
}

function statusSlug(status = '') {
  return status.toLowerCase().replaceAll(' ', '-')
}
