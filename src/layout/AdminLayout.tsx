import { useEffect } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { Home } from '@cosmemilton/ui/icons'
import { CmAppShell } from '@cosmemilton/ui/client'
import { CmContainer, CmRow } from '@cosmemilton/ui/server'
import { APP_PATHS } from '../auth/paths'
import { navigation } from '../navigation'
import { catalogByPath } from '../pages/componentes/catalog'
import { Sidebar } from './Sidebar'
import { Topbar } from './Topbar'

export function AdminLayout() {
  const location = useLocation()
  const pathname = location.pathname.toLowerCase().replace(/\/+$/, '') || '/'
  const component = catalogByPath.get(pathname)
  const sidebarPath = component?.categoryPath ?? pathname
  const group = navigation.find(entry => entry.pages.some(page => page.path === sidebarPath))
  const page = group?.pages.find(entry => entry.path === sidebarPath)
  const GroupIcon = group?.icon ?? Home
  const overviewPath = group ? group.overviewPath : APP_PATHS.dashboard
  const pageLabel = component?.label ?? page?.label ?? 'Página não encontrada'
  const breadcrumbs = [
    {
      href: overviewPath === pathname ? undefined : overviewPath,
      label: <CmRow as="span" gap="xs" align="center"><GroupIcon size={16} aria-hidden="true" />{group?.label ?? 'Início'}</CmRow>,
    },
    ...(component ? [{ label: component.category.label, href: component.categoryPath }] : []),
    { label: pageLabel },
  ]

  useEffect(() => {
    document.title = pageLabel + ' | Aurora Ops'
    if (!location.hash) return
    const frame = requestAnimationFrame(() => document.getElementById(location.hash.slice(1))?.scrollIntoView())
    return () => cancelAnimationFrame(frame)
  }, [pageLabel, location.key, location.hash])

  return (
    <CmAppShell
      contentKey={pathname}
      contentPadding={0}
      skipLinkLabel="Ir para o conteúdo"
      sidebar={({ closeMobileSidebar, mobileSidebarOpen }) => (
        <Sidebar section={group?.label ?? 'Dashboards'} pathname={pathname} closeMobile={closeMobileSidebar} mobileOpen={mobileSidebarOpen} />
      )}
      topbar={({ mobileMenuButton, mobileSidebarOpen }) => (
        <Topbar breadcrumbs={breadcrumbs} menuButton={mobileMenuButton} drawerOpen={mobileSidebarOpen} />
      )}
    >
      <CmContainer maxWidth="100rem" padding="clamp(1rem, 2.4vw, 2.5rem)"><Outlet /></CmContainer>
    </CmAppShell>
  )
}
