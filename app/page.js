import Link from 'next/link';

const recursos = [
  {
    titulo: 'Compare com clareza',
    texto: 'Registre o preço no supermercado e na internet para cada produto e veja a diferença por item e por compra.',
  },
  {
    titulo: 'Acompanhe sua economia',
    texto: 'Organize compras por mês e supermercado e acompanhe quanto foi economizado ao longo do tempo.',
  },
  {
    titulo: 'Dados sob seu controle',
    texto: 'As informações ficam no navegador. Faça backup ou restaure seu histórico com arquivos CSV.',
  },
];

export default function Home() {
  const softwareSchema = {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: 'Saving',
    applicationCategory: 'FinanceApplication',
    operatingSystem: 'Web',
    description: 'Compare preços de supermercado e internet e acompanhe sua economia nas compras.',
    url: 'https://byteitconsulting.github.io/Saving/',
  };

  return (
    <main className="landing">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(softwareSchema) }} />

      <nav className="landing-nav" aria-label="Navegação principal">
        <Link className="landing-brand" href="/" aria-label="Saving - página inicial">
          <span className="brand-mark" aria-hidden="true">S</span>
          <span>Saving</span>
        </Link>
        <Link className="nav-action" href="/app/">Ir para o dashboard</Link>
      </nav>

      <section className="hero">
        <div className="hero-copy">
          <p className="eyebrow">Controle simples de economia</p>
          <h1>Descubra quanto você realmente economiza nas compras online.</h1>
          <p className="hero-lede">Compare preços de supermercado e internet, organize seu histórico e transforme cada compra em uma decisão mais consciente.</p>
          <div className="hero-actions">
            <Link className="button primary" href="/app/">Ir para o dashboard</Link>
            <a className="button secondary" href="#como-funciona">Como funciona</a>
          </div>
          <p className="privacy-note">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2 4.5 5v5.6c0 5.1 3.2 9.8 7.5 11.4 4.3-1.6 7.5-6.3 7.5-11.4V5L12 2Zm0 2.1 5.5 2.2v4.3c0 4-2.3 7.8-5.5 9.3-3.2-1.5-5.5-5.3-5.5-9.3V6.3L12 4.1Z"/><path d="m10.7 15.8-3-3 1.4-1.4 1.6 1.6 4.2-4.2 1.4 1.4-5.6 5.6Z"/></svg>
            Seus dados ficam somente neste navegador.
          </p>
        </div>

        <div className="product-preview" aria-label="Prévia do painel Saving">
          <div className="preview-top">
            <div>
              <span>Painel</span>
              <strong>Resumo do período</strong>
            </div>
            <span className="preview-period">Este mês</span>
          </div>
          <div className="preview-stats">
            <article>
              <span>Economizado</span>
              <strong>R$ 184,20</strong>
              <small>13,6% de desconto</small>
            </article>
            <article>
              <span>Supermercado</span>
              <strong>R$ 1.352,00</strong>
            </article>
            <article>
              <span>Internet</span>
              <strong>R$ 1.167,80</strong>
            </article>
          </div>
          <div className="preview-chart">
            <div className="chart-heading">
              <span>Economia nos últimos meses</span>
              <span className="legend"><i />Internet <i />Mercado</span>
            </div>
            <div className="bars" aria-hidden="true">
              {[42, 58, 49, 72, 64, 86].map((height, index) => (
                <div className="bar-group" key={index}>
                  <i style={{ height: `${height}%` }} />
                  <b style={{ height: `${Math.max(24, height - 12)}%` }} />
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="proof" aria-label="Principais características">
        <div><strong>Preço a preço</strong><span>Comparação simples por produto</span></div>
        <div><strong>Histórico organizado</strong><span>Visualização por período</span></div>
        <div><strong>Privacidade local</strong><span>Sem conta obrigatória</span></div>
      </section>

      <section className="section" id="como-funciona">
        <div className="section-heading">
          <p className="eyebrow">Como funciona</p>
          <h2>Da comparação ao histórico em poucos passos.</h2>
        </div>
        <div className="steps">
          <article><span>01</span><h3>Cadastre os preços</h3><p>Informe o produto, o preço no supermercado e o preço encontrado na internet.</p></article>
          <article><span>02</span><h3>Veja a diferença</h3><p>O Saving calcula a economia ou o valor a mais de acordo com a quantidade.</p></article>
          <article><span>03</span><h3>Acompanhe o período</h3><p>Consulte seus registros e identifique padrões de economia por mercado e mês.</p></article>
        </div>
      </section>

      <section className="section features">
        <div className="section-heading">
          <p className="eyebrow">Recursos</p>
          <h2>Informação útil para decidir onde comprar.</h2>
        </div>
        <div className="feature-grid">
          {recursos.map((recurso) => (
            <article key={recurso.titulo}>
              <span className="feature-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24"><path d="M4 19V9m5 10V5m5 14v-7m5 7V3" /></svg>
              </span>
              <h3>{recurso.titulo}</h3>
              <p>{recurso.texto}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="section faq">
        <div className="section-heading">
          <p className="eyebrow">Perguntas frequentes</p>
          <h2>O essencial antes de começar.</h2>
        </div>
        <div className="faq-list">
          <details><summary>Preciso criar uma conta?</summary><p>Não. O aplicativo pode ser usado diretamente no navegador, sem conta obrigatória.</p></details>
          <details><summary>Onde meus dados são armazenados?</summary><p>Os dados são armazenados no armazenamento local do seu navegador. Limpar os dados do navegador pode apagar o histórico.</p></details>
          <details><summary>Posso fazer backup?</summary><p>Sim. O aplicativo permite exportar seus registros em CSV e importar um arquivo posteriormente.</p></details>
        </div>
      </section>

      <section className="cta">
        <div>
          <p className="eyebrow">Comece pela próxima compra</p>
          <h2>Compare preços e veja a economia com números claros.</h2>
        </div>
        <Link className="button primary" href="/app/">Acessar o dashboard</Link>
      </section>

      <footer>
        <div className="landing-brand"><span className="brand-mark" aria-hidden="true">S</span><span>Saving</span></div>
        <p>Controle de economia nas compras online.</p>
      </footer>
    </main>
  );
}
