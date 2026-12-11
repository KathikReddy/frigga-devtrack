import { AlertCircle, FolderOpen, SearchX } from 'lucide-react'

export function LoadingState({ label = 'Loading…' }) {
  return <div className="loading-panel"><span className="spinner" />{label}</div>
}

export function ErrorState({ message, onRetry }) {
  return <div className="feedback-card error-card"><div className="feedback-icon error-icon"><AlertCircle size={20} /></div><h3>We couldn’t load this</h3><p>{message}</p>{onRetry && <button className="button button-secondary" onClick={onRetry}>Try again</button>}</div>
}

export function EmptyState({ title, description, action, search = false }) {
  const Icon = search ? SearchX : FolderOpen
  return <div className="feedback-card"><div className="feedback-icon"><Icon size={21} /></div><h3>{title}</h3><p>{description}</p>{action}</div>
}
