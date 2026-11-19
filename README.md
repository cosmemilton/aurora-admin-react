# Aurora Ops Admin

Template React e TypeScript para um backoffice em português. Usa Vite, React Router, `@cosmemilton/ui@4.3.2-aurora.0` e `@cosmemilton/report@0.6.0`. O `npm ci` instala os pacotes do registro npm e verifica a integridade pelo lockfile. A versão da UI com `CmAuthLayout` foi publicada na tag `aurora`. [Pacote no npm](https://www.npmjs.com/package/@cosmemilton/ui/v/4.3.2-aurora.0)

## Acesso à aplicação

Acesse **LoginV1** em `/app/login-v1` ou **LoginV2** em `/app/login-v2`. As duas versões oferecem o usuário `admin` e a senha `admin` para demonstração. O dashboard, os módulos e o catálogo exigem login. Ao entrar por um link protegido, o login retorna ao endereço solicitado.

O seletor no rodapé dos dois logins oferece Aurora, Claro e Escuro, cada um com sua própria arte de fundo. A aplicação usa a mesma preferência na área autenticada.

As telas públicas incluem `/app/inscricao`, `/app/recuperar-email`, `/app/recuperar-senha`, `/app/cadastro-de-senha` e `/app/nao-encontrado`. A inscrição e a recuperação funcionam com contas cadastradas no mesmo navegador em `localhost` ou HTTPS. A recuperação simula o envio por e-mail ao exibir o link de uso único na própria tela. A aplicação é estática e a autenticação é local, para demonstração.

## Catálogo de componentes

Abra **Componentes** no menu lateral e escolha a página na categoria desejada. A busca do cabeçalho aceita o nome em português ou o nome da API. Cada página tem um endereço direto, como `/app/componentes/navegacao/button` ou `/app/componentes/dados/data-table`. As demonstrações aparecem em painéis na própria página. Em **Ver código do exemplo** você pode consultar e copiar o arquivo TSX. As páginas de `CmAlert` e `CmAlertDialog` demonstram as notificações por toast adotadas no Aurora.

As demonstrações ficam em `src/pages/componentes`, organizadas por categoria. O mapa usa uma base local e oferece o carregamento de ruas do OpenStreetMap sob demanda. As prévias de tema e navegação em iframe têm estado próprio.

## Rodar no WSL ou Linux

Use Node 22.12 ou superior e execute na pasta que contém este README.

```bash
npm ci
npm run dev
```

No Windows, com o processo rodando no WSL, abra <http://localhost:5173/app/login-v1>. O servidor escuta na porta 5173 e aceita conexões pela interface do WSL. Para conferir a versão de produção, execute `npm run build` e depois `npm run preview`.

## Por onde começar

| Local | O que editar |
| --- | --- |
| `src/navigation.ts` | URLs, grupos, ícones, títulos da navegação e termos de busca |
| `src/pages/dashboard/` | Visão geral do Aurora Ops, gráficos e exportação CSV |
| `src/pages/crm/` | Dashboard comercial, cadastro de clientes e oportunidades |
| `src/pages/erp/` | Dashboard operacional, pedidos e estoque |
| `src/pages/financeiro/` | Dashboard financeiro, lançamentos e fluxo de caixa |
| `src/pages/servicos/` | Dashboard de serviços, ordens e agenda técnica |
| `src/pages/relatorios/` | Definições dos três relatórios, filtro de situação, prévia e exportações |
| `src/layout/` | Barra lateral, cabeçalho, busca e menu do usuário |
| `src/components/` | Adaptador entre links da UI e React Router, e opções comuns dos filtros de situação |
| `src/hooks/useLocalStorage.ts` | Leitura e gravação dos registros neste navegador |
| `src/main.tsx` | Importação global do CSS da biblioteca e configuração do tema |

A navegação lê a mesma lista usada pelo roteador e pela busca. Para criar uma tela, crie um componente na pasta do módulo e adicione uma entrada em `src/navigation.ts` com seu caminho em `/app` e componente. Coloque dashboards no grupo **Dashboards**. A raiz abre a visão geral após a autenticação. O histórico do navegador e os links diretos funcionam em todas as telas.

Em uma nova listagem, use `CmPage`, `CmPageHeader` e `CmListPanel`. O painel alinha os filtros e aplica o recuo da tabela. Nos cadastros, use `CmForm surface="plain"` dentro de `CmDialog` e `CmFormActions` no rodapé. Leve o foco ao campo inválido e mostre o motivo em um toast.

Para tabelas com dados, declare `columns`, `data` e `rowKey` em `CmDataTable`. Use `sortValue` para ordenar pelo valor numérico ou data, `tableKey` para persistir a visibilidade das colunas e `renderSelectedRowDetail` para detalhar o registro. A tela de **ERP → Pedidos** reúne esses recursos. Nos relatórios, `column.footer` recebe o total calculado sobre os registros filtrados. Reserve `CmTable` com marcação HTML para tabelas semânticas simples.

## Dados e aparência

Os módulos começam com dados de demonstração. As alterações feitas nos cadastros, nos saldos e nos status ficam no `localStorage` deste navegador. Os dashboards de cada área leem a mesma base das telas operacionais. A visão geral usa uma série histórica de exemplo com períodos de 7, 30 e 90 dias. Para integrar uma API, comece pelo arquivo `data.ts` do módulo. Por exemplo, `src/pages/erp/data.ts` contém os registros de estoque e a função `useErpInventory`, usada pela tela de estoque e pelo dashboard de ERP.

A skin `aurora-ops`, os três temas, o layout responsivo e os gráficos vêm de `@cosmemilton/ui`. A folha de estilos é importada em `src/main.tsx`. As telas de acesso usam `CmAuthLayout` e fornecem suas imagens e ações pelos props do componente. O comando `npm run check:ui`, incluído no build, verifica as folhas de estilo e o JSX de `src/`.

## Relatórios

O menu **Relatórios** e a busca abrem a posição de estoque (`/app/relatorios/estoque`), os lançamentos financeiros (`/app/relatorios/financeiro`) e as ordens por técnico (`/app/relatorios/servicos`). As telas usam os mesmos registros dos módulos operacionais. A prévia é paginada. PDF, CSV e JSON incluem todos os registros da situação selecionada, em todas as páginas.

O PDF é gerado no navegador e carrega o renderizador ao exportar. O CSV utiliza ponto e vírgula, BOM UTF-8 e a formatação exibida na tela. O JSON preserva valores numéricos para processamento. A revisão técnica contém as medições do motor de servidor e as limitações encontradas na versão adotada. [Análise da biblioteca](docs/revisao-cosmemilton-report-0.6.0.md)

## Publicação

O build gera a pasta `dist/`. Configure seu servidor estático para devolver `index.html` nas URLs do aplicativo, como `/app/dashboard/crm` e `/app/erp/estoque`. O Vite já faz isso no desenvolvimento e no preview local.

Para publicar em um subdiretório, defina a base ao gerar o build. Na VPS, o React usa `/aurora-admin-react/`. A base é aplicada ao roteador, às imagens e às chaves de dados deste template.

```bash
AURORA_BASE_PATH=/aurora-admin-react/ npm run build
```

No PowerShell, execute `$env:AURORA_BASE_PATH = '/aurora-admin-react/'` e depois `npm run build`. Sirva o diretório `dist/` no mesmo prefixo e use `/aurora-admin-react/index.html` como fallback para as rotas do aplicativo.
