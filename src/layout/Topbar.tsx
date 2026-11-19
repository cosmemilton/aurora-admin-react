import { useState, type ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import { Activity, ArrowRight, Bell, CalendarDays } from '@cosmemilton/ui/icons'
import { CmMegaMenuSearch, CmTopbar, CmUserMenu, useCmToast, type CmMegaMenuGroup } from '@cosmemilton/ui/client'
import { CmBreadcrumb, CmRow, CmSeparator, type CmBreadcrumbItem } from '@cosmemilton/ui/server'
import { AppLink, RouterLink } from '../components/AppLink'
import { ThemeMenu } from '../components/ThemeMenu'
import { useAuth } from '../auth/auth'
import { APP_PATHS } from '../auth/paths'
import { navigation } from '../navigation'
import { catalog } from '../pages/componentes/catalog'

const searchGroups: CmMegaMenuGroup[] = navigation.map(group => ({
  id: group.label,
  label: group.label,
  items: group.pages.map(page => ({
    id: page.path, href: page.path, label: page.label, description: page.description,
    icon: <page.icon size={17} aria-hidden="true" />,
  })),
}))
searchGroups.push({
  id: 'exemplos-cm-ui', label: 'Exemplos da cm-ui',
  // Uma busca por CmDataTable deve chegar à tabela antes de CmDataTableActions.
  items: [...catalog].sort((a, b) => a.name.localeCompare(b.name)).map(item => ({
    id: item.path, href: item.path, label: item.label, description: item.name + ' · ' + item.description,
    keywords: [item.slug.replaceAll('-', ' ')],
    icon: <item.category.icon size={17} aria-hidden="true" />,
  })),
})

type TopbarProps = {
  breadcrumbs: CmBreadcrumbItem[]
  menuButton: ReactNode
  drawerOpen: boolean
}

export function Topbar({ breadcrumbs, menuButton, drawerOpen }: TopbarProps) {
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const { user, logout } = useAuth()
  const { toast } = useCmToast()

  const activityPath = `${APP_PATHS.dashboard}#atividade`

  function endSession() {
    try {
      logout()
      navigate(APP_PATHS.loginV1, { replace: true })
    } catch (error) {
      toast(error instanceof Error ? error.message : 'Tente novamente.', { title: 'Não foi possível sair', tone: 'danger' })
    }
  }

  return (
    <CmTopbar
      layout="search"
      mobileLayout="inline"
      start={<>{menuButton}<CmBreadcrumb items={breadcrumbs} linkComponent={RouterLink} /></>}
      center={
        <CmMegaMenuSearch
          aria-label="Buscar páginas"
          placeholder="Buscar páginas"
          keyboardShortcut="k"
          groups={searchGroups}
          linkComponent={RouterLink}
          query={query}
          onQueryChange={setQuery}
          onSelect={() => setQuery('')}
          emptyMessage="Nenhuma página encontrada."
          maxResults={8}
          disabled={drawerOpen}
        />
      }
      end={
        <CmRow gap="clamp(var(--space-xs), 1cqi, var(--space-lg))" align="center">
          <ThemeMenu />
          <AppLink href={activityPath} variant="button" aria-label="Ver atividade recente">
            <Bell size={17} aria-hidden="true" />
          </AppLink>
          <CmSeparator orientation="vertical" length="1.5rem" spacing="none" aria-hidden="true" />
          {user && <CmUserMenu
            presentation="slim"
            menuHeader="always"
            user={{ title: user.name, subtitle: user.username, email: user.email }}
            items={[
              { id: 'agenda', label: 'Agenda da equipe', icon: <CalendarDays size={16} />, onSelect: () => navigate('/app/servicos/agenda') },
              { id: 'activity', label: 'Atividade recente', icon: <Activity size={16} />, onSelect: () => navigate(activityPath) },
              { id: 'logout', label: 'Sair', icon: <ArrowRight size={16} />, onSelect: endSession },
            ]}
          />}
        </CmRow>
      }
    />
  )
}
