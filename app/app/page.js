'use client';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { MERC, KEY, brl, txt, dia, num, hoje, novoId, valido, soma, gerarCsv, lerCsv } from '../../lib/dados';

const CORES = ['#17221d', '#79a98c', '#d4df52', '#5e79d6', '#d97854', '#6d55a3', '#43a6a1', '#b59a31', '#ca6687', '#5f8f3e', '#d19a57', '#507c91', '#9a6651', '#88735f'];
const TELAS = { painel: 'Visão geral', nova: 'Nova compra', compras: 'Compras' };
const vazia = () => ({ id: novoId(), produto: '', pm: '', pi: '', qtd: '1' });

function Icon({ name }) {
  const paths = {
    painel: <><rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="7" rx="1" /><rect x="3" y="14" width="7" height="7" rx="1" /><rect x="14" y="14" width="7" height="7" rx="1" /></>,
    nova: <><path d="M12 5v14M5 12h14" /></>,
    compras: <><path d="M6 6h15l-2 8H8L6 3H3" /><circle cx="9" cy="19" r="1.5" /><circle cx="18" cy="19" r="1.5" /></>,
    calendar: <><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M16 3v4M8 3v4M3 10h18" /></>,
    all: <><rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="7" rx="1" /><rect x="3" y="14" width="7" height="7" rx="1" /><rect x="14" y="14" width="7" height="7" rx="1" /></>,
  };
  return <svg viewBox="0 0 24 24" aria-hidden="true">{paths[name]}</svg>;
}

