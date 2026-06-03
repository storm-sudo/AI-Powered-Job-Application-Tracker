'use client'

import { useState, useRef, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { signIn } from 'next-auth/react'
import { Eye, EyeOff, Zap, Check, X } from 'lucide-react'
import { animate, stagger } from 'animejs'
import { registerSchema } from '@/schemas/application'
import { toast } from 'sonner'

function PasswordRule({ met, text }: { met: boolean; text: string }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: met ? '#10B981' : '#8B949E' }}>
      {met ? <Check size={12} /> : <X size={12} />}
      {text}
    </div>
  )
}

export default function RegisterPage() {
  const router = useRouter()
  const containerRef = useRef<HTMLDivElement>(null)
  const [form, setForm] = useState({ name: '', email: '', password: '', confirmPassword: '' })
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})

  const pwRules = [
    { met: form.password.length >= 8, text: 'At least 8 characters' },
    { met: /[A-Z]/.test(form.password), text: 'One uppercase letter' },
    { met: /[0-9]/.test(form.password), text: 'One number' },
  ]

  useEffect(() => {
    if (containerRef.current) {
      animate(containerRef.current.querySelectorAll('.anim-item'), {
        opacity: [0, 1],
        translateY: [20, 0],
        delay: stagger(60),
        duration: 500,
        ease: 'outQuart',
      })
    }
  }, [])

  function handleChange(field: string, value: string) {
    setForm(f => ({ ...f, [field]: value }))
    setErrors(e => ({ ...e, [field]: '' }))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const result = registerSchema.safeParse(form)
    if (!result.success) {
      const errs: Record<string, string> = {}
      result.error.issues.forEach(err => {
        if (err.path[0]) errs[err.path[0] as string] = err.message
      })
      setErrors(errs)
      return
    }

    setLoading(true)
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(result.data),
      })
      const data = await res.json()

      if (!res.ok) {
        toast.error(data.error ?? 'Registration failed')
        return
      }

      toast.success('Account created! Signing you in...')
      await signIn('credentials', { email: form.email, password: form.password, callbackUrl: '/dashboard' })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div
      style={{
        minHeight: '100vh',
        background: 'radial-gradient(ellipse 80% 50% at 50% -20%, rgba(99,102,241,0.12) 0%, transparent 60%), #0D1117',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '24px',
      }}
    >
      <div ref={containerRef} style={{ width: '100%', maxWidth: 440 }}>
        <div className="anim-item" style={{ textAlign: 'center', marginBottom: 32 }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
            <div style={{ width: 40, height: 40, borderRadius: 12, background: 'linear-gradient(135deg, #6366F1, #8B5CF6)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Zap size={20} color="white" fill="white" />
            </div>
            <span style={{ fontSize: 22, fontWeight: 800, fontFamily: 'Plus Jakarta Sans, sans-serif', background: 'linear-gradient(135deg, #6366F1, #8B5CF6)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
              JobTrackr
            </span>
          </div>
          <h1 style={{ fontSize: 24, fontWeight: 700, color: '#E6EDF3', margin: 0 }}>Create your account</h1>
          <p style={{ fontSize: 14, color: '#8B949E', marginTop: 6 }}>Start tracking your job search for free</p>
        </div>

        <div className="anim-item glass" style={{ padding: 32 }}>
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div>
              <label style={{ fontSize: 13, fontWeight: 600, color: '#8B949E', display: 'block', marginBottom: 6 }}>Full Name</label>
              <input type="text" value={form.name} onChange={e => handleChange('name', e.target.value)} placeholder="Shahebaaz Kazi" className="input-base" required />
              {errors.name && <p style={{ color: '#EF4444', fontSize: 12, marginTop: 4 }}>{errors.name}</p>}
            </div>

            <div>
              <label style={{ fontSize: 13, fontWeight: 600, color: '#8B949E', display: 'block', marginBottom: 6 }}>Email</label>
              <input type="email" value={form.email} onChange={e => handleChange('email', e.target.value)} placeholder="you@example.com" className="input-base" required />
              {errors.email && <p style={{ color: '#EF4444', fontSize: 12, marginTop: 4 }}>{errors.email}</p>}
            </div>

            <div>
              <label style={{ fontSize: 13, fontWeight: 600, color: '#8B949E', display: 'block', marginBottom: 6 }}>Password</label>
              <div style={{ position: 'relative' }}>
                <input type={showPassword ? 'text' : 'password'} value={form.password} onChange={e => handleChange('password', e.target.value)} placeholder="••••••••" className="input-base" required style={{ paddingRight: 44 }} />
                <button type="button" onClick={() => setShowPassword(s => !s)} style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: '#8B949E', cursor: 'pointer', display: 'flex' }} aria-label="Toggle password">
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {form.password && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 4, marginTop: 8 }}>
                  {pwRules.map(r => <PasswordRule key={r.text} {...r} />)}
                </div>
              )}
              {errors.password && <p style={{ color: '#EF4444', fontSize: 12, marginTop: 4 }}>{errors.password}</p>}
            </div>

            <div>
              <label style={{ fontSize: 13, fontWeight: 600, color: '#8B949E', display: 'block', marginBottom: 6 }}>Confirm Password</label>
              <input type="password" value={form.confirmPassword} onChange={e => handleChange('confirmPassword', e.target.value)} placeholder="••••••••" className="input-base" required />
              {errors.confirmPassword && <p style={{ color: '#EF4444', fontSize: 12, marginTop: 4 }}>{errors.confirmPassword}</p>}
            </div>

            <button type="submit" className="btn btn-primary" disabled={loading} style={{ width: '100%', height: 44, marginTop: 4 }}>
              {loading ? (
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" style={{ animation: 'spin 0.8s linear infinite' }}>
                  <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
                  <circle cx="12" cy="12" r="9" stroke="rgba(255,255,255,0.3)" strokeWidth="2" />
                  <path d="M12 3a9 9 0 0 1 9 9" stroke="white" strokeWidth="2" strokeLinecap="round" />
                </svg>
              ) : 'Create Account'}
            </button>
          </form>
        </div>

        <p className="anim-item" style={{ textAlign: 'center', fontSize: 14, color: '#8B949E', marginTop: 20 }}>
          Already have an account?{' '}
          <Link href="/login" style={{ color: '#6366F1', fontWeight: 600 }}>Sign in</Link>
        </p>
      </div>
    </div>
  )
}
