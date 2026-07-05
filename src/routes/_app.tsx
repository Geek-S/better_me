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
  const { ready, currentUserId } = useData()
  const [mounted, setMounted] = useState(false)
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
      <Outlet />
      </div>
    </div>
  )
}
