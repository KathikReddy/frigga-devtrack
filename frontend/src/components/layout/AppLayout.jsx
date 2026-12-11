import { useState } from 'react'
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import {
  Activity, Bell, Boxes, ChevronDown, CircleHelp, LayoutDashboard,
  ListTodo, LogOut, Menu, Moon, Plus, Search, Sun, X,
} from 'lucide-react'
import { useAuth } from '../../features/auth/AuthContext'
import { useTheme } from '../../features/theme/ThemeContext'

const links = [
  { to: '/', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/projects', label: 'Projects', icon: Boxes },
  { to: '/issues', label: 'Issues', icon: ListTodo },
  { to: '/board', label: 'Kanban board', icon: ListTodo },
]

const titles = {
  '/': ['Overview', 'Here’s what’s happening across your workspace.'],
  '/projects': ['Projects', 'Organize your work and keep teams moving.'],
  '/issues': ['Issues', 'Track and prioritize work across projects.'],
  '/board': ['Kanban board', 'Move issues through your team’s workflow.'],
}

export default function AppLayout() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)
  const { user, logout } = useAuth()
  const { theme, toggleTheme } = useTheme()
  const location = useLocation()
  const navigate = useNavigate()
  const titleInfo = location.pathname.startsWith('/projects/')
    ? ['Project details', 'Project overview and linked issues.']
    : titles[location.pathname] || titles['/']

  function signOut() {
    logout()
    navigate('/login', { replace: true })
  }

  return (
    <div className="app-shell">
      {menuOpen && <button className="mobile-scrim" aria-label="Close navigation" onClick={() => setMenuOpen(false)} />}
      <aside className={`sidebar ${menuOpen ? 'sidebar-open' : ''}`}>
        <div className="brand"><div className="brand-mark">D</div><span>devtrack</span><button className="icon-button mobile-close" onClick={() => setMenuOpen(false)} aria-label="Close menu"><X size={18} /></button></div>
        <div className="workspace-switcher">
          <div className="workspace-avatar">W</div><div className="workspace-copy"><strong>Workspace</strong><small>Personal space</small></div><ChevronDown size={15} />
        </div>
        <button className="sidebar-create" onClick={() => navigate('/projects', { state: { create: true } })}><Plus size={16} />Create new</button>
        <nav className="primary-nav" aria-label="Main navigation">
          <p className="nav-heading">WORKSPACE</p>
          {links.map(({ to, label, icon: Icon, end }) => (
            <NavLink key={to} to={to} end={end} onClick={() => setMenuOpen(false)} className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              <Icon size={18} strokeWidth={1.8} /><span>{label}</span>
              {to === '/issues' && <span className="nav-count">All</span>}
            </NavLink>
          ))}
          <p className="nav-heading nav-heading-spaced">PERSONAL</p>
          <NavLink to="/activity" className="nav-link" onClick={(event) => { event.preventDefault(); navigate('/'); setMenuOpen(false) }}><Activity size={18} strokeWidth={1.8} /><span>Activity</span></NavLink>
        </nav>
        <div className="sidebar-bottom">
          <div className="storage-card"><div className="storage-icon"><CircleHelp size={17} /></div><div><strong>Need a hand?</strong><small>Check the getting started guide</small></div></div>
          <div className="sidebar-profile">
            <div className="avatar">{user?.name?.slice(0, 1).toUpperCase() || 'U'}</div>
            <div className="profile-copy"><strong>{user?.name}</strong><small>{user?.email}</small></div>
            <button className="icon-button" aria-label="Open profile menu" onClick={() => setProfileOpen((open) => !open)}><ChevronDown size={16} /></button>
            {profileOpen && <div className="profile-menu"><button onClick={toggleTheme}>{theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}{theme === 'dark' ? 'Light theme' : 'Dark theme'}</button><button onClick={signOut}><LogOut size={16} />Sign out</button></div>}
          </div>
        </div>
      </aside>
      <section className="main-column">
        <header className="topbar">
          <button className="icon-button mobile-menu" onClick={() => setMenuOpen(true)} aria-label="Open menu"><Menu size={20} /></button>
          <div className="breadcrumbs"><span>Workspace</span><span className="crumb-slash">/</span><strong>{titleInfo[0]}</strong></div>
          <div className="topbar-actions">
            <button className="search-trigger" onClick={() => navigate('/issues')}><Search size={16} /><span>Quick search</span><kbd>⌘ K</kbd></button>
            <button className="icon-button theme-toggle" aria-label="Toggle theme" onClick={toggleTheme}>{theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}</button>
            <button className="icon-button notification-button" aria-label="Notifications"><Bell size={18} /><i /></button>
            <div className="topbar-avatar">{user?.name?.slice(0, 1).toUpperCase() || 'U'}</div>
          </div>
        </header>
        <main className="page-content">
          <div className="page-heading"><div><p className="eyebrow">YOUR WORKSPACE</p><h1>{titleInfo[0]}</h1><p className="page-description">{titleInfo[1]}</p></div><div className="page-heading-actions">{location.pathname === '/projects' && <button className="button button-primary" onClick={() => window.dispatchEvent(new Event('devtrack:create-project'))}><Plus size={17} />New project</button>}</div></div>
          <Outlet />
        </main>
      </section>
    </div>
  )
}
