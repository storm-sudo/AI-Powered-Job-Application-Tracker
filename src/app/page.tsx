'use client'

import { useEffect, useRef } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { animate, stagger } from 'animejs'
import {
  Zap,
  CheckCircle,
  TrendingUp,
  BrainCircuit,
  Calendar,
  Layers,
  ArrowRight,
  Shield,
  Star,
  Users,
  Sparkles
} from 'lucide-react'

export default function LandingPage() {
  const router = useRouter()
  const heroRef = useRef<HTMLDivElement>(null)
  const featuresRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (heroRef.current) {
      animate(heroRef.current.querySelectorAll('.anim-hero'), {
        opacity: [0, 1],
        translateY: [20, 0],
        delay: stagger(100),
        duration: 800,
        ease: 'outQuart',
      })
    }
  }, [])

  return (
    <div
      style={{
        minHeight: '100vh',
        background: 'var(--bg-primary)',
        color: 'var(--text-primary)',
        overflowX: 'hidden',
      }}
      className="gradient-bg"
    >
      {/* Header Navigation */}
      <header
        style={{
          borderBottom: '1px solid var(--border)',
          backdropFilter: 'blur(12px)',
          position: 'sticky',
          top: 0,
          zIndex: 100,
          background: 'rgba(13, 17, 23, 0.7)',
        }}
      >
        <div
          style={{
            maxWidth: 1200,
            margin: '0 auto',
            padding: '16px 24px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}>
            <div
              style={{
                width: 36,
                height: 36,
                borderRadius: 10,
                background: 'linear-gradient(135deg, #6366F1, #8B5CF6)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Zap size={18} color="white" fill="white" />
            </div>
            <span
              style={{
                fontSize: 20,
                fontWeight: 800,
                fontFamily: 'Plus Jakarta Sans, sans-serif',
                background: 'linear-gradient(135deg, #6366F1, #8B5CF6)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
              }}
            >
              JobTrackr
            </span>
          </div>

          <nav style={{ display: 'flex', alignItems: 'center', gap: 24, fontSize: 14, fontWeight: 600 }} className="landing-nav">
            <a href="#features" style={{ color: 'var(--text-secondary)' }} onMouseEnter={e => e.currentTarget.style.color = 'var(--text-primary)'} onMouseLeave={e => e.currentTarget.style.color = 'var(--text-secondary)'}>Features</a>
            <a href="#how-it-works" style={{ color: 'var(--text-secondary)' }} onMouseEnter={e => e.currentTarget.style.color = 'var(--text-primary)'} onMouseLeave={e => e.currentTarget.style.color = 'var(--text-secondary)'}>How it works</a>
            <a href="#stats" style={{ color: 'var(--text-secondary)' }} onMouseEnter={e => e.currentTarget.style.color = 'var(--text-primary)'} onMouseLeave={e => e.currentTarget.style.color = 'var(--text-secondary)'}>Metrics</a>
          </nav>

          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <Link href="/login" className="btn btn-ghost" style={{ padding: '8px 16px', fontSize: 13 }}>
              Sign In
            </Link>
            <Link href="/register" className="btn btn-primary" style={{ padding: '8px 18px', fontSize: 13, background: 'linear-gradient(135deg, #6366F1, #8B5CF6)' }}>
              Get Started
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section ref={heroRef} style={{ padding: '80px 24px', maxWidth: 1200, margin: '0 auto', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 24 }}>
        <div
          className="anim-hero"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            background: 'rgba(99, 102, 241, 0.08)',
            border: '1px solid rgba(99, 102, 241, 0.2)',
            padding: '6px 14px',
            borderRadius: 999,
            fontSize: 12,
            fontWeight: 700,
            color: '#6366F1',
            textTransform: 'uppercase',
            letterSpacing: '0.05em',
          }}
        >
          <Sparkles size={13} /> AI-Powered Career Co-Pilot
        </div>

        <h1
          className="anim-hero gradient-text"
          style={{
            fontSize: 'min(56px, 9vw)',
            fontWeight: 800,
            lineHeight: 1.1,
            maxWidth: 800,
            fontFamily: 'Plus Jakarta Sans, sans-serif',
            margin: '0 auto',
            letterSpacing: '-0.03em',
          }}
        >
          Track Job Applications &amp; Match Your Resume with AI
        </h1>

        <p
          className="anim-hero"
          style={{
            fontSize: 'min(18px, 4.5vw)',
            color: 'var(--text-secondary)',
            maxWidth: 620,
            lineHeight: 1.6,
            margin: '0 auto',
          }}
        >
          Organize your application pipeline, optimize your resume keywords for applicant tracking systems, generate cover letters, and prepare for interviews using Claude.
        </p>

        <div className="anim-hero" style={{ display: 'flex', gap: 16, marginTop: 8 }}>
          <Link href="/register" className="btn btn-primary" style={{ padding: '14px 28px', fontSize: 15, background: 'linear-gradient(135deg, #6366F1, #8B5CF6)', height: 48 }}>
            Start Tracking Free <ArrowRight size={16} />
          </Link>
          <Link href="/login" className="btn btn-ghost" style={{ padding: '14px 28px', fontSize: 15, height: 48 }}>
            Try Live Demo
          </Link>
        </div>

        {/* Visual Mockup */}
        <div
          className="anim-hero glass"
          style={{
            width: '100%',
            maxWidth: 1000,
            marginTop: 48,
            borderRadius: 'var(--radius-xl)',
            overflow: 'hidden',
            boxShadow: 'var(--shadow-lg), var(--shadow-glow)',
            border: '1px solid rgba(240, 246, 252, 0.1)',
            padding: 8,
            background: 'rgba(22, 27, 34, 0.6)',
          }}
        >
          <div style={{ background: '#0D1117', borderRadius: 'var(--radius-lg)', overflow: 'hidden', border: '1px solid rgba(240, 246, 252, 0.05)' }}>
            <div style={{ background: '#161B22', height: 40, borderBottom: '1px solid rgba(240, 246, 252, 0.05)', display: 'flex', alignItems: 'center', padding: '0 16px', gap: 6 }}>
              <div style={{ width: 10, height: 10, borderRadius: '50%', background: '#EF4444' }} />
              <div style={{ width: 10, height: 10, borderRadius: '50%', background: '#F59E0B' }} />
              <div style={{ width: 10, height: 10, borderRadius: '50%', background: '#10B981' }} />
              <div style={{ background: '#0D1117', height: 24, borderRadius: 6, flex: 0.6, margin: '0 auto', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, color: '#8B949E' }}>
                jobtrackr.dev/dashboard
              </div>
            </div>
            
            {/* Simulated Dashboard Screenshot */}
            <div style={{ padding: 24, textAlign: 'left', minHeight: 320, display: 'flex', flexDirection: 'column', gap: 20 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
                <div>
                  <div style={{ width: 120, height: 16, background: 'var(--border)', borderRadius: 4 }} />
                  <div style={{ width: 220, height: 12, background: 'var(--border)', borderRadius: 4, marginTop: 8 }} />
                </div>
                <div style={{ width: 100, height: 32, background: '#6366F1', borderRadius: 6 }} />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16 }}>
                {[1, 2, 3, 4].map(i => (
                  <div key={i} style={{ border: '1px solid var(--border)', borderRadius: 8, padding: 14, background: 'rgba(255,255,255,0.01)' }}>
                    <div style={{ width: 80, height: 10, background: 'var(--border)', borderRadius: 2 }} />
                    <div style={{ width: 50, height: 20, background: 'var(--border)', borderRadius: 4, marginTop: 8 }} />
                  </div>
                ))}
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '3fr 2fr', gap: 16 }}>
                <div style={{ border: '1px solid var(--border)', borderRadius: 8, height: 140, padding: 16 }}>
                  <div style={{ width: 140, height: 12, background: 'var(--border)', borderRadius: 4 }} />
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 16 }}>
                    {[1, 2].map(i => (
                      <div key={i} style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <div style={{ width: 180, height: 10, background: 'var(--border)', borderRadius: 2 }} />
                        <div style={{ width: 60, height: 10, background: 'var(--border)', borderRadius: 2 }} />
                      </div>
                    ))}
                  </div>
                </div>
                <div style={{ border: '1px solid var(--border)', borderRadius: 8, height: 140, display: 'flex', alignItems: 'center', padding: 16, gap: 16 }}>
                  <div style={{ width: 64, height: 64, borderRadius: '50%', border: '4px solid #10B981', borderTopColor: 'transparent', transform: 'rotate(45deg)' }} />
                  <div>
                    <div style={{ width: 100, height: 12, background: 'var(--border)', borderRadius: 4 }} />
                    <div style={{ width: 140, height: 8, background: 'var(--border)', borderRadius: 4, marginTop: 8 }} />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Core Features Section */}
      <section id="features" style={{ padding: '80px 24px', background: 'var(--bg-secondary)', borderTop: '1px solid var(--border)', borderBottom: '1px solid var(--border)' }}>
        <div style={{ maxWidth: 1200, margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: 56 }}>
            <h2 style={{ fontSize: 32, fontWeight: 800, fontFamily: 'Plus Jakarta Sans, sans-serif', color: '#E6EDF3' }}>Everything You Need to Land Your Next Role</h2>
            <p style={{ fontSize: 16, color: '#8B949E', marginTop: 10, maxWidth: 540, margin: '10px auto 0' }}>Powerful features engineered to streamline your job search and optimize your success rate.</p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 24 }}>
            {[
              { title: 'Interactive Kanban Board', desc: 'Drag-and-drop your applications through 8 status stages to stay organized.', icon: Layers },
              { title: 'AI Fit Scoring & Keywords', desc: 'Compare your resume with job descriptions and get a match score and key phrases.', icon: BrainCircuit },
              { title: 'Interview Predictor', desc: 'Prepare for custom technical, system design, and cultural interview questions.', icon: Star },
              { title: 'Follow-up Email Reminders', desc: 'Receive automated reminders via email so you never miss deadline dates.', icon: Calendar },
              { title: 'Analytics & Chart Reports', desc: 'Visualize your applications over time, fit distributions, and conversion rates.', icon: TrendingUp },
              { title: 'Security & Control', desc: 'Secure credential hashing, OAuth authentication, and complete data exports.', icon: Shield },
            ].map((f, i) => (
              <div key={i} className="glass" style={{ padding: 28, display: 'flex', flexDirection: 'column', gap: 14, background: 'rgba(13, 17, 23, 0.4)' }}>
                <div style={{ width: 44, height: 44, borderRadius: 10, background: 'rgba(99,102,241,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#6366F1' }}>
                  <f.icon size={20} />
                </div>
                <div>
                  <h3 style={{ fontSize: 17, fontWeight: 700, color: '#E6EDF3', margin: 0 }}>{f.title}</h3>
                  <p style={{ fontSize: 14, color: '#8B949E', marginTop: 8, lineHeight: 1.6 }}>{f.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Metrics Section */}
      <section id="stats" style={{ padding: '80px 24px', maxWidth: 1200, margin: '0 auto', textAlign: 'center' }}>
        <div style={{ display: 'flex', justifyContent: 'space-around', flexWrap: 'wrap', gap: 40 }}>
          {[
            { label: 'Applications Tracked', val: '12,000+' },
            { label: 'AI Matches Analyzed', val: '45,000+' },
            { label: 'Avg Interview Rate Increase', val: '38%' },
            { label: 'System Uptime', val: '99.9%' },
          ].map((s, i) => (
            <div key={i} style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <span style={{ fontSize: 'min(44px, 10vw)', fontWeight: 800, color: '#6366F1', fontFamily: 'Plus Jakarta Sans' }}>{s.val}</span>
              <span style={{ fontSize: 14, color: '#8B949E', fontWeight: 600 }}>{s.label}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer style={{ borderTop: '1px solid var(--border)', padding: '40px 24px', background: '#090D13' }}>
        <div style={{ maxWidth: 1200, margin: '0 auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 16 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div style={{ width: 28, height: 28, borderRadius: 8, background: '#6366F1', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Zap size={14} color="white" fill="white" />
            </div>
            <span style={{ fontSize: 16, fontWeight: 800, color: '#E6EDF3', fontFamily: 'Plus Jakarta Sans' }}>JobTrackr</span>
          </div>
          <p style={{ fontSize: 13, color: '#8B949E', margin: 0 }}>
            &copy; {new Date().getFullYear()} JobTrackr. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  )
}
