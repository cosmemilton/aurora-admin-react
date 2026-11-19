import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { CmThemeProvider } from '@cosmemilton/ui/theme'
import { CmToastProvider } from '@cosmemilton/ui/client'
import '@cosmemilton/ui/styles.css'
import { App } from './App'
import { APP_PATHS } from './auth/paths'
import { basePath } from './deployment'
import { initialThemeName, themeStorageKey, themes } from './layout/themes'

const isolatedPath = `${basePath}${APP_PATHS.isolatedExample.slice(1)}/`
const isolated = window.location.pathname.toLowerCase().startsWith(isolatedPath.toLowerCase())
const frameTheme = new URLSearchParams(window.location.search).get('tema')
const defaultTheme = isolated ? (themes.find(theme => theme.id === frameTheme)?.id ?? themes[0].id) : initialThemeName()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <CmThemeProvider skin="aurora-ops" defaultThemeName={defaultTheme} storageKey={isolated ? false : themeStorageKey}>
      <CmToastProvider>
        <BrowserRouter basename={basePath}><App /></BrowserRouter>
      </CmToastProvider>
    </CmThemeProvider>
  </StrictMode>,
)
