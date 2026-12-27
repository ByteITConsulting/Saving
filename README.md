# Saving
Controle de economia nas compras pela internet (Next.js, exportação estática).

- Página inicial pública: `/`
- Aplicativo: `/app/`
- Relatórios: `/relatorio/`
- Rodar localmente: `npm install && npm run dev`
- Deploy: pushes na branch `main` e execuções manuais acionam o workflow de GitHub Actions em `.github/workflows/deploy-pages.yml`, que faz o build e publica no GitHub Pages.
- Configuração do Pages: em Settings > Pages, escolha "GitHub Actions" como Source.
- Os dados ficam no navegador (localStorage). Use Exportar/Importar CSV como backup.
