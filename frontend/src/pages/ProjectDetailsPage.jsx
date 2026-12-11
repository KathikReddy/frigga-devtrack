import { useCallback, useEffect, useState } from 'react'
import { ArrowLeft, CalendarDays, CircleDot, Pencil, Plus, Trash2 } from 'lucide-react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import toast from 'react-hot-toast'
import { getApiError, issueApi, projectApi } from '../services/api'
import { ErrorState, LoadingState } from '../components/ui/Feedback'
import ConfirmDialog from '../components/ui/ConfirmDialog'
import { formatDate } from '../utils/date'

export default function ProjectDetailsPage() {
  const { projectId } = useParams()
  const navigate = useNavigate()
  const [project, setProject] = useState(null)
  const [issues, setIssues] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [deleting, setDeleting] = useState(false)

  const loadProject = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const [projectResponse, issuesResponse] = await Promise.all([
        projectApi.get(projectId),
        issueApi.list({ projectId, limit: 100 }),
      ])
      setProject(projectResponse.data.data)
      setIssues(issuesResponse.data.data)
    } catch (requestError) {
      setError(getApiError(requestError))
    } finally {
      setLoading(false)
    }
  }, [projectId])

  useEffect(() => { loadProject() }, [loadProject])

  async function deleteProject() {
    try {
      await projectApi.remove(projectId)
      toast.success('Project deleted.')
      navigate('/projects', { replace: true })
    } catch (requestError) {
      toast.error(getApiError(requestError))
      throw requestError
    }
  }

  if (loading) return <LoadingState label="Loading project…" />
  if (error) return <ErrorState message={error} onRetry={loadProject} />

  return (
    <div className="project-details">
      <Link to="/projects" className="back-link"><ArrowLeft size={15} />All projects</Link>
      <section className="panel project-overview-card">
        <div className="project-overview-symbol"><CircleDot size={22} /></div>
        <div className="project-overview-copy"><h2>{project.name}</h2><p>{project.description || 'No description has been added yet.'}</p><small><CalendarDays size={13} />Created {formatDate(project.createdAt)}</small></div>
        <div className="project-overview-actions"><button className="button button-secondary" onClick={() => navigate('/projects', { state: { editProject: project } })}><Pencil size={14} />Edit</button><button className="icon-button danger-hover" onClick={() => setDeleting(true)} aria-label="Delete project"><Trash2 size={16} /></button></div>
      </section>
      <section className="panel project-issues-panel">
        <div className="panel-heading"><div><h2>Project issues <span className="count-badge">{issues.length}</span></h2><p>Issues linked to this project</p></div><Link to={`/issues?projectId=${projectId}`} className="button button-primary"><Plus size={15} />Add issue</Link></div>
        {!issues.length ? <div className="compact-empty"><CircleDot size={18} /><span>No issues in this project yet.</span></div> : <div className="table-scroll"><table className="data-table"><thead><tr><th>Issue</th><th>Status</th><th>Priority</th><th>Due date</th></tr></thead><tbody>{issues.map((issue) => <tr key={issue._id}><td><strong className="table-title">{issue.title}</strong><small className="table-description">{issue.type}</small></td><td><span className={`status-pill status-${statusSlug(issue.status)}`}>{issue.status}</span></td><td><span className={`priority-pill priority-${issue.priority}`}>{issue.priority}</span></td><td>{formatDate(issue.dueDate, { month: 'short', day: 'numeric' })}</td></tr>)}</tbody></table></div>}
      </section>
      {deleting && <ConfirmDialog title="Delete this project?" message={`“${project.name}” and its issues will be deleted permanently.`} onClose={() => setDeleting(false)} onConfirm={deleteProject} />}
    </div>
  )
}

function statusSlug(status = '') {
  return status.toLowerCase().replaceAll(' ', '-')
}
