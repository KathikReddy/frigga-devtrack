import { useCallback, useEffect, useState } from 'react'
import { ArrowUpRight, Boxes, FolderKanban, Pencil, Plus, Search, Trash2 } from 'lucide-react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { getApiError, projectApi } from '../services/api'
import { EmptyState, ErrorState, LoadingState } from '../components/ui/Feedback'
import Modal from '../components/ui/Modal'
import ConfirmDialog from '../components/ui/ConfirmDialog'
import { formatDate } from '../utils/date'

const initialForm = { name: '', description: '' }

export default function ProjectsPage() {
  const location = useLocation()
  const navigate = useNavigate()
  const [projects, setProjects] = useState([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [editing, setEditing] = useState(null)
  const [deleting, setDeleting] = useState(null)
  const [form, setForm] = useState(initialForm)
  const [formError, setFormError] = useState('')
  const [saving, setSaving] = useState(false)

  const loadProjects = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const { data } = await projectApi.list(search.trim() ? { search: search.trim() } : undefined)
      setProjects(data.data)
    } catch (requestError) {
      setError(getApiError(requestError))
    } finally {
      setLoading(false)
    }
  }, [search])

  useEffect(() => { loadProjects() }, [loadProjects])

  const closeForm = useCallback(() => {
    setEditing(null)
    setForm(initialForm)
    setFormError('')
  }, [])

  const openCreate = useCallback(() => {
    setEditing('new')
    setForm(initialForm)
    setFormError('')
  }, [])

  useEffect(() => {
    window.addEventListener('devtrack:create-project', openCreate)
    return () => window.removeEventListener('devtrack:create-project', openCreate)
  }, [openCreate])

  useEffect(() => {
    if (location.state?.editProject) {
      openEdit(location.state.editProject)
      navigate(location.pathname, { replace: true, state: null })
    }
  }, [location.pathname, location.state, navigate])

  function openEdit(project) {
    setForm({ name: project.name, description: project.description || '' })
    setFormError('')
    setEditing(project)
  }

  async function saveProject(event) {
    event.preventDefault()
    if (!form.name.trim()) {
      setFormError('Project name is required.')
      return
    }
    if (form.name.trim().length > 120 || form.description.length > 2000) {
      setFormError('Name must be under 120 characters and description under 2,000.')
      return
    }
    setSaving(true)
    setFormError('')
    try {
      if (editing === 'new') {
        await projectApi.create({ name: form.name.trim(), description: form.description.trim() })
        toast.success('Project created.')
      } else {
        await projectApi.update(editing._id, { name: form.name.trim(), description: form.description.trim() })
        toast.success('Project updated.')
      }
      closeForm()
      loadProjects()
    } catch (requestError) {
      setFormError(getApiError(requestError))
    } finally {
      setSaving(false)
    }
  }

  async function removeProject() {
    try {
      await projectApi.remove(deleting._id)
      toast.success('Project deleted.')
      setDeleting(null)
      loadProjects()
    } catch (requestError) {
      toast.error(getApiError(requestError))
      throw requestError
    }
  }

  return (
    <>
      <div className="toolbar-row">
        <div className="search-field"><Search size={16} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search projects…" aria-label="Search projects" /></div>
        <span className="result-count">{projects.length} {projects.length === 1 ? 'project' : 'projects'}</span>
      </div>
      {loading ? <LoadingState label="Loading projects…" /> : error ? <ErrorState message={error} onRetry={loadProjects} /> : projects.length === 0 ? <EmptyState title={search ? 'No matching projects' : 'Your workspace starts here'} description={search ? 'Try another search term.' : 'Create a project to organize issues and track progress.'} action={!search && <button className="button button-primary" onClick={openCreate}><Plus size={16} />Create a project</button>} search={Boolean(search)} /> : (
        <div className="projects-grid">
          {projects.map((project, index) => <article className="panel project-card" key={project._id}>
            <div className="project-card-top"><div className={`project-symbol project-color-${index % 5}`}><FolderKanban size={19} /></div><div className="project-actions"><button className="icon-button" aria-label={`Edit ${project.name}`} onClick={() => openEdit(project)}><Pencil size={15} /></button><button className="icon-button danger-hover" aria-label={`Delete ${project.name}`} onClick={() => setDeleting(project)}><Trash2 size={15} /></button></div></div>
            <Link to={`/projects/${project._id}`} className="project-name-link"><h2>{project.name}<ArrowUpRight size={14} /></h2></Link>
            <p className="project-description">{project.description || 'No description yet.'}</p>
            <div className="project-card-footer"><span><Boxes size={13} />Project</span><span>Updated {formatDate(project.updatedAt, { month: 'short', day: 'numeric' })}</span></div>
          </article>)}
          <button className="new-project-card" onClick={openCreate}><span><Plus size={18} /></span><strong>New project</strong><small>Start a new workspace</small></button>
        </div>
      )}
      {editing && <Modal title={editing === 'new' ? 'Create a project' : 'Edit project'} description="Keep the project details clear for your workspace." onClose={closeForm}>
        <form className="modal-form" onSubmit={saveProject}>
          <label className="field"><span>Project name</span><input className="text-input" maxLength={120} autoFocus placeholder="e.g. Mobile app redesign" value={form.name} onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))} /></label>
          <label className="field"><span>Description <em>Optional</em></span><textarea className="text-input text-area" maxLength={2000} rows={4} placeholder="What are you building?" value={form.description} onChange={(event) => setForm((current) => ({ ...current, description: event.target.value }))} /></label>
          {formError && <p className="form-error">{formError}</p>}
          <footer className="modal-footer"><button type="button" className="button button-secondary" onClick={closeForm}>Cancel</button><button className="button button-primary" disabled={saving}>{saving ? <span className="spinner spinner-small" /> : editing === 'new' ? 'Create project' : 'Save changes'}</button></footer>
        </form>
      </Modal>}
      {deleting && <ConfirmDialog title="Delete this project?" message={`“${deleting.name}” and its issues will be deleted permanently.`} onClose={() => setDeleting(null)} onConfirm={removeProject} />}
    </>
  )
}
