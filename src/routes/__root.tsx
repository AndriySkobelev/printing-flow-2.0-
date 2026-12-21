import {
  HeadContent,
  Scripts,
  createRootRouteWithContext,
  useRouter
} from '@tanstack/react-router'
import { useEffect } from 'react'
import { useTranslation } from 'react-i18next'
// Every route shares one static shell. A stylesheet of a single route would be
// missing from its <head> and break hydration, so all of them load here.
import 'rc-image/assets/index.css'
import 'simple-table-core/styles.css'
import appCss from '../styles.css?url'
import { type QueryClient } from '@tanstack/react-query'
import { type ConvexReactClient } from 'convex/react'
import { Toaster } from '@/components/ui/sonner'
import { setSSRLanguage } from '@/lib/i18n'
import { AuthPropsType } from '@/contexts/auth';

import TanStackQueryDevtools from '../integrations/tanstack-query/devtools'
import StoreDevtools from '../lib/demo-store-devtools'
import { TanStackDevtools } from '@tanstack/react-devtools'
import { TanStackRouterDevtoolsPanel } from '@tanstack/react-router-devtools'

interface MyRouterContext {
  auth: AuthPropsType | null
  queryClient: QueryClient
  convexClient: ConvexReactClient
}

export const Route = createRootRouteWithContext<MyRouterContext>()({
  beforeLoad: async ({ context }) => {
    await setSSRLanguage();
  },
  head: () => ({
    meta: [
      {
        charSet: 'utf-8',
      },
      {
        name: 'viewport',
        // Android then lays the page out above the keyboard instead of panning it on every focus.
        content: 'width=device-width, initial-scale=1, interactive-widget=resizes-content',
      },
      { name: 'theme-color', content: '#021b33' },
      { name: 'mobile-web-app-capable', content: 'yes' },
      { name: 'apple-mobile-web-app-capable', content: 'yes' },
      { name: 'apple-mobile-web-app-title', content: 'LiubeGolube Production' },
      { name: 'apple-mobile-web-app-status-bar-style', content: 'default' },
      {
        title: 'Виробниництво',
      },
    ],
    links: [
      {
        rel: 'stylesheet',
        href: appCss,
      },
      // {
      //   rel: 'icon',
      //   href: '/favicon.ico?v=3',
      // },
      {
        rel: 'icon',
        href: '/logo.svg?v=4',
        type: 'image/svg+xml',
      },
      { rel: 'manifest', href: '/manifest.json' },
      { rel: 'apple-touch-icon', href: '/apple-touch-icon.png' },
    ],
  }),
  shellComponent: RootDocument,
})

function RootDocument({ children }: { children: React.ReactNode }) {
  const { i18n } = useTranslation()
  const router = useRouter();

  useEffect(() => {
    if (import.meta.env.PROD && 'serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js')
  }, [])

  // The static shell is built with the default language, not the user's.
  useEffect(() => {
    document.documentElement.lang = i18n.language === 'ua' ? 'uk' : i18n.language
  }, [i18n.language])

  useEffect(() => {
    const handler = () => {
      router.invalidate()
    }
    i18n.on("languageChanged", handler)
    return () => {
      i18n.off("languageChanged", handler)
    }
  }, [router])
  return (
    <html lang={i18n.language} suppressHydrationWarning>
      <head>
        <HeadContent />
        <link rel="preconnect" href="https://fonts.googleapis.com"/>
        <link rel="preconnect" href="https://fonts.gstatic.com"/>
        <link href="https://fonts.googleapis.com/css2?family=Google+Sans:ital,opsz,wght@0,17..18,400..700;1,17..18,400..700&display=swap" rel="stylesheet"/>
      </head>
      <body>
        <Toaster />
        {children}
        {/* <TanStackDevtools
          config={{
            position: 'bottom-right',
          }}
          plugins={[
            {
              name: 'Tanstack Router',
              render: <TanStackRouterDevtoolsPanel />,
            },
            TanStackQueryDevtools,
            StoreDevtools,
          ]}
        /> */}
        <Scripts />
      </body>
    </html>
  )
}
