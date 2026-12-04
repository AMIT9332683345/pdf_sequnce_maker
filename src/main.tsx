import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './styles.css'
import App from './App'
createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>)
if ('serviceWorker' in navigator) window.addEventListener('load', () => { void navigator.serviceWorker.register('/sw.js') })

type InstallPrompt = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> }
let installPrompt: InstallPrompt | null = null

window.addEventListener('beforeinstallprompt', event => {
  event.preventDefault()
  installPrompt = event as InstallPrompt
  showInstallButton()
})

function showInstallButton() {
  const header = document.querySelector('header')
  if (!header || document.getElementById('install-pocketpdf')) return
  const button = document.createElement('button')
  button.id = 'install-pocketpdf'
  button.textContent = 'Install app'
  button.setAttribute('aria-label', 'Install PocketPDF app')
  button.style.cssText = 'background:#e4f2ec;color:#196756;border:1px solid #cce2d8;border-radius:11px;padding:9px 12px;font:800 13px Manrope,Arial,sans-serif;cursor:pointer'
  button.onclick = async () => {
    if (installPrompt) {
      await installPrompt.prompt()
      const result = await installPrompt.userChoice
      if (result.outcome === 'accepted') button.remove()
      installPrompt = null
    } else {
      alert('To install PocketPDF, open your browser menu and choose “Install app” or “Add to Home Screen”.')
    }
  }
  header.append(button)
}

// React replaces header children after state updates; make sure the button stays visible.
const installObserver = new MutationObserver(() => showInstallButton())
installObserver.observe(document.body, { childList: true, subtree: true })
showInstallButton()
