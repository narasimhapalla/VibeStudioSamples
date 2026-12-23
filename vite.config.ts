import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Auto-attach environment secrets matching VITE_ or a custom prefix to import.meta.env
function getEnvDefines() {
  const customPrefix = process.env.CUSTOM_SECRET_PREFIX
  const defines: Record<string, string> = {}
  defines['import.meta.env.customPrefix'] = JSON.stringify(customPrefix)

  const prefixes = ['VITE_', customPrefix]
  for (const [key, value] of Object.entries(process.env)) {
    if (prefixes.some((p) => p && key.startsWith(p)) && value !== undefined) {
      defines[`import.meta.env.${key}`] = JSON.stringify(value)
    }
  }
  return defines
}

export default defineConfig(({ command }) => {
  // Web app builds MUST use relative paths for deployment flexibility
  // Dev server can use VITE_BASE_PATH for proxy routing
  const base = command === 'build' ? './' : (process.env.VITE_BASE_PATH || '/')

  return {
    plugins: [react()],
    base,
    define: getEnvDefines(),
    server: {
      host: '0.0.0.0',
      cors: true,
      allowedHosts: [
        process.env.__VITE_ADDITIONAL_SERVER_ALLOWED_HOSTS || '.qs.hcllabs.net'
      ],
    },
    build: {
      outDir: 'dist',
      sourcemap: true,
    },
  }
})
