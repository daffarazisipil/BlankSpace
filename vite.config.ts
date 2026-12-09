import path from 'node:path'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'

function watchAudioManifestPlugin(): Plugin {
  const manifestAbs = path.resolve(__dirname, 'scripts/audio-manifest.json')
  return {
    name: 'watch-audio-manifest',
    configureServer(server) {
      server.watcher.add(manifestAbs)
      server.watcher.on('change', (file) => {
        if (path.resolve(file) === manifestAbs) {
          const mods = server.moduleGraph.getModulesByFile(manifestAbs)
          if (mods) {
            for (const mod of mods) server.moduleGraph.invalidateModule(mod)
          }
          server.ws.send({ type: 'full-reload' })
        }
      })
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss(), watchAudioManifestPlugin()],
})
