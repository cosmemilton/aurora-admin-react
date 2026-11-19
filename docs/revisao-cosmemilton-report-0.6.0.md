# Revisão técnica de `@cosmemilton/report` 0.6.0

Em 17/11/2026, a revisão examinou o checkout WSL em `/home/milton/cosmemilton-report`, branch `chore/migrate-cosmemilton-scope`, commit `4d48f2e`. A prioridade para a próxima versão é preservar os valores comerciais no XLSX e as definições salvas no designer. O Aurora usa as definições declarativas em código, o núcleo tabular e o gerador de PDF para navegador. [Revisão do código-fonte][revisao]

## Verificações executadas

O typecheck e o lint da biblioteca passaram no WSL. A suíte passou em 390 testes de 40 arquivos, com cobertura de 90,88% das linhas e 84,52% das ramificações. A primeira execução, com o benchmark concorrente, excedeu o timeout padrão de 5 s em três testes do designer. A repetição com dois workers e timeout de 20 s terminou em 157 s. Os casos de XLSX abaixo foram verificados com exportação e releitura da planilha.

No Aurora, o build de produção passou com a versão publicada. O teste em Chromium conferiu os três formatos, os filtros, a navegação por teclado, os temas Claro/Escuro e a rolagem da tabela em telas de 320 e 390 px. Uma alteração no cadastro de estoque apareceu na prévia e no arquivo exportado. No financeiro, exportar da segunda página incluiu os 16 lançamentos e preservou os totais de R$ 101.350,00 em entradas e R$ 61.584,00 em saídas. O módulo de PDF é solicitado no primeiro clique de exportação e mede 457 kB com gzip no build testado.

## Correções prioritárias na biblioteca

1. **Preservar o horário comercial no XLSX.** Na verificação em `America/Fortaleza`, uma data e hora correspondente a 09h30 foi gravada na planilha como 12h30. O exportador repassa um `Date` ao ExcelJS e a célula do Excel representa data e hora sem fuso. Definir o fuso do relatório, gravar a hora civil correspondente e testar o valor serial da célula em Fortaleza e UTC. Incluir uma data perto da meia-noite para cobrir a mudança de dia. [export-xlsx.ts, linha 115][xlsx-data]

2. **Manter as células numéricas utilizáveis em fórmulas.** Em uma coluna numérica, a entrada `"12.50"` gerou uma célula de texto e um total numérico. O formato visual é aplicado depois da atribuição e a soma do Excel pode ignorar esse valor. Nas colunas numéricas, usar a mesma conversão de valores finitos adotada no cálculo dos totais. Verificar o tipo das células e preservar zeros à esquerda em colunas de texto, como códigos de produto. [export-xlsx.ts, linha 118][xlsx-raw] · [dataset.ts, linha 53][aggregate]

3. **Validar a definição ao trocar a fonte de dados.** O designer atualiza o identificador da fonte e mantém as colunas da seleção anterior. A validação de salvamento aceita uma definição estruturalmente válida com campos ausentes na nova fonte. Isso pode produzir colunas vazias ou vincular uma coluna a um campo homônimo de significado diferente. Reconciliar colunas, agrupamento e sumário com o catálogo da nova fonte antes de salvar. Cobrir a troca entre duas fontes com campos exclusivos e compartilhados. [cm-report-designer.tsx, linha 420][source-change] · [linha 453][designer-save]

4. **Distinguir criação de edição no designer.** O adaptador tem contrato de atualização ou inclusão por `slug`. Quando uma nova definição usa o identificador de outra, o salvamento substitui a existente. Validar a colisão na criação e preservar a atualização intencional durante a edição. Se a persistência for compartilhada no servidor, garantir a unicidade também na operação de criação. [local-storage-adapter.ts, linha 129][storage] · [contrato do adaptador][adapter]

## Comportamento durante prévia e exportação

- **Cobrir o primeiro download em navegador real.** O lock da biblioteca usa `@react-pdf/renderer@4.5.1`. No Aurora com `4.9.0`, o primeiro build falhou ao criar o PDF padrão com Helvetica. O npm instalou cópias distintas de `pdfkit@0.20.1` para o registro de fontes e para o renderizador, além da `0.20.2` usada pela biblioteca. O Aurora configura o Vite para compartilhar o registro de fontes e pré-otimizar as dependências do PDF no desenvolvimento. Para futuras versões da biblioteca, testar um consumidor Vite instalado do tarball, gerar e abrir um PDF no Chromium, e repetir tanto com os peers do lock quanto com a versão mais recente declarada compatível.
- **Prévia desatualizada.** Uma alteração de entrada agenda a geração com debounce. O token só avança quando a nova geração começa, de modo que uma geração antiga pode publicar seu PDF durante a espera. Se a geração seguinte falha, a URL anterior continua no iframe. Invalidar a geração ao mudar a entrada e retirar a prévia obsoleta, revogando sua URL. Testar duas gerações sobrepostas e a sequência de sucesso seguida de falha. Exibir o erro com `CmToast`. [cm-report-pdf-preview.tsx, linha 90][preview-start] · [linha 127][preview-fail]
- **Falhas de exportação e cópia.** Os dois métodos do hook capturam erros em `lastError` e concluem a promessa. Um consumidor que exiba sucesso depois do `await` pode confirmar uma operação que falhou. Definir um resultado explícito de sucesso ou falha, preservar o contrato dos consumidores existentes e testar requisição recusada e indisponibilidade da área de transferência. O consumidor pode então exibir um único toast com o resultado correto. [use-report-export.ts, linha 198][export-error] · [linha 225][copy-error]

