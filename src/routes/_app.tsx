import { useState, useEffect } from 'react'
import { Outlet, createFileRoute, useLocation, useNavigate } from '@tanstack/react-router'
import { Button } from 'animal-island-ui'
import { useData } from '#/lib/store'
import { UserSelector } from '#/components/UserSelector'

export const Route = createFileRoute('/_app')({
  component: AppLayout,
})

const NAV = [
  { key: '/', label: '首页', icon: '🏠' },
  { key: '/tasks', label: '任务', icon: '📋' },
  { key: '/check-in', label: '打卡', icon: '✅' },
  { key: '/achievements', label: '成就', icon: '🏆' },
]

function AppLayout() {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const { ready, currentUserId, profiles } = useData()
  const [mounted, setMounted] = useState(false)
  const [showSwitcher, setShowSwitcher] = useState(false)
  useEffect(() => { setMounted(true) }, [])

  if (!mounted || !ready) {
    return (
      <div style={{
        minHeight: '100vh', background: '#f8f8f0',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
      }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: 48, marginBottom: 12 }}>🏝️</div>
          <p style={{ fontSize: 14, color: '#9f927d' }}>加载中…</p>
        </div>
      </div>
    )
  }

  // Show user selector if no user is selected
  if (!currentUserId) {
    return <UserSelector />
  }

  const currentUser = profiles.find(p => p.id === currentUserId)

  return (
    <div style={{ minHeight: '100vh', display: 'flex', justifyContent: 'center' }}>
      {/* Left sidebar nav */}
      <div style={{
        position: 'sticky', top: 0, height: '100vh',
        display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
        gap: 24, marginRight: 44,
      }}>
          {NAV.map(t => {
            const active = pathname === '/' ? t.key === '/' : pathname.startsWith(t.key) && t.key !== '/'
            return (
              <Button
                key={t.key}
                type={active ? 'primary' : 'text'}
                onClick={() => navigate({ to: t.key })}
                style={{
                  width: 100, padding: '14px 8px',
                  display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4,
                  borderRadius: 12, fontSize: 14, boxSizing: 'border-box',
                }}
              >
                <span style={{
                  width: '100%', textAlign: 'center',
                  fontSize: 20, filter: active ? 'none' : 'grayscale(0.5)', transition: 'filter 0.2s ease',
                }}>{t.icon}</span>
                <span style={{ width: '100%', textAlign: 'center' }}>{t.label}</span>
              </Button>
            )
          })}
      </div>

      {/* Main content */}
      <div style={{ flex: '0 1 720px', minHeight: '100vh' }}>
      {/* User switcher button */}
      {currentUser && (
        <button
          onClick={() => setShowSwitcher(true)}
          style={{
            position: 'fixed', top: 12, right: 12, zIndex: 60,
            width: 40, height: 40, borderRadius: '50%',
            background: `${currentUser.color}33`, border: `2px solid ${currentUser.color}`,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 20, cursor: 'pointer', boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
          }}
          title="切换用户"
        >
          {currentUser.avatar}
        </button>
      )}

      {/* User switcher overlay */}
      {showSwitcher && (
        <div style={{
          position: 'fixed', inset: 0, zIndex: 100,
          background: 'rgba(0,0,0,0.3)', backdropFilter: 'blur(4px)',
        }}>
          <div style={{
            position: 'absolute', inset: 0,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <div style={{
              background: '#fff', borderRadius: 24, padding: '32px 24px',
              maxWidth: 500, width: '90%', maxHeight: '80vh', overflow: 'auto',
              boxShadow: '0 20px 60px rgba(0,0,0,0.15)',
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
                <h2 style={{ fontSize: 18, fontWeight: 800, color: '#794f27', margin: 0 }}>切换用户</h2>
                <button
                  onClick={() => setShowSwitcher(false)}
                  style={{
                    width: 32, height: 32, borderRadius: '50%', border: 'none',
                    background: 'rgba(0,0,0,0.06)', fontSize: 16, cursor: 'pointer',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                  }}
                >
                  ×
                </button>
              </div>
              <UserSelector onClose={() => setShowSwitcher(false)} />
            </div>
          </div>
        </div>
      )}

      <Outlet />
      </div>
    </div>
  )
}
