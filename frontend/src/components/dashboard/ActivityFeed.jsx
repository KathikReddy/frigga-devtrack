import { Activity, ArrowUpRight, Boxes, CircleCheck, Pencil, Plus, Trash2 } from 'lucide-react'
import { formatDistanceToNow } from '../../utils/date'

const actionIcons = {
  'project.created': Plus,
  'project.updated': Pencil,
  'project.deleted': Trash2,
  'issue.created': Plus,
  'issue.updated': Pencil,
  'issue.deleted': Trash2,
}

export default function ActivityFeed({ items = [] }) {
  if (!items.length) {
    return <div className="compact-empty"><Activity size={18} /><span>Activity will appear here as you work.</span></div>
  }

  return (
    <div className="activity-feed">
      {items.map((item) => {
        const Icon = actionIcons[item.action] || CircleCheck
        const subject = item.issue?.title || item.project?.name
        return <div className="activity-row" key={item._id}>
          <div className="activity-avatar"><Icon size={14} /></div>
          <div className="activity-copy"><p>{item.summary || `${item.action} ${subject || ''}`}</p><small>{item.project?.name && <><Boxes size={11} />{item.project.name}<span className="activity-dot">·</span></>}{formatDistanceToNow(item.createdAt)}</small></div>
          <ArrowUpRight size={14} className="activity-arrow" />
        </div>
      })}
    </div>
  )
}
