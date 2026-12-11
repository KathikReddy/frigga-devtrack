import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import toast from 'react-hot-toast'
import { getApiError, issueApi, projectApi } from '../../services/api'
import Modal from '../ui/Modal'

export const ISSUE_STATUSES = ['To Do', 'In Progress', 'Testing', 'Completed']
export const ISSUE_TYPES = ['bug', 'feature', 'task']
export const ISSUE_PRIORITIES = ['low', 'medium', 'high', 'critical']

const blankIssue = (projectId = '') => ({
  title: '',
  description: '',
  projectId,
  type: 'task',
  priority: 'medium',
  status: 'To Do',
  dueDate: '',
})

export default function IssueDialog({ issue, initialProjectId = '', onClose, onSaved }) {
  const [form, setForm] = useState(blankIssue(initialProjectId))
  const [projects, setProjects] = useState([])
  const [loadingProjects, setLoadingProjects] = useState(true)
  const [saving, setSaving] = useState(false)
  const [formError, setFormError] = useState('')

  useEffect(() => {
    projectApi.list()
      .then(({ data }) => setProjects(data.data))
      .catch((error) => setFormError(getApiError(error)))
      .finally(() => setLoadingProjects(false))
  }, [])

  useEffect(() => {
    if (!issue) return
    setForm({
      title: issue.title || '',
      description: issue.description || '',
      projectId: issue.project?._id || issue.project || initialProjectId,
      type: issue.type || 'task',
      priority: issue.priority || 'medium',
      status: issue.status || 'To Do',
      dueDate: issue.dueDate ? new Date(issue.dueDate).toISOString().slice(0, 10) : '',
    })
  }, [issue, initialProjectId])

  function setField(event) {
    const { name, value } = event.target
    setForm((current) => ({ ...current, [name]: value }))
    setFormError('')
  }

  async function submit(event) {
    event.preventDefault()
    if (!form.title.trim()) {
      setFormError('Issue title is required.')
      return
    }
    if (form.title.trim().length > 200 || form.description.length > 5000) {
      setFormError('Title must be under 200 characters and description under 5,000.')
      return
    }
    if (!form.projectId) {
      setFormError('Choose a project for this issue.')
      return
    }

    const payload = {
      projectId: form.projectId,
      title: form.title.trim(),
      description: form.description.trim(),
      type: form.type,
      priority: form.priority,
      status: form.status,
      dueDate: form.dueDate ? new Date(`${form.dueDate}T12:00:00`).toISOString() : null,
    }

    setSaving(true)
    setFormError('')
    try {
      if (issue) await issueApi.update(issue._id, payload)
      else await issueApi.create(payload)
      toast.success(issue ? 'Issue updated.' : 'Issue created.')
      await onSaved()
      onClose()
    } catch (error) {
      setFormError(getApiError(error))
    } finally {
      setSaving(false)
    }
  }

  return (
    <Modal title={issue ? 'Edit issue' : 'Create an issue'} description="Keep the details up to date as work moves forward." onClose={onClose} size="wide">
      {loadingProjects ? <div className="dialog-loading"><span className="spinner" />Loading projects…</div> : projects.length === 0 ? <div className="no-project-notice"><p>Create a project first, then you can add issues.</p><Link className="button button-primary" to="/projects" onClick={onClose}>Go to projects</Link></div> : (
        <form className="modal-form issue-form" onSubmit={submit}>
          <label className="field"><span>Issue title</span><input className="text-input" name="title" autoFocus maxLength={200} placeholder="What needs to be done?" value={form.title} onChange={setField} /></label>
          <label className="field"><span>Description <em>Optional</em></span><textarea className="text-input text-area" name="description" rows={3} maxLength={5000} placeholder="Add context, acceptance criteria, or notes…" value={form.description} onChange={setField} /></label>
          <div className="form-grid">
            <label className="field"><span>Project</span><select className="text-input" name="projectId" value={form.projectId} onChange={setField}><option value="">Select a project</option>{projects.map((project) => <option value={project._id} key={project._id}>{project.name}</option>)}</select></label>
            <label className="field"><span>Type</span><select className="text-input" name="type" value={form.type} onChange={setField}>{ISSUE_TYPES.map((type) => <option key={type} value={type}>{capitalize(type)}</option>)}</select></label>
            <label className="field"><span>Priority</span><select className="text-input" name="priority" value={form.priority} onChange={setField}>{ISSUE_PRIORITIES.map((priority) => <option key={priority} value={priority}>{capitalize(priority)}</option>)}</select></label>
            <label className="field"><span>Status</span><select className="text-input" name="status" value={form.status} onChange={setField}>{ISSUE_STATUSES.map((status) => <option key={status} value={status}>{status}</option>)}</select></label>
            <label className="field"><span>Due date <em>Optional</em></span><input className="text-input" type="date" name="dueDate" value={form.dueDate} onChange={setField} /></label>
          </div>
          {formError && <p className="form-error">{formError}</p>}
          <footer className="modal-footer"><button type="button" className="button button-secondary" onClick={onClose}>Cancel</button><button className="button button-primary" disabled={saving}>{saving ? <span className="spinner spinner-small" /> : issue ? 'Save changes' : 'Create issue'}</button></footer>
        </form>
      )}
    </Modal>
  )
}

function capitalize(value) {
  return value.charAt(0).toUpperCase() + value.slice(1)
}
