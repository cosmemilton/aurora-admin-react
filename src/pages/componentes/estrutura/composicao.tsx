import { useState } from 'react'
import { CmAspectRatio, CmButton, CmInput, useCmToast } from '@cosmemilton/ui/client'
import {
  CmAuthLayout, CmBadge, CmBox, CmCol, CmContainer, CmForm, CmGrid, CmGridContainer, CmItem, CmNativeSelect,
  CmRow, CmSeparator, CmStack, CmText,
} from '@cosmemilton/ui/server'
import { useLoginArtwork } from '../../auth/AuthLayout'
import type { ComponentExample } from '../types'

function FormatPreview() {
  const [format, setFormat] = useState('wide')
  return (
    <CmStack gap="md">
      <CmNativeSelect label="Formato da capa" value={format} onChange={event => setFormat(event.target.value)}
        options={[{ value: 'wide', label: 'Horizontal (16:9)' }, { value: 'square', label: 'Quadrado (1:1)' }]} />
      <CmBox maxWidth={320}>
        <CmAspectRatio ratio={format === 'wide' ? 16 / 9 : 1} center radius="lg" surface="primary">
          <CmText weight="bold" align="center">Catálogo de verão</CmText>
        </CmAspectRatio>
      </CmBox>
    </CmStack>
  )
}

function FilterChips() {
  const [active, setActive] = useState(['Norte', 'Sul', 'Sudeste'])
  return (
    <CmRow align="center" gap="sm" wrap>
      <CmText weight="semibold">Regiões</CmText>
      {active.map(region => (
        <CmButton key={region} size="sm" variant="outline" aria-label={`Remover região ${region}`}
          onClick={() => setActive(current => current.filter(value => value !== region))}>{region} ×</CmButton>
      ))}
      {active.length < 3 && <CmButton variant="link" onClick={() => setActive(['Norte', 'Sul', 'Sudeste'])}>Restaurar</CmButton>}
    </CmRow>
  )
}

function AuthLayoutPreview({ layout }: { layout: 'centered' | 'split' }) {
  const { toast } = useCmToast()
  const art = useLoginArtwork()

  return (
    <CmAuthLayout
      layout={layout}
      appearance="glass"
      brand={{ title: 'Aurora Ops' }}
      title="Área de demonstração"
      backgroundImage={layout === 'centered' ? art.backgroundImage : undefined}
      artworkImage={layout === 'split' ? art.artworkImage : undefined}
    >
      <CmForm surface="plain" onSubmit={event => {
        event.preventDefault()
        toast('Formulário de demonstração validado.', { tone: 'success' })
      }}>
        <CmInput name="email" type="email" label="E-mail" required autoComplete="email" />
        <CmButton type="submit" tone="primary" fullWidth>Validar exemplo</CmButton>
      </CmForm>
    </CmAuthLayout>
  )
}

