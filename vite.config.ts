import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { crx } from '@crxjs/vite-plugin'
import manifest from './src/manifest'
import { copyFileSync, mkdirSync, existsSync } from 'node:fs'
import { resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)

// Inline plugin to copy content script CSS to dist
function copyContentCss(): import('vite').Plugin {
    return {
        name: 'copy-content-css',
        writeBundle() {
            const src = resolve(__dirname, 'src/content/styles/overlay.css')
            const dest = resolve(__dirname, 'dist/src/content/styles/overlay.css')
            const destDir = dirname(dest)
            if (!existsSync(destDir)) {
                mkdirSync(destDir, { recursive: true })
            }
            if (existsSync(src)) {
                copyFileSync(src, dest)
            }
        },
    }
}

export default defineConfig({
    plugins: [
        react(),
        crx({ manifest }),
        copyContentCss(),
    ],
    build: {
        outDir: 'dist',
        rollupOptions: {
            input: {
                popup: 'src/popup/index.html',
                sidepanel: 'src/popup/sidepanel.html',
            },
        },
    },
})
