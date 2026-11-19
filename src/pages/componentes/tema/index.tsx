import { lazy, Suspense } from 'react'
import { CmBadge, CmBox, CmCard, CmGridContainer, CmItem, CmNativeSelect, CmRow, CmStack, CmText } from '@cosmemilton/ui/server'
import { CmThemeMenu, CmThemeProvider, CmThemeScope, CmThemeToggle, useCmTheme } from '@cosmemilton/ui/theme'
import { themes } from '../../../layout/themes'
import { withSource } from '../source'

const ScriptPreview = lazy(() => import('./inicializacao'))
const palettes = themes.map(theme => ({ name: theme.id, label: theme.label }))

function DeliveryCard() {
  return (
    <CmCard tone="primary" variant="soft" accent="left">
      <CmItem title="Entrega E-142" description="Depósito central · Fortaleza" meta={<CmBadge tone="success">Recebida</CmBadge>} />
    </CmCard>
  )
}

function PalettePreview({ compact = false }: { compact?: boolean }) {
  const { theme } = useCmTheme()
  const name = themes.find(item => item.id === theme.name)?.label ?? theme.name
  return (
    <CmStack gap="md">
      <CmRow align="center" justify="between" wrap gap="sm">
        <CmText weight="bold">Tema {name}</CmText>
        {compact
          ? <CmThemeMenu align="start" themes={palettes} getThemeIcon={option => {
            const Icon = themes.find(item => item.id === option.name)?.icon
            return Icon ? <Icon size={16} aria-hidden="true" /> : undefined
          }} />
          : <CmThemeToggle presentation="compact" labelVisibility="always" align="start" themes={palettes} />}
      </CmRow>
      <DeliveryCard />
    </CmStack>
  )
}

function ThemePreferences() {
  const { density, setDensity } = useCmTheme()
  return (
    <CmStack gap="md">
      <CmNativeSelect label="Densidade da prévia" value={density}
        options={[{ label: 'Padrão', value: 'default' }, { label: 'Compacta', value: 'compact' }, { label: 'Confortável', value: 'comfortable' }]}
        onChange={event => {
          const value = event.target.value
          if (value === 'default' || value === 'compact' || value === 'comfortable') setDensity(value)
        }} />
      <PalettePreview />
    </CmStack>
  )
}

function InitialPaint({ configure = false }: { configure?: boolean }) {
  return <Suspense fallback={<CmText role="status">Preparando documento…</CmText>}><ScriptPreview configure={configure} /></Suspense>
}

export const examples = withSource('tema/index.tsx', {
  CmThemeMenu: {
    sections: [
      {
        title: 'Menu de temas',
        frame: 'basic',
        demo: () => <CmThemeMenu align="start" />,
      },
      {
        title: 'Menu compacto com prévia da entrega',
        description: 'Abra o menu compacto, escolha uma paleta e confira o resultado no cartão.',
        frame: 'advanced',
        demo: () => <PalettePreview compact />,
      },
    ],
  },
  CmThemeProvider: {
    sections: [
      {
        title: 'Paleta escura inicial',
        frame: 'basic',
        demo: () => <CmThemeProvider defaultThemeName="cm-v4-dark" storageKey={false}><DeliveryCard /></CmThemeProvider>,
      },
      {
        title: 'Paleta e densidade independentes',
        description: 'O provider do exemplo combina paleta e densidade, mantendo as preferências apenas nesta prévia.',
        frame: 'advanced',
        demo: () => <CmThemeProvider defaultThemeName="cm-v4-aurora" skin="aurora-ops" defaultDensity="compact" storageKey={false}><ThemePreferences /></CmThemeProvider>,
      },
    ],
  },
  CmThemeScope: {
    sections: [
      {
        title: 'Cartão em tema escuro',
        frame: 'basic',
        demo: () => <CmThemeScope themeName="cm-v4-dark"><DeliveryCard /></CmThemeScope>,
      },
      {
        title: 'Duas paletas para o mesmo registro',
        description: 'Compare o mesmo registro em duas paletas renderizadas lado a lado.',
        frame: 'advanced',
        demo: () => (
          <CmGridContainer autoFit minColumnWidth="12rem" gap="sm">
            {['cm-v4-light', 'cm-v4-dark'].map((name, index) => (
              <CmThemeScope key={name} themeName={name} density="compact">
                <CmBox surface="default" padding="sm" radius="lg">
                  <CmStack gap="sm"><CmText weight="bold">{index === 0 ? 'Claro' : 'Escuro'}</CmText><DeliveryCard /></CmStack>
                </CmBox>
              </CmThemeScope>
            ))}
          </CmGridContainer>
        ),
      },
    ],
  },
  CmThemeScript: {
    source: 'tema/inicializacao.tsx',
    sections: [
      {
        title: 'Tema antes da hidratação',
        frame: 'basic',
        demo: InitialPaint,
      },
      {
        title: 'Atributos iniciais por paleta',
        description: 'Escolha a paleta inicial e examine os atributos definidos pelo script antes da hidratação.',
        frame: 'advanced',
        demo: () => <InitialPaint configure />,
      },
    ],
  },
  CmThemeToggle: {
    sections: [
      {
        title: 'Seletor de tema',
        frame: 'basic',
        demo: () => <CmThemeToggle align="start" />,
      },
      {
        title: 'Seletor compacto com prévia',
        description: 'O seletor compacto oferece as três paletas e compartilha a escolha com o cartão.',
        frame: 'advanced',
        demo: PalettePreview,
      },
    ],
  },
})
