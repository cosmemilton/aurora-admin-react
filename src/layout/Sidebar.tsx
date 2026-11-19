import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Link, type LinkProps } from 'react-router-dom'
import { Activity, Home, Layers3 } from '@cosmemilton/ui/icons'
import { CmSidebar, type CmSidebarGroup } from '@cosmemilton/ui/client'
import { CmText } from '@cosmemilton/ui/server'
import { APP_PATHS } from '../auth/paths'
import { navigation } from '../navigation'
import { catalog, catalogPath, categories } from '../pages/componentes/catalog'

type SidebarProps = {
  section: string
  pathname: string
  closeMobile: () => void
  mobileOpen: boolean
}

const catalogSections = categories.map(category => ({
  ...category,
  pages: catalog.filter(item => item.category.id === category.id),
}))

function CatalogLink(props: LinkProps) {
  const ref = useRef<HTMLAnchorElement>(null)
  const current = props['aria-current'] === 'page'
  useEffect(() => {
    const link = ref.current
    const list = link?.parentElement
    if (!current || !link || !list) return

    // Em links diretos, revele a seleção dentro da lista rolável, sem mover o foco ou a página.
    const observer = new ResizeObserver(() => {
      if (!list.clientHeight || list.scrollHeight <= list.clientHeight) return
      const item = link.getBoundingClientRect()
      const bounds = list.getBoundingClientRect()
      if (item.top < bounds.top) list.scrollTop += item.top - bounds.top
      else if (item.bottom > bounds.bottom) list.scrollTop += item.bottom - bounds.bottom
    })
    observer.observe(list)
    return () => observer.disconnect()
  }, [current, props.to])
  return <Link {...props} ref={ref} />
}

export function Sidebar({ pathname, section, closeMobile, mobileOpen }: SidebarProps) {
  const inCatalog = pathname === catalogPath || pathname.startsWith(catalogPath + '/')
  const activeCategory = inCatalog ? pathname.slice(catalogPath.length + 1).split('/')[0] || undefined : undefined
  const routeGroup = inCatalog ? activeCategory ?? 'navegacao' : section
  const [openGroup, setOpenGroup] = useState<string | null>(routeGroup)
  useEffect(() => setOpenGroup(routeGroup), [pathname, routeGroup])

  function directLink(label: string, path: string, icon: ReactNode): CmSidebarGroup {
    return { id: path, label, icon, direct: true, items: [{ id: path, label, to: path, onSelect: closeMobile }] }
  }

  const groups: CmSidebarGroup[] = inCatalog ? [
    directLink('Todos os componentes', catalogPath, <Layers3 size={18} aria-hidden="true" />),
    ...catalogSections.map(category => {
      const path = catalogPath + '/' + category.id
      const items = [{ id: path, label: 'Visão da categoria', to: path, onSelect: closeMobile }]
      if (openGroup === category.id) {
        for (const item of category.pages) {
          items.push({ id: item.path, label: item.label, to: item.path, onSelect: closeMobile })
        }
      }
      return {
        id: category.id, label: category.label, icon: <category.icon size={18} aria-hidden="true" />,
        active: activeCategory === category.id, direct: false, items,
      }
    }),
    directLink('Voltar ao dashboard', APP_PATHS.dashboard, <Home size={18} aria-hidden="true" />),
  ] : navigation.map(group => {
    const icon = <group.icon size={18} aria-hidden="true" />
    if (group.overviewPath === catalogPath) return directLink(group.label, catalogPath, icon)
    return {
      id: group.label, label: group.label, icon,
      items: group.pages.map(page => ({
        id: page.path, to: page.path, label: page.label,
        icon: <page.icon size={16} aria-hidden="true" />, onSelect: closeMobile,
      })),
    }
  })

  return (
    <CmSidebar
      standalone
      autoCollapse={false}
      collapsed={mobileOpen ? false : undefined}
      activePathname={pathname}
      openGroupId={openGroup}
      onOpenGroupChange={setOpenGroup}
      groups={groups}
      linkComponent={inCatalog ? CatalogLink : Link}
      rail="connectors"
      navLabel={inCatalog ? 'Menu de componentes' : 'Menu principal'}
      brand={{
        title: 'Aurora Ops',
        iconVariant: 'tile',
        icon: <Activity size={22} aria-hidden="true" />,
      }}
      footer={<CmText size="sm" tone="muted" spacing="none">Workspace de demonstração</CmText>}
    />
  )
}
