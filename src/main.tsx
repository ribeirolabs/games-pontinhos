import '@fontsource-variable/lexend'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from './App.tsx'
import { AdminSounds } from './components/AdminSounds.tsx'
import './index.css'
import { installSounds } from './sound.ts'

installSounds()

const admin = new URLSearchParams(location.search).has('admin')

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
    {admin && <AdminSounds />}
  </StrictMode>,
)
