import { defineConfig } from 'vite'
import { devtools } from '@tanstack/devtools-vite'
import { tanstackStart } from '@tanstack/react-start/plugin/vite'
import viteReact from '@vitejs/plugin-react'
import viteTsConfigPaths from 'vite-tsconfig-paths'
import tailwindcss from '@tailwindcss/vite'

const config = defineConfig({
  plugins: [
    // devtools(),
    // this is the plugin that enables path aliases
    viteTsConfigPaths({
      projects: ['./tsconfig.json'],
    }),
    tailwindcss(),
    // Sign-in is only known in the browser, so a server render could show nothing
    // but a spinner. The shell is a static file that Netlify serves for every route.
    tanstackStart({
      spa: { enabled: true, prerender: { outputPath: '/index' } },
      prerender: { enabled: true, autoStaticPathsDiscovery: false },
    }),
    viteReact(),
  ],
  build: {
    rollupOptions: {
      output: {
        format: 'esm',
      },
    },
  },
})

export default config
