import { useLocation, useSearchParams } from 'react-router-dom'
import { CmEmpty } from '@cosmemilton/ui/client'
import { CmBadge, CmCard, CmDisclosure, CmGridContainer, CmIconBadge, CmNativeInput, CmPage, CmPageHeader, CmRow, CmStack, CmText } from '@cosmemilton/ui/server'
import { AppLink } from '../../components/AppLink'
import { normalizeSearch } from '../../utils/normalizeSearch'
import { catalog, catalogPath, categories } from './catalog'

export function CatalogPage() {
  const { pathname } = useLocation()
  const [params, setParams] = useSearchParams()
  const query = params.get('q') ?? ''
  const search = normalizeSearch(query)
  const currentPath = pathname.toLowerCase().replace(/\/+$/, '')
  const category = categories.find(item => currentPath === `${catalogPath}/${item.id}`)
  const items = catalog.filter(item => (!category || item.category.id === category.id) &&
    normalizeSearch([item.label, item.name, item.slug.replaceAll('-', ' '), item.description, item.category.label].join(' ')).includes(search))

  function setQuery(value: string) {
    setParams(current => {
      const next = new URLSearchParams(current)
      if (value) next.set('q', value)
      else next.delete('q')
      return next
    }, { replace: true, preventScrollReset: true })
  }

  return (
    <CmPage as="section" fullWidth padding="none" gap="lg">
      <CmPageHeader layout="wrap" title={category?.label ?? 'Catálogo de componentes'}
        description={category?.description ?? `Explore os ${catalog.length} componentes da cm-ui com exemplos do Aurora Ops.`}
        actions={category && <AppLink variant="button" href={catalogPath}>Todas as categorias</AppLink>} />
      <CmNativeInput type="search" label="Buscar componentes" value={query}
        placeholder={category ? 'Buscar nesta categoria' : 'Nome, finalidade ou categoria'}
        onChange={event => setQuery(event.target.value)} />
      {!category && !search ? (
        <CmStack gap="sm">
          {categories.map(group => {
            const entries = catalog.filter(item => item.category.id === group.id)
            return (
              <CmDisclosure key={group.id} defaultOpen={group.id === 'navegacao'}
                title={<CmRow as="span" align="center" gap="sm">
                  <CmIconBadge size="sm" tone={group.tone} icon={<group.icon size={17} aria-hidden="true" />} />{group.label}
                </CmRow>}
                meta={`${entries.length} componentes`}>
                <CmStack gap="md">
                  <CmGridContainer columns={{ base: 1, sm: 2, lg: 3 }} gap="sm">
                    {entries.map(item => <AppLink key={item.path} href={item.path} tone="primary">{item.label}</AppLink>)}
                  </CmGridContainer>
                  <AppLink href={catalogPath + '/' + group.id}>Ver categoria {group.label.toLocaleLowerCase('pt-BR')}</AppLink>
                </CmStack>
              </CmDisclosure>
            )
          })}
        </CmStack>
      ) : (
        <CmStack gap="md">
          <CmText size="sm" tone="muted" role="status">{items.length} {items.length === 1 ? 'componente encontrado' : 'componentes encontrados'}</CmText>
          {items.length ? (
            <CmGridContainer minColumnWidth="min(100%, 19rem)" autoFit gap="md">
              {items.map(item => (
                <CmCard key={item.path} padding="md">
                  <CmStack gap="sm">
                    <CmRow gap="sm" align="center" wrap>
                      <AppLink href={item.path} tone="primary">{item.label}</AppLink>
                      {item.reference && <CmBadge variant="outline">Referência</CmBadge>}
                    </CmRow>
                    <CmText family="mono" size="sm" tone="muted" wrap="anywhere">{item.name}</CmText>
                    <CmText size="sm" tone="muted">{item.description}</CmText>
                  </CmStack>
                </CmCard>
              ))}
            </CmGridContainer>
          ) : <CmEmpty title="Nenhum componente encontrado" description="Experimente outro nome ou termo de busca." actionLabel="Limpar busca" onAction={() => setQuery('')} />}
        </CmStack>
      )}
    </CmPage>
  )
}
