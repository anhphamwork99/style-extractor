---
plan: 01
title: Initialize Vite + React + TypeScript + CRXJS
wave: 1
depends_on: []
files_modified:
  - package.json
  - vite.config.ts
  - tsconfig.json
  - src/manifest.ts
autonomous: true
---

# Plan 01: Initialize Vite + React + TypeScript + CRXJS

## Objective

Scaffold Chrome extension project with modern build tooling using Vite + CRXJS plugin for hot reload development.

## Tasks

<task id="01-01">
Initialize npm project and install dependencies:

```bash
npm init -y
npm install react react-dom
npm install -D vite @vitejs/plugin-react typescript @types/react @types/react-dom
npm install -D @crxjs/vite-plugin@beta
```
</task>

<task id="01-02">
Create `vite.config.ts`:

```typescript
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { crx } from '@crxjs/vite-plugin'
import manifest from './src/manifest'

export default defineConfig({
  plugins: [
    react(),
    crx({ manifest }),
  ],
  build: {
    outDir: 'dist',
    rollupOptions: {
      input: {
        popup: 'src/popup/index.html',
      },
    },
  },
})
```
</task>

<task id="01-03">
Create `tsconfig.json`:

```json
{
  "compilerOptions": {
    "target": "ES2020",
    "useDefineForClassFields": true,
    "lib": ["ES2020", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "skipLibCheck": true,
    "moduleResolution": "bundler",
    "allowImportingTsExtensions": true,
    "resolveJsonModule": true,
    "isolatedModules": true,
    "noEmit": true,
    "jsx": "react-jsx",
    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noFallthroughCasesInSwitch": true
  },
  "include": ["src"]
}
```
</task>

<task id="01-04">
Create `src/manifest.ts` (TypeScript manifest for CRXJS):

```typescript
import { defineManifest } from '@crxjs/vite-plugin'

export default defineManifest({
  manifest_version: 3,
  name: 'CSS Builder',
  version: '1.0.0',
  description: 'Inspect website design properties effortlessly',
  
  action: {
    default_popup: 'src/popup/index.html',
    default_title: 'CSS Builder',
  },
  
  background: {
    service_worker: 'src/background/service-worker.ts',
    type: 'module',
  },
  
  content_scripts: [
    {
      matches: ['<all_urls>'],
      js: ['src/content/content.ts'],
      css: ['src/content/styles/overlay.css'],
      run_at: 'document_idle',
    },
  ],
  
  permissions: ['activeTab', 'storage'],
  
  host_permissions: ['<all_urls>'],
})
```
</task>

<task id="01-05">
Add scripts to `package.json`:

```json
{
  "scripts": {
    "dev": "vite",
    "build": "tsc && vite build",
    "preview": "vite preview"
  }
}
```
</task>

## Verification

- [ ] `npm install` completes without errors
- [ ] `npm run dev` starts Vite dev server
- [ ] TypeScript compiles without errors

## Must-Haves

- Working Vite + CRXJS setup
- TypeScript configured for React + Chrome extension
- Manifest defined in TypeScript for type safety