export const compositionExamples: Record<string, ComponentExample> = {
  CmAspectRatio: {
    sections: [
      {
        title: 'Capa horizontal em 16:9',
        demo: () => <CmAspectRatio ratio={16 / 9} center surface="secondary" radius="md"><CmText>Capa 16:9</CmText></CmAspectRatio>,
      },
      {
        title: 'Comparação de formatos de capa',
        description: 'Alterne entre dois formatos para visualizar a proporção de uma capa.',
        demo: FormatPreview,
      },
    ],
  },
  CmAuthLayout: {
    sections: [
      { title: 'Cartão centralizado', frame: 'basic', demo: () => <AuthLayoutPreview layout="centered" /> },
      { title: 'Painel ao lado da imagem', frame: 'advanced', demo: () => <AuthLayoutPreview layout="split" /> },
    ],
  },
  CmBox: {
    sections: [
      {
        title: 'Superfície com espaçamento',
        demo: () => <CmBox surface="muted" padding="md" radius="md">Pedido em separação</CmBox>,
      },
      {
        title: 'Ficha de expedição com borda e status',
        description: 'Combine superfície, borda, largura máxima e semântica de artigo em um único bloco.',
        demo: () => (
          <CmBox as="article" surface="card" border="sm" radius="lg" padding="lg" maxWidth="32rem">
            <CmItem title="Expedição de Fortaleza" description="Próxima coleta às 16h30" meta={<CmBadge tone="success">Confirmada</CmBadge>} />
          </CmBox>
        ),
      },
    ],
  },
  CmCol: {
    sections: [
      {
        title: 'Identificação em coluna',
        demo: () => <CmCol gap="xs"><CmText weight="bold">Base Norte</CmText><CmText>Centro de distribuição</CmText></CmCol>,
      },
      {
        title: 'Horário de coleta alinhado à base',
        description: 'Use o espaço vertical disponível para manter o horário de coleta na base do cartão.',
        demo: () => (
          <CmCol minHeight={165} justify="between" gap="md" padding="md" surface="muted" radius="lg">
            <CmItem title="Coleta agendada" description="A transportadora receberá 12 volumes na doca 3." />
            <CmText size="sm" weight="semibold">Janela de retirada · 14h–16h</CmText>
          </CmCol>
        ),
      },
    ],
  },
  CmContainer: {
    sections: [
      {
        title: 'Conteúdo com largura máxima',
        demo: () => <CmContainer maxWidth="sm" padding="md"><CmText>O pedido já está disponível para retirada.</CmText></CmContainer>,
      },
      {
        title: 'Coluna de leitura sobre uma faixa de fundo',
        description: 'Limite a largura do texto mantendo a superfície de fundo em toda a faixa.',
        demo: () => (
          <CmBox surface="muted" radius="md" paddingBlock="lg">
            <CmContainer as="article" maxWidth="32rem" paddingInline="md">
              <CmText as="h3" weight="bold">Retirada no balcão</CmText>
              <CmText>Apresente o número do pedido e um documento com foto. A equipe reserva a mercadoria por dois dias úteis.</CmText>
            </CmContainer>
          </CmBox>
        ),
      },
    ],
  },
  CmGrid: {
    sections: [
      {
        title: 'Colunas de larguras diferentes',
        demo: () => (
          <CmGrid container columns={3} gap="sm">
            <CmGrid span={2}><CmBox surface="muted" padding="sm">Descrição</CmBox></CmGrid>
            <CmGrid><CmBox surface="muted" padding="sm">Total</CmBox></CmGrid>
          </CmGrid>
        ),
      },
      {
        title: 'Entrega e frete em uma grade responsiva',
        description: 'Dê mais colunas à descrição e empilhe os campos quando a tela ficar estreita.',
        demo: () => (
          <CmGrid container columns={{ base: 1, md: 3 }} gap="sm">
            <CmGrid size={{ base: 1, md: 2 }}><CmBox surface="muted" radius="md" padding="md"><CmItem title="Entrega expressa" description="Fortaleza e região metropolitana" /></CmBox></CmGrid>
            <CmGrid size={1}><CmBox surface="card" border="sm" radius="md" padding="md"><CmItem title="Frete" meta="R$ 18,00" /></CmBox></CmGrid>
          </CmGrid>
        ),
      },
    ],
  },
  CmGridContainer: {
    sections: [
      {
        title: 'Duas colunas fixas',
        demo: () => <CmGridContainer columns={2} gap="sm"><CmBox padding="sm" surface="muted">Entrada</CmBox><CmBox padding="sm" surface="muted">Saída</CmBox></CmGridContainer>,
      },
      {
        title: 'Filiais distribuídas pela largura disponível',
        description: 'Use autoFit para distribuir as filiais conforme a largura disponível.',
        demo: () => (
          <CmGridContainer minColumnWidth="9rem" autoFit gap="sm">
            {['Fortaleza', 'Natal', 'Recife'].map((city, position) => (
              <CmBox key={city} radius="md" surface="muted" padding="md"><CmItem title={city} description={`${[18, 12, 9][position]} entregas`} /></CmBox>
            ))}
          </CmGridContainer>
        ),
      },
    ],
  },
  CmRow: {
    sections: [
      {
        title: 'Selo e texto na mesma linha',
        demo: () => <CmRow align="center" gap="sm"><CmBadge tone="primary">#182</CmBadge><CmText>Pedido recebido</CmText></CmRow>,
      },
      {
        title: 'Filtros removíveis com quebra de linha',
        description: 'Agrupe filtros removíveis em uma linha que quebra quando falta espaço.',
        demo: FilterChips,
      },
    ],
  },
  CmSeparator: {
    sections: [
      {
        title: 'Divisória horizontal entre valores',
        demo: () => <CmStack gap="sm"><CmText>Subtotal · R$ 150,00</CmText><CmSeparator /><CmText weight="bold">Total · R$ 150,00</CmText></CmStack>,
      },
      {
        title: 'Divisórias verticais entre dados do lote',
        description: 'Delimite grupos de metadados com separadores verticais de altura explícita.',
        demo: () => (
          <CmRow align="center" wrap gap="sm">
            <CmBadge tone="success">Em estoque</CmBadge><CmSeparator orientation="vertical" length={24} />
            <CmText size="sm">Depósito 03</CmText><CmSeparator orientation="vertical" length={24} />
            <CmText size="sm">Lote 421</CmText>
          </CmRow>
        ),
      },
    ],
  },
  CmStack: {
    sections: [
      {
        title: 'Nome e descrição empilhados',
        demo: () => <CmStack gap="xs"><CmText weight="bold">Aquarela Studio</CmText><CmText size="sm">Cliente desde 2022</CmText></CmStack>,
      },
      {
        title: 'Endereços em linha ou coluna',
        description: 'Os endereços mudam de coluna para linha a partir do breakpoint médio.',
        demo: () => (
          <CmStack direction={{ base: 'vertical', md: 'horizontal' }} gap="md" justify="between" padding="md" surface="muted" radius="md">
            <CmItem title="Entrega" description="Av. Beira-Mar, 250" />
            <CmItem title="Cobrança" description="Centro Empresarial, sala 18" />
          </CmStack>
        ),
      },
    ],
  },
}