## Desempenho do PDF

O núcleo compartilhado resolve a definição, escolhe as colunas visíveis e produz valores brutos e formatados. Isso permite que a prévia, o CSV e o JSON do template usem o mesmo conjunto de dados. O PDF do Aurora usa `createReportDocument` no navegador. As medições a seguir avaliam a API de servidor, que também pode selecionar PDFKit. [API do PDF][stream]

O benchmark da biblioteca gera uma listagem sintética de produtos com nove colunas em A4 paisagem. Usou os artefatos compilados da versão 0.6.0, Node 24.15.0 em WSL, um worker por geração, limite de 512 MiB para a geração antiga do heap e validação textual com PDF.js. A duração da API inclui preparação dos dados e geração do PDF. A coluna seguinte também inclui a inicialização do worker e a criação dos dados. Consulta ao banco, rede e validação textual ficam fora das duas medidas. [scripts/benchmark-pdf.mjs][bench]

| Linhas | Tempo da API, motor automático | Com inicialização | Pico de RSS do processo | Páginas |
| ---: | ---: | ---: | ---: | ---: |
| 1.000 | 6,32 s | 9,32 s | 180,6 MiB | 30 |
| 7.833 | 12,23 s | 19,84 s | 474,1 MiB | 235 |
| 10.000 | 22,82 s | 23,72 s | 640,2 MiB | 300 |

Nos três volumes, a leitura do PDF confirmou todos os códigos na ordem esperada, cabeçalhos em todas as páginas, total geral único e paginação correta. Em 10.000 linhas, o maior heap observado do worker foi 272,9 MiB. O RSS inclui a memória de todo o processo, inclusive o processo principal entre os volumes. Houve uma execução por combinação em uma máquina compartilhada com testes concorrentes. As medições de referência publicadas em setembro foram de 0,80 s, 4,64 s e 6,10 s na API. Uma comparação entre versões exige repetir ambas sob a mesma carga. [README, medição de referência][historico]

**O custo do fallback é relevante para relatórios personalizados.** Em uma comparação sequencial com 250 linhas, o motor automático levou 1,32 s com pico de 134,5 MiB de RSS. Forçar React PDF levou 23,40 s com 286,9 MiB. Ambos geraram oito páginas com as 250 linhas validadas. O motor PDFKit chegou na versão 0.4.0 para tabelas compatíveis em Node 20+. Uma fonte personalizada, logotipo visível, agrupamento, sumário ou célula com `pdfRender` pode direcionar a saída para React PDF. Medir as definições efetivamente usadas pelo Aurora com seus elementos visuais, além da listagem simples. [native-plan.ts, linha 156][native-plan] · [CHANGELOG, versão 0.4.0][changelog]

Após o build, estes comandos repetem as duas medições no checkout da biblioteca.

```sh
npm run benchmark:pdf -- --rows 1000,7833,10000 --validation text
npm run benchmark:pdf -- --rows 250 --engine auto --validation text
npm run benchmark:pdf -- --rows 250 --engine react-pdf --validation text
```

## Melhorias de escala

1. **Reaproveitar as células já construídas em relatórios agrupados.** Com 1.000 linhas, cinco grupos e duas colunas, `exportValue` foi chamado 2.000 vezes na coluna de texto e 4.000 na numérica. Sem agrupamento, foram 1.000 e 2.000 chamadas. O total foi 499.500 nos dois casos. O código recria as linhas ao montar a lista plana e volta a extrair valores para subtotais e total. Derivar a lista plana das linhas dos grupos e usar os valores brutos já extraídos para os agregados. Conferir os callbacks, a ordem, as linhas e os totais em todos os formatos. [dataset.ts, linha 84][group-first] · [linha 96][group-second]

2. **Calcular mínimo e máximo em uma passagem.** O sumário cria arrays de valores por operação e passa todos os números como argumentos para `Math.min` ou `Math.max`. Grandes conjuntos podem exceder o limite de argumentos do runtime. Usar um acumulador e manter as regras de valores vazios, nulos e não numéricos. Adicionar cobertura de volume para mínimo e máximo. [summary.ts, linha 36][summary]

