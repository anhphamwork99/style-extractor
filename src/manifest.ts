import { defineManifest } from '@crxjs/vite-plugin'

export default defineManifest({
    manifest_version: 3,
    name: 'Style Extractor',
    version: '1.0.0',
    description: 'Inspect website design properties effortlessly',

    action: {
        default_popup: 'src/popup/index.html',
        default_title: 'Style Extractor',
    },

    side_panel: {
        default_path: 'src/popup/sidepanel.html',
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

    permissions: ['activeTab', 'storage', 'sidePanel', 'scripting'],

    host_permissions: ['<all_urls>'],
})
