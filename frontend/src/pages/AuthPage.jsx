import { useState } from 'react'
import { ArrowRight, Eye, EyeOff, Layers3, LockKeyhole, Mail, UserRound } from 'lucide-react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { useAuth } from '../features/auth/AuthContext'
import { getApiError } from '../services/api'

export default function AuthPage({ mode }) {
  const isRegister = mode === 'register'
  const { login, register } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [values, setValues] = useState({ name: '', email: '', password: '' })
  const [errors, setErrors] = useState({})
  const [showPassword, setShowPassword] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  function update(event) {
    setValues((current) => ({ ...current, [event.target.name]: event.target.value }))
    setErrors((current) => ({ ...current, [event.target.name]: '' }))
  }

  function validate() {
    const next = {}
    if (isRegister && !values.name.trim()) next.name = 'Enter your name.'
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) next.email = 'Enter a valid email address.'
    if (values.password.length < 8) next.password = 'Use at least 8 characters.'
    setErrors(next)
    return Object.keys(next).length === 0
  }

  async function submit(event) {
    event.preventDefault()
    if (!validate()) return
    setSubmitting(true)
    try {
      if (isRegister) await register({ name: values.name.trim(), email: values.email.trim(), password: values.password })
      else await login({ email: values.email.trim(), password: values.password })
      toast.success(isRegister ? 'Your account is ready.' : 'Welcome back.')
      navigate(location.state?.from?.pathname || '/', { replace: true })
    } catch (error) {
      toast.error(getApiError(error))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-brand"><div className="brand-mark">D</div><span>devtrack</span></div>
      <div className="auth-card">
        <div className="auth-icon"><Layers3 size={22} /></div>
        <p className="eyebrow">YOUR WORK, IN FLOW</p>
        <h1>{isRegister ? 'Create your account' : 'Welcome back'}</h1>
        <p className="auth-subtitle">{isRegister ? 'Start organizing projects and shipping great work.' : 'Sign in to pick up where you left off.'}</p>
        <form className="auth-form" onSubmit={submit} noValidate>
          {isRegister && <label className="field"><span>Your name</span><div className={`input-wrap ${errors.name ? 'input-error' : ''}`}><UserRound size={17} /><input name="name" autoComplete="name" placeholder="Alex Morgan" value={values.name} onChange={update} /></div>{errors.name && <small className="field-error">{errors.name}</small>}</label>}
          <label className="field"><span>Email address</span><div className={`input-wrap ${errors.email ? 'input-error' : ''}`}><Mail size={17} /><input name="email" type="email" autoComplete="email" placeholder="you@company.com" value={values.email} onChange={update} /></div>{errors.email && <small className="field-error">{errors.email}</small>}</label>
          <label className="field"><span>Password</span><div className={`input-wrap ${errors.password ? 'input-error' : ''}`}><LockKeyhole size={17} /><input name="password" type={showPassword ? 'text' : 'password'} autoComplete={isRegister ? 'new-password' : 'current-password'} placeholder="At least 8 characters" value={values.password} onChange={update} /><button className="password-toggle" type="button" onClick={() => setShowPassword((show) => !show)} aria-label={showPassword ? 'Hide password' : 'Show password'}>{showPassword ? <EyeOff size={17} /> : <Eye size={17} />}</button></div>{errors.password && <small className="field-error">{errors.password}</small>}</label>
          <button className="button button-primary auth-submit" disabled={submitting}>{submitting ? <span className="spinner spinner-small" /> : <>{isRegister ? 'Create account' : 'Sign in'}<ArrowRight size={17} /></>}</button>
        </form>
        <p className="auth-switch">{isRegister ? 'Already have an account?' : 'New to DevTrack?'} <Link to={isRegister ? '/login' : '/register'}>{isRegister ? 'Sign in' : 'Create an account'}</Link></p>
      </div>
      <p className="auth-footnote">A calmer way to move work forward.</p>
    </div>
  )
}