3. **Dimensionar as exportações pela memória e pelo tempo até o primeiro byte.** O motor nativo conserva as páginas para aplicar os rodapés, e o caminho React por blocos monta e une os PDFs. Nos dois caminhos, a API de stream aguarda os bytes finais. O documento composto também aguarda a montagem completa. Medir concorrência no servidor de destino com os modelos reais antes de definir limites. A saída progressiva exigiria alterar a montagem e preservar a numeração global. [native-render.ts, linha 48][native-buffer] · [render.ts, linha 142][stream] · [composite.tsx, linha 105][composite]

## Ao integrar com dados de servidor

Os parsers validam a estrutura das definições persistidas. Em um sistema com permissões por cliente ou por campo, a aplicação precisa projetar os campos autorizados antes de entregar as linhas ao gerador. O sumário aceita uma chave presente na linha mesmo quando ela está ausente da lista de colunas. Para logotipos configuráveis, resolver no servidor um identificador de imagem autorizada e limitar tipo e tamanho antes de passar a imagem ao renderizador. Estes pontos foram identificados por leitura de código. Os exemplos do Aurora usam dados locais e definições fixas. [Resolução dos valores de sumário][summary-source] · [Imagem do cabeçalho][header-image]

[summary-source]: https://github.com/cosmemilton/cosmemilton-report/blob/4d48f2e/src/core/summary.ts#L22
[header-image]: https://github.com/cosmemilton/cosmemilton-report/blob/4d48f2e/src/pdf/primitives/pdf-document.tsx#L119
[revisao]: https://github.com/cosmemilton/cosmemilton-report/tree/4d48f2eaa99441ce58f8bf82ed9c6e9de986ea54
[xlsx-data]: https://github.com/cosmemilton/cosmemilton-report/blob/4d48f2e/src/xlsx/export-xlsx.ts#L115
[xlsx-raw]: https://github.com/cosmemilton/cosmemilton-report/blob/4d48f2e/src/xlsx/export-xlsx.ts#L118
[aggregate]: https://github.com/cosmemilton/cosmemilton-report/blob/4d48f2e/src/core/dataset.ts#L53
[source-change]: https://github.com/cosmemilton/cosmemilton-report/blob/4d48f2e/src/client/designer/cm-report-designer.tsx#L420
[designer-save]: https://github.com/cosmemilton/cosmemilton-report/blob/4d48f2e/src/client/designer/cm-report-designer.tsx#L453
[storage]: https://github.com/cosmemilton/cosmemilton-report/blob/4d48f2e/src/core/storage/local-storage-adapter.ts#L129
[adapter]: https://github.com/cosmemilton/cosmemilton-report/blob/4d48f2e/src/core/storage/adapter.ts#L26
[preview-start]: https://github.com/cosmemilton/cosmemilton-report/blob/4d48f2e/src/client/preview/cm-report-pdf-preview.tsx#L90
[preview-fail]: https://github.com/cosmemilton/cosmemilton-report/blob/4d48f2e/src/client/preview/cm-report-pdf-preview.tsx#L127
[export-error]: https://github.com/cosmemilton/cosmemilton-report/blob/4d48f2e/src/client/use-report-export.ts#L198
[copy-error]: https://github.com/cosmemilton/cosmemilton-report/blob/4d48f2e/src/client/use-report-export.ts#L225
[bench]: https://github.com/cosmemilton/cosmemilton-report/blob/4d48f2e/scripts/benchmark-pdf.mjs
[historico]: https://github.com/cosmemilton/cosmemilton-report/blob/4d48f2e/README.md#L571
[native-plan]: https://github.com/cosmemilton/cosmemilton-report/blob/4d48f2e/src/pdf/native-plan.ts#L156
[changelog]: https://github.com/cosmemilton/cosmemilton-report/blob/4d48f2e/CHANGELOG.md#L23
[group-first]: https://github.com/cosmemilton/cosmemilton-report/blob/4d48f2e/src/core/dataset.ts#L84
[group-second]: https://github.com/cosmemilton/cosmemilton-report/blob/4d48f2e/src/core/dataset.ts#L96
[summary]: https://github.com/cosmemilton/cosmemilton-report/blob/4d48f2e/src/core/summary.ts#L36-L52
[native-buffer]: https://github.com/cosmemilton/cosmemilton-report/blob/4d48f2e/src/pdf/native-render.ts#L48
[stream]: https://github.com/cosmemilton/cosmemilton-report/blob/4d48f2e/src/pdf/render.ts#L142
[composite]: https://github.com/cosmemilton/cosmemilton-report/blob/4d48f2e/src/pdf/composite.tsx#L105
