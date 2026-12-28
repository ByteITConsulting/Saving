# Saving

**Saving** é uma aplicação web para comparar preços de supermercado e internet e acompanhar a economia ou o custo adicional das compras ao longo do tempo.

O projeto usa Next.js, React e exportação estática. Os dados ficam armazenados no navegador do usuário e podem ser exportados ou restaurados por meio de arquivos CSV.

## Funcionalidades

- Cadastro de produtos com preço no mercado, preço na internet e quantidade.
- Comparação entre valores de mercado e internet.
- Histórico de compras por data e supermercado.
- Painel com resumo financeiro, evolução mensal e economia por mercado.
- Filtros por período e navegação entre painel, nova compra e compras.
- Relatório por período com consolidação por mercado e mês.
- Exportação e importação de dados em CSV.
- Armazenamento local, sem conta obrigatória ou envio dos dados para um servidor.

## Páginas

| Página | Caminho no projeto | Descrição |
| --- | --- | --- |
| Início | `/` | Apresentação da aplicação e acesso ao painel |
| Aplicativo | `/app/` | Cadastro de compras e acompanhamento do painel |
| Relatório | `/relatorio/` | Consolidação e impressão ou salvamento em PDF |

Em produção no GitHub Pages, os caminhos são publicados abaixo do base path `/Saving`, por exemplo: `https://byteitconsulting.github.io/Saving/app/`.

## Tecnologias

- Next.js 16
- React 19
- JavaScript
- CSS global
- Exportação estática com `output: 'export'`
- GitHub Actions e GitHub Pages

## Pré-requisitos

- Node.js 24 recomendado, conforme o workflow de deploy.
- npm.

## Executar localmente

1. Instale as dependências:

   ```bash
   npm install
   ```

2. Inicie o servidor de desenvolvimento:

   ```bash
   npm run dev
   ```

3. Acesse `http://localhost:3000`.

Como `next.config.mjs` aplica o base path `/Saving` apenas em produção, as rotas locais normalmente são acessadas sem o prefixo:

- `http://localhost:3000/`
- `http://localhost:3000/app/`
- `http://localhost:3000/relatorio/`

## Gerar a versão estática

```bash
npm run build
```

Os arquivos gerados são gravados no diretório `out/`.

## Dados e privacidade

Os registros são armazenados no `localStorage` do navegador, sob a chave `economia-compras`.

Os dados:

- permanecem no navegador utilizado;
- não são sincronizados automaticamente entre dispositivos;
- podem ser perdidos quando o armazenamento do site é apagado pelo navegador;
- devem ser exportados regularmente para servir como backup.

Ao acessar o aplicativo em outro navegador, domínio ou perfil, será necessário importar o CSV exportado.

## Importar e exportar CSV

Na tela **Compras**, use:

- **Exportar CSV** para baixar os registros atuais.
- **Importar CSV** para restaurar ou adicionar registros.

O CSV gerado pelo aplicativo contém os campos:

- `id`
- `produto`
- `mercado`
- `data`
- `preco_mercado`
- `preco_internet`
- `quantidade`

A importação aceita mercados definidos em `lib/dados.js`. Linhas com mercado não reconhecido, data inválida ou valores inconsistentes podem ser ignoradas.

## Estrutura do projeto

```text
app/
├── app/page.js         # painel e fluxos de compras
├── relatorio/page.js   # relatório e impressão
├── page.js             # página inicial
├── layout.js           # layout e metadados globais
└── globals.css         # estilos globais
lib/
└── dados.js            # mercados, cálculos, CSV e utilitários
.github/workflows/
└── deploy-pages.yml    # build e publicação no GitHub Pages
next.config.mjs         # exportação estática e base path
```

## Deploy no GitHub Pages

O workflow [deploy-pages.yml](.github/workflows/deploy-pages.yml) executa o build e publica o diretório `out/` nas ações de push na branch `main` ou mediante execução manual.

No repositório do GitHub:

1. Abra **Settings > Pages**.
2. Em **Build and deployment > Source**, selecione **GitHub Actions**.
3. Faça push na branch `main` ou execute o workflow manualmente.

É necessário manter o nome do repositório e o base path `/Saving` alinhados. Se o projeto for publicado em outro repositório ou domínio, revise `next.config.mjs` e os caminhos públicos.

## Contribuição

1. Faça um fork do projeto.
2. Crie uma branch para sua alteração.
3. Execute `npm run build` antes de abrir um pull request.
4. Descreva o problema, a solução e o impacto na interface ou nos dados.

## Licença

Consulte o arquivo [LICENSE](LICENSE).
