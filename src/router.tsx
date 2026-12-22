import { ErrorComponent, createRouter } from '@tanstack/react-router'
import { ConvexAuthProvider } from "@convex-dev/auth/react";
import {
  MutationCache,
  QueryClient,
} from '@tanstack/react-query'
import { setupRouterSsrQueryIntegration } from '@tanstack/react-router-ssr-query'
import { ConvexQueryClient } from '@convex-dev/react-query'
import { ConvexProvider } from 'convex/react'
import { toast } from 'sonner'
import '@/lib/i18n';
// Import the generated route tree
import { routeTree } from './routeTree.gen'
import { ContextDialogComponent } from './contexts/dialog'
import { ContextDrawerComponent } from './contexts/drawer'
import { AuthProvider } from './contexts/auth';
import { Spinner } from './components/ui/spinner';
import { LogoLoader } from './components/logo-loader';

// Create a new router instance
export const getRouter = () => {
  const CONVEX_URL = (import.meta as any).env.VITE_CONVEX_URL!
  if (!CONVEX_URL) {
    console.error('missing envar CONVEX_URL')
  }
  const convexQueryClient = new ConvexQueryClient(CONVEX_URL)

  const queryClient: QueryClient = new QueryClient({
    defaultOptions: {
      queries: {
        queryKeyHashFn: convexQueryClient.hashFn(),
        queryFn: convexQueryClient.queryFn(),
      },
    },
    mutationCache: new MutationCache({
      onError: (error) => {
        toast(error.message, { className: 'bg-red-500 text-white' })
      },
    }),
  })
  convexQueryClient.connect(queryClient)
  const router = createRouter({
    routeTree,
    defaultPreload: 'intent',
    defaultErrorComponent: ErrorComponent,
    defaultNotFoundComponent: () => <div>Not Found</div>,
    // Also wraps every route in Suspense: anything that suspends shows this
    // inside the layout instead of blanking the app.
    // Directly in body it is the static shell shown at start-up, which has no
    // layout to fill and gets the logo instead of the spinner.
    defaultPendingComponent: () => (
      <div className="flex h-full items-center justify-center [body>&]:h-screen">
        <Spinner className="h-5 w-5 [body>*>&]:hidden" />
        <LogoLoader className="hidden [body>*>&]:block" />
      </div>
    ),
    context: {
      queryClient,
      auth: undefined!,
      convexClient: convexQueryClient.convexClient,
    },
    Wrap: ({ children }) => (
      <ConvexAuthProvider client={convexQueryClient.convexClient}>
        <ConvexProvider client={convexQueryClient.convexClient}>
          <AuthProvider>
            <ContextDialogComponent>
              <ContextDrawerComponent>
                {children}
              </ContextDrawerComponent>
            </ContextDialogComponent>
          </AuthProvider>
        </ConvexProvider>
      </ConvexAuthProvider>
    ),
    scrollRestoration: true,
  })
  setupRouterSsrQueryIntegration({
    router,
    queryClient,
  })

  return router
}
