import React from 'react'
import ReactDOM from 'react-dom/client'
import { Popup } from './Popup'
import './popup.css'

// Mark as side panel mode for layout adaptation
document.documentElement.setAttribute('data-panel-mode', 'side')

ReactDOM.createRoot(document.getElementById('root')!).render(
    <React.StrictMode>
        <Popup />
    </React.StrictMode>
)
