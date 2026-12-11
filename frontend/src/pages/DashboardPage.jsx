import { useCallback, useEffect, useState } from 'react'
import { AlertCircle, ArrowRight, Boxes, CalendarClock, CircleCheck, ListTodo } from 'lucide-react'
import { Link } from 'react-router-dom'
import {
  Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer,
  Tooltip, XAxis, YAxis,
} from 'recharts'
import { dashboardApi, getApiError, issueApi } from '../services/api'
import { LoadingState, ErrorState, EmptyState } from '../components/ui/Feedback'
import ActivityFeed from '../components/dashboard/ActivityFeed'
import { formatDate } from '../utils/date'

const STATUS_COLORS = ['#8c86ee', '#5f7de8', '#e3a34e', '#38ad80']
const PRIORITY_COLORS = ['#8d96a6', '#5e9fe0', '#e5a545', '#dc6975']

function ChartTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null
  return <div className="chart-tooltip"><strong>{label || payload[0].name}</strong><span>{payload[0].value} issues</span></div>
}

export default function DashboardPage() {
  const [dashboard, setDashboard] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  const loadDashboard = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const [{ data: dashboardResponse }, overdueCounts] = await Promise.all([
        dashboardApi.get(),
        Promise.all(['To Do', 'In Progress', 'Testing'].map((status) => issueApi.list({
          status,
          dueBefore: new Date().toISOString(),
          page: 1,
          limit: 1,
        }))),
      ])
      const overdueCount = overdueCounts.reduce((total, response) => total + response.data.pagination.total, 0)
      setDashboard({ ...dashboardResponse.data, overdueCount })
    } catch (requestError) {
      setError(getApiError(requestError))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { loadDashboard() }, [loadDashboard])

  if (loading) return <LoadingState label="Loading your dashboard…" />
  if (error) return <ErrorState message={error} onRetry={loadDashboard} />

  const byStatus = dashboard?.byStatus || {}
  const byPriority = dashboard?.byPriority || {}
  const statusData = Object.entries(byStatus).map(([name, value]) => ({ name, value }))
  const priorityData = Object.entries(byPriority).map(([name, value]) => ({ name, value }))
  const openCount = (byStatus['To Do'] || 0) + (byStatus['In Progress'] || 0) + (byStatus.Testing || 0)
  const completed = byStatus.Completed || 0

  return (
    <div className="dashboard-page">
      <section className="stats-grid">
        <StatCard icon={Boxes} label="Total projects" value={dashboard?.projectCount ?? 0} note="Across your workspace" tone="purple" />
        <StatCard icon={ListTodo} label="Total issues" value={dashboard?.issueCount ?? 0} note={`${openCount} still in progress`} tone="blue" />
        <StatCard icon={CircleCheck} label="Completed" value={completed} note={dashboard?.issueCount ? `${Math.round((completed / dashboard.issueCount) * 100)}% of all issues` : 'No issues yet'} tone="green" />
        <StatCard icon={CalendarClock} label="Overdue" value={dashboard?.overdueCount ?? 0} note="Need your attention" tone="orange" />
      </section>

      <section className="charts-grid">
        <div className="panel chart-panel">
          <div className="panel-heading"><div><h2>Issues by status</h2><p>Current workflow distribution</p></div><span className="panel-icon purple-panel-icon"><ListTodo size={16} /></span></div>
          {dashboard?.issueCount ? <div className="chart-box"><ResponsiveContainer width="100%" height="100%"><BarChart data={statusData} margin={{ top: 10, right: 12, left: -20, bottom: 0 }}><CartesianGrid stroke="var(--line)" strokeDasharray="3 4" vertical={false} /><XAxis dataKey="name" tick={{ fill: 'var(--muted)', fontSize: 10 }} axisLine={false} tickLine={false} interval={0} /><YAxis allowDecimals={false} tick={{ fill: 'var(--muted)', fontSize: 10 }} axisLine={false} tickLine={false} /><Tooltip content={<ChartTooltip />} cursor={{ fill: 'var(--surface-muted)' }} /><Bar dataKey="value" radius={[5, 5, 0, 0]} maxBarSize={38}>{statusData.map((item, index) => <Cell key={item.name} fill={STATUS_COLORS[index % STATUS_COLORS.length]} />)}</Bar></BarChart></ResponsiveContainer></div> : <div className="chart-empty">Create issues to see status distribution.</div>}
        </div>
        <div className="panel chart-panel priority-panel">
          <div className="panel-heading"><div><h2>Priority overview</h2><p>Issues grouped by priority</p></div><span className="panel-icon orange-panel-icon"><AlertCircle size={16} /></span></div>
          {dashboard?.issueCount ? <div className="priority-chart-wrap"><div className="donut-chart"><ResponsiveContainer width="100%" height="100%"><PieChart><Pie data={priorityData} dataKey="value" nameKey="name" innerRadius="66%" outerRadius="88%" paddingAngle={4} stroke="none">{priorityData.map((item, index) => <Cell key={item.name} fill={PRIORITY_COLORS[index % PRIORITY_COLORS.length]} />)}</Pie><Tooltip content={<ChartTooltip />} /></PieChart></ResponsiveContainer><div className="donut-center"><strong>{dashboard.issueCount}</strong><small>Issues</small></div></div><div className="chart-legend">{priorityData.map((item, index) => <div key={item.name}><i style={{ background: PRIORITY_COLORS[index % PRIORITY_COLORS.length] }} /><span>{item.name}</span><strong>{item.value}</strong></div>)}</div></div> : <div className="chart-empty">Priorities will show once you have issues.</div>}
        </div>
      </section>

      <section className="dashboard-lower-grid">
        <div className="panel data-panel">
          <div className="panel-heading"><div><h2>Overdue issues</h2><p>Tasks that are past their due date</p></div><Link to="/issues?overdue=true" className="text-link">View all <ArrowRight size={14} /></Link></div>
          {dashboard?.overdueIssues?.length ? <div className="overdue-list">{dashboard.overdueIssues.map((issue) => <Link className="overdue-row" to="/issues" key={issue._id}><span className="issue-priority-mark" /><span className="overdue-copy"><strong>{issue.title}</strong><small>{issue.project?.name || 'Project'} · Due {formatDate(issue.dueDate)}</small></span><span className="priority-pill priority-critical">{issue.priority}</span></Link>)}</div> : <EmptyState title="All caught up" description="No overdue issues in your projects." />}
        </div>
        <div className="panel data-panel activity-panel">
          <div className="panel-heading"><div><h2>Recent activity</h2><p>Latest updates in your workspace</p></div><span className="panel-icon blue-panel-icon"><CalendarClock size={16} /></span></div>
          <ActivityFeed items={dashboard?.recentActivity || []} />
        </div>
      </section>
    </div>
  )
}

function StatCard({ icon: Icon, label, value, note, tone }) {
  return <article className="panel stat-card"><div className={`stat-icon ${tone}`}><Icon size={18} /></div><p className="stat-label">{label}</p><strong className="stat-value">{value}</strong><span className="stat-note">{note}</span></article>
}