export default function App() {
  const [itens, setItens] = useState([]);
  const [pronto, setPronto] = useState(false);
  const [tela, setTela] = useState('painel');
  const [filtro, setFiltro] = useState('');
  const [aviso, setAviso] = useState('Carregando suas compras…');
  const [mercado, setMercado] = useState(MERC[0]);
  const [data, setData] = useState('');
  const [linhas, setLinhas] = useState([]);
  const [editando, setEditando] = useState(false);
  const [excluir, setExcluir] = useState(null);
  const arq = useRef(null);

  useEffect(() => {
    try { setItens(JSON.parse(localStorage.getItem(KEY)) || []); setAviso('Dados disponíveis neste navegador.'); setPronto(true); }
    catch { setAviso('Não foi possível ler os dados salvos neste navegador.'); }
    setData(hoje()); setLinhas([vazia()]);
  }, []);

  function gravar(lista) {
    try { localStorage.setItem(KEY, JSON.stringify(lista)); setItens(lista); return true; }
    catch { setAviso('Não foi possível salvar neste navegador.'); return false; }
  }
  const juntar = novos => [...new Map([...itens, ...novos].map(i => [i.id, i])).values()];
  const limpar = () => { setEditando(false); setData(hoje()); setLinhas([vazia()]); };
  const mudar = (id, campo, valor) => setLinhas(ls => ls.map(l => l.id === id ? { ...l, [campo]: valor } : l));
  const converter = l => ({ id: l.id, produto: l.produto.trim(), mercado, data, pm: num(l.pm), pi: num(l.pi), qtd: num(l.qtd) });
  function sugerir(l) {
    const u = itens.filter(x => x.produto === l.produto && x.mercado === mercado).sort((a, b) => b.data.localeCompare(a.data))[0];
    if (u && !l.pm) mudar(l.id, 'pm', txt(u.pm));
  }
  function salvar(e) {
    e.preventDefault();
    const l = linhas.filter(x => x.produto || x.pm || x.pi).map(converter);
    if (!l.length || !l.every(valido)) return setAviso('Preencha nome, os dois preços e a quantidade de cada produto.');
    if (gravar(juntar(l))) { limpar(); setTela('painel'); setAviso(`${l.length} produto(s) salvo(s).`); }
  }
  function editar(i) {
    if (!editando && linhas.some(l => l.produto)) return setAviso('Salve ou limpe a compra em andamento antes de editar.');
    setEditando(true); setMercado(i.mercado); setData(i.data);
    setLinhas([{ id: i.id, produto: i.produto, pm: txt(i.pm), pi: txt(i.pi), qtd: txt(i.qtd) }]); setTela('nova');
  }
  function apagar(id) {
    if (excluir !== id) return setExcluir(id);
    gravar(itens.filter(i => i.id !== id));
  }
  function exportar() {
    if (!itens.length) return setAviso('Não há compras para exportar.');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([gerarCsv(itens)], { type: 'text/csv;charset=utf-8' }));
    a.download = `compras-${hoje()}.csv`; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }
  async function importar(e) {
    const f = e.target.files[0]; e.target.value = '';
    if (!f || !pronto) return;
    try {
      const buf = await f.arrayBuffer(); let t;
      try { t = new TextDecoder('utf-8', { fatal: true }).decode(buf); } catch { t = new TextDecoder('windows-1252').decode(buf); }
      const { novos, ruins } = lerCsv(t);
      if (gravar(juntar(novos))) setAviso(`${novos.length} linha(s) importada(s), ${ruins} ignorada(s).`);
    } catch (err) { setAviso(err.message); }
  }

  const meses = [...new Set(itens.map(i => i.data.slice(0, 7)))].sort().reverse();
  const hojeMes = hoje().slice(0, 7);
  const mes = filtro && (filtro === hojeMes || meses.includes(filtro)) ? filtro : '';
  const nomeMes = valor => valor ? `${valor.slice(5, 7)}/${valor.slice(0, 4)}` : 'Todo o período';
  const lista = itens.filter(i => i.data.startsWith(mes));
  const t = soma(lista), eco = t.m - t.i;
  const agora = new Date();
  const ultimos = [...Array(12)].map((_, k) => {
    const d = new Date(agora.getFullYear(), agora.getMonth() - 11 + k, 1);
    const m = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    return { mes: m, nome: d.toLocaleDateString('pt-BR', { month: 'short' }).replace('.', ''), ...soma(itens.filter(i => i.data.startsWith(m))) };
  });
  const max = Math.max(1, ...ultimos.flatMap(u => [u.m, u.i]));
  const mercadosAtivos = MERC.map((nome, k) => {
    const itensMercado = lista.filter(i => i.mercado === nome);
    if (!itensMercado.length) return null;
    const s = soma(itensMercado);
    return { nome, cor: CORES[k], economia: s.m - s.i };
  }).filter(Boolean);
  const porMercado = mercadosAtivos.map(m => m.economia);
  const positivo = porMercado.reduce((a, v) => a + Math.max(0, v), 0);
  let angulo = 0;
  const fatias = mercadosAtivos.map((m) => { const de = angulo; angulo += positivo ? Math.max(0, m.economia) / positivo * 360 : 0; return `${m.cor} ${de}deg ${angulo}deg`; });
  const topo = lista.filter(i => i.pm > i.pi).sort((a, b) => (b.pm - b.pi) * b.qtd - (a.pm - a.pi) * a.qtd).slice(0, 5);
  const grupos = {};
  for (const i of lista) (grupos[`${i.data}|${i.mercado}`] ??= []).push(i);
  const form = soma(linhas.map(converter).filter(valido));

  return (
    <div className="app-shell">
      <aside className="app-sidebar">
        <Link className="app-brand" href="/" aria-label="Saving - página inicial"><span className="brand-symbol">S</span><span>Saving</span></Link>
        <nav className="app-nav" aria-label="Navegação principal">
          {Object.entries(TELAS).map(([k, n]) => k === 'compras'
            ? <button key={k} aria-current={tela === k ? 'page' : undefined} onClick={() => setTela(k)}><span className="nav-icon"><Icon name={k} /></span><span className="nav-label">{n}</span></button>
            : k === 'nova'
              ? <button key={k} aria-current={tela === k ? 'page' : undefined} onClick={() => setTela(k)}><span className="nav-icon"><Icon name={k} /></span><span className="nav-label">{n}</span></button>
              : <button key={k} aria-current={tela === k ? 'page' : undefined} onClick={() => setTela(k)}><span className="nav-icon"><Icon name={k} /></span><span className="nav-label">{n}</span></button>)}
          <Link href="/relatorio"><span className="nav-icon"><Icon name="painel" /></span><span className="nav-label">Relatório</span></Link>
        </nav>
        <div className="app-sidebar-footer">Dados locais<br />Navegador deste dispositivo</div>
      </aside>

      <main className="app-main">
        <div className="app-container">
          {tela !== 'nova' && <header className="app-header">
            <div><p className="app-kicker">Saving</p><h1>{TELAS[tela]}</h1></div>
            {tela !== 'compras' && <div className="month-filter" aria-label="Filtrar por período">
              <span className="month-filter-label">Período</span>
              <div className="period-buttons">
                <button type="button" className={!mes ? 'period-button active' : 'period-button'} aria-pressed={!mes} onClick={() => setFiltro('')}><span className="period-icon"><Icon name="all" /></span>Todo o período</button>
                <button type="button" className={mes === hojeMes ? 'period-button active' : 'period-button'} aria-pressed={mes === hojeMes} onClick={() => setFiltro(hojeMes)}><span className="period-icon"><Icon name="calendar" /></span>Este mês</button>
                {meses.filter(m => m !== hojeMes).map(m => <button type="button" key={m} className={mes === m ? 'period-button active' : 'period-button'} aria-pressed={mes === m} onClick={() => setFiltro(m)}><span className="period-icon"><Icon name="calendar" /></span>{nomeMes(m)}</button>)}
              </div>
            </div>}
          </header>}

          {tela === 'painel' && <>
            <section className="metric-grid" aria-label="Resumo financeiro">
              <article className={`metric-card primary${eco < 0 ? ' negative' : ''}`}><span className="metric-label">{eco < 0 ? 'Pago a mais' : 'Economia no período'}</span><strong className="metric-value">{brl(Math.abs(eco))}</strong><span className="metric-pill">{t.m ? `${(Math.abs(eco / t.m * 100)).toLocaleString('pt-BR', { maximumFractionDigits: 1 })}% ${eco < 0 ? 'acima do esperado' : 'de economia'}` : 'Sem base calculada'}</span></article>
              <article className="metric-card"><span className="metric-label">Supermercado</span><strong className="metric-value">{brl(t.m)}</strong><span className="metric-note">Preço de prateleira</span></article>
              <article className="metric-card"><span className="metric-label">Internet</span><strong className="metric-value">{brl(t.i)}</strong><span className="metric-note">{lista.length} item(ns) registrado(s)</span></article>
            </section>

            <section className="dashboard-grid">
              <article className="panel"><div className="panel-header"><div><h2>Movimento de 12 meses</h2><p>Comparação mensal por canal</p></div><div className="chart-legend"><span><i className="legend-dot market" />Supermercado</span><span><i className="legend-dot internet" />Internet</span></div></div>
                <div className="bars-v2">{ultimos.map(u => <div className="month-v2" key={u.mes} title={`${u.nome}: mercado ${brl(u.m)}, internet ${brl(u.i)}`}><div className="bar-pair"><i style={{ height: `${u.m / max * 100}%` }} /><i style={{ height: `${u.i / max * 100}%` }} /></div><span>{u.nome}</span></div>)}</div>
              </article>
              <article className="panel"><div className="panel-header"><div><h2>Economia por mercado</h2><p>Distribuição do período</p></div></div>
                <div className="donut-v2" style={{ background: positivo ? `conic-gradient(${fatias.join(',')})` : '#edf0ec' }}><div className="donut-v2-inner"><strong>{brl(eco)}</strong><span>total</span></div></div>
                {mercadosAtivos.length
                  ? <div className="market-list">{mercadosAtivos.map(m => <div className="market-row" key={m.nome}><span className="market-name"><i style={{ background: m.cor }} />{m.nome}</span><strong className={m.economia < 0 ? 'negative' : ''}>{brl(m.economia)}</strong></div>)}</div>
                  : <div className="empty-state">Nenhum mercado com lançamentos neste período.</div>}
              </article>
            </section>

            <section className="panel table-panel"><div className="panel-header"><div><h2>Maiores economias</h2><p>Produtos que mais reduziram o custo</p></div></div>
              {topo.length ? <div className="table-wrap"><table><thead><tr><th>Produto</th><th>Mercado</th><th>Data</th><th>Economia</th></tr></thead><tbody>{topo.map(i => <tr key={i.id}><td>{i.produto}</td><td>{i.mercado}</td><td>{dia(i.data)}</td><td><span className="table-savings">{brl((i.pm - i.pi) * i.qtd)}</span></td></tr>)}</tbody></table></div> : <div className="empty-state">Nenhuma economia registrada para este período.</div>}
            </section>
          </>}

          {tela === 'nova' && <div className="purchase-layout">
            <header className="app-header"><div><p className="app-kicker">{editando ? 'Editar registro' : 'Registrar compra'}</p><h1>{editando ? 'Editar compra' : 'Nova compra'}</h1></div></header>
            <form onSubmit={salvar}>
              <div className="form-grid-top"><label className="field">Comparar com<select value={mercado} onChange={e => setMercado(e.target.value)}>{MERC.map(m => <option key={m}>{m}</option>)}</select></label><label className="field">Data da compra<input type="date" required value={data} onChange={e => setData(e.target.value)} /></label></div>
              {linhas.map(l => {
                const i = converter(l), v = (i.pm - i.pi) * i.qtd;
                const campo = (rotulo, k, extra) => <label className="field">{rotulo}<input value={l[k]} onChange={e => mudar(l.id, k, e.target.value)} {...extra} /></label>;
                return <div className="product-card" key={l.id}>
                  <label className="field">Produto<input list="nomes" maxLength={80} value={l.produto} onChange={e => mudar(l.id, 'produto', e.target.value)} onBlur={() => sugerir(l)} placeholder="Ex.: Arroz 5 kg" /></label>
                  {campo('No mercado (un.)', 'pm', { inputMode: 'decimal', placeholder: '0,00' })}
                  {campo('Na internet (un.)', 'pi', { inputMode: 'decimal', placeholder: '0,00' })}
                  {campo('Quantidade', 'qtd', { inputMode: 'decimal' })}
                  <div className="product-card-actions"><span>{Number.isFinite(v) ? `${v < 0 ? 'A mais' : 'Economia'}: ${brl(Math.abs(v))}` : 'Preencha os valores'}</span><button type="button" className="text-button" onClick={() => setLinhas(linhas.length > 1 ? linhas.filter(x => x.id !== l.id) : [vazia()])}>Remover</button></div>
                </div>;
              })}
              {!editando && <button type="button" className="add-product" onClick={() => setLinhas([...linhas, vazia()])}>Adicionar outro produto</button>}
              <div className="purchase-summary"><div className="summary-item"><span>No supermercado</span><strong>{brl(form.m)}</strong></div><div className="summary-item"><span>Na internet</span><strong>{brl(form.i)}</strong></div><div className="summary-item"><span>{form.m < form.i ? 'Você paga a mais' : 'Você economiza'}</span><strong>{brl(Math.abs(form.m - form.i))}</strong></div></div>
              <button className="save-button" disabled={!pronto}>{editando ? 'Salvar alterações' : 'Salvar compra'}</button>
              <p><button type="button" className="text-button" onClick={limpar}>Limpar formulário</button></p>
              <datalist id="nomes">{[...new Set(itens.map(i => i.produto))].map(n => <option key={n} value={n} />)}</datalist>
            </form>
          </div>}

          {tela === 'compras' && <section className="commerce-layout">
            <header className="app-header"><div><p className="app-kicker">Histórico</p><h1>Compras</h1></div></header>
            <div className="commerce-tools"><button className="tool-button primary" onClick={exportar}>Exportar CSV</button><button className="tool-button" disabled={!pronto} onClick={() => arq.current.click()}>Importar CSV</button><input ref={arq} type="file" accept=".csv,text/csv" hidden onChange={importar} /></div>
            {!lista.length && <div className="panel empty-state">Nenhuma compra ainda.</div>}
            {Object.keys(grupos).sort().reverse().map(k => {
              const [d, m] = k.split('|'), s = soma(grupos[k]);
              return <details className="purchase-group" key={k}><summary>{dia(d)} · {m} · {s.m < s.i ? 'a mais ' : 'economia de '}{brl(Math.abs(s.m - s.i))}</summary>
                {grupos[k].map(i => <div className="purchase-item" key={i.id}><div className="purchase-item-main"><b>{i.produto}</b><b className={i.pm < i.pi ? 'negative' : ''}>{brl((i.pm - i.pi) * i.qtd)}</b></div><div className="purchase-item-meta"><span>{txt(i.qtd)} un. · mercado {brl(i.pm)} · internet {brl(i.pi)}</span><span className="purchase-actions"><button onClick={() => editar(i)}>Editar</button><button onClick={() => apagar(i.id)}>{excluir === i.id ? 'Confirmar' : 'Excluir'}</button></span></div></div>)}
              </details>;
            })}
          </section>}
          <p className="form-status" role="status">{aviso}</p>
        </div>
      </main>
    </div>
  );
}
