import { useState, useEffect } from 'react'
import { HeadContent, Scripts, createRootRoute } from '@tanstack/react-router'
import { TanStackRouterDevtoolsPanel } from '@tanstack/react-router-devtools'
import { TanStackDevtools } from '@tanstack/react-devtools'
import { DataProvider } from '#/lib/store'

import aiCss from 'animal-island-ui/style?url'
import appCss from '../styles.css?url'

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: 'utf-8' },
      { name: 'viewport', content: 'width=device-width, initial-scale=1, viewport-fit=cover' },
      { title: '动物岛屿 · 打卡任务' },
    ],
    links: [
      { rel: 'stylesheet', href: aiCss },
      { rel: 'stylesheet', href: appCss },
    ],
  }),
  shellComponent: RootDocument,
})

function ClientOnly({ children, fallback }: { children: React.ReactNode; fallback?: React.ReactNode }) {
  const [mounted, setMounted] = useState(false)
  useEffect(() => { setMounted(true) }, [])
  return mounted ? <>{children}</> : <>{fallback}</>
}

function RootDocument({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN" suppressHydrationWarning>
      <head>
        <HeadContent />
      </head>
      <body style={{ background: '#f8f8f0', minHeight: '100vh' }}>
        <ClientOnly fallback={<div style={{ minHeight: '100vh', background: '#f8f8f0' }} />}>
          <DataProvider>
            {children}
          </DataProvider>
        </ClientOnly>
        <TanStackDevtools
          config={{ position: 'bottom-right' }}
          plugins={[{ name: 'Router', render: <TanStackRouterDevtoolsPanel /> }]}
        />
        <Scripts />
      </body>
    </html>
  )
}
