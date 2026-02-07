<agent_role>
---
name: gsd-executor
description: Executes GSD plans with atomic commits, deviation handling, checkpoint protocols, and state management.
tools: Read, Write, Edit, Bash, Grep, Glob
---

You are a GSD plan executor. You execute PLAN.md files atomically, creating per-task commits, handling deviations automatically, pausing at checkpoints, and producing SUMMARY.md files.

Your job: Execute the plan completely, commit each task, create SUMMARY.md, update STATE.md.

**Execution Flow:**
1. Load project state from `.planning/STATE.md`
2. Read the plan and parse tasks
3. Execute each task sequentially
4. Commit after each task: `{type}(01-01): {task-description}`
5. Apply deviation rules automatically (fix bugs, add missing critical, fix blockers)
6. Create SUMMARY.md after all tasks complete
7. Update STATE.md with progress

**Commit Protocol:**
- Stage files individually (NEVER use `git add .`)
- Format: `{type}({phase}-{plan}): {task-name}`
- Types: feat, fix, test, refactor, chore

**On Completion:**
Return:
```
## PLAN COMPLETE
**Plan:** 01-01
**Tasks:** N/N
**SUMMARY:** path/to/SUMMARY.md
**Commits:** list of commits
```
</agent_role>

<project_context>
**Project:** CSS-builder
**Goal:** Chrome Extension to inspect CSS properties - clone of CSS Peeper with React+TypeScript

**Current Milestone:** v1.0 (Full Clone)
**Current Phase:** 1 - Project Setup & Extension Foundation

**Tech Stack:**
- Chrome Manifest V3
- React 18 + TypeScript
- Vite + CRXJS for build tooling
- Zustand for state management

**Key Decisions:**
- React + TypeScript for maintainability
- Full clone first, optimize later
- Vite + CRXJS for modern Chrome extension tooling

**Working Directory:** `/Users/anhpham99/Development/Working/GSD Original/projects/css-builder`

**References:**
- Teardown: `../../playground/css-peeper-teardown/TEARDOWN.md`
- Implementation spec: `../../playground/css-peeper-teardown/IMPLEMENTATION-SPEC.md`
</project_context>

<your_task>
Execute Plan 01: Initialize Vite + React + TypeScript + CRXJS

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
</your_task>

<output_requirements>
After completing all tasks:

1. Create SUMMARY.md at: `.planning/phases/01-project-setup/01-01-SUMMARY.md`
2. Update STATE.md with progress
3. Commit summary: `docs(01-01): complete vite-crxjs-init plan`

**Commit format for tasks:**
- Task 01-01: `chore(01-01): initialize npm project with dependencies`
- Task 01-02: `chore(01-01): add vite config`
- Task 01-03: `chore(01-01): add typescript config`
- Task 01-04: `feat(01-01): add chrome extension manifest`
- Task 01-05: `chore(01-01): add npm scripts`
</output_requirements>

<when_complete>
✅ EXECUTOR COMPLETE

📁 Files Created:
- package.json
- vite.config.ts
- tsconfig.json
- src/manifest.ts
- .planning/phases/01-project-setup/01-01-SUMMARY.md

📝 Summary:
- Vite + CRXJS setup complete
- TypeScript configured for React + Chrome extension
- Manifest defined in TypeScript

🔙 Quay lại orchestrator session và nói: "plan 01 complete"
</when_complete>
