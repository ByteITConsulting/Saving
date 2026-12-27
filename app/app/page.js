'use client';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { MERC, KEY, brl, txt, dia, num, hoje, novoId, valido, soma, gerarCsv, lerCsv } from '../../lib/dados';

const CORES = ['var(--g)', 'var(--lil)', 'var(--peach)'];
const TELAS = { painel: 'Painel', nova: 'Nova compra', compras: 'Compras' };
const vazia = () => ({ id: novoId(), produto: '', pm: '', pi: '', qtd: '1' });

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
    try { setItens(JSON.parse(localStorage.getItem(KEY)) || []); setAviso('Suas compras ficam salvas somente neste navegador.'); setPronto(true); }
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
  const mes = meses.includes(filtro) ? filtro : '';
  const lista = itens.filter(i => i.data.startsWith(mes));
  const t = soma(lista), eco = t.m - t.i;
  const agora = new Date();
  const ultimos = [...Array(12)].map((_, k) => {
    const d = new Date(agora.getFullYear(), agora.getMonth() - 11 + k, 1);
    const m = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    return { mes: m, nome: d.toLocaleDateString('pt-BR', { month: 'short' }).replace('.', ''), ...soma(itens.filter(i => i.data.startsWith(m))) };
  });
  const max = Math.max(1, ...ultimos.flatMap(u => [u.m, u.i]));
  const porMercado = MERC.map(n => { const s = soma(lista.filter(i => i.mercado === n)); return s.m - s.i; });
  const positivo = porMercado.reduce((a, v) => a + Math.max(0, v), 0);
  let angulo = 0;
  const fatias = porMercado.map((v, k) => { const de = angulo; angulo += positivo ? Math.max(0, v) / positivo * 360 : 0; return `${CORES[k]} ${de}deg ${angulo}deg`; });
  const topo = lista.filter(i => i.pm > i.pi).sort((a, b) => (b.pm - b.pi) * b.qtd - (a.pm - a.pi) * a.qtd).slice(0, 5);
  const grupos = {};
  for (const i of lista) (grupos[`${i.data}|${i.mercado}`] ??= []).push(i);
  const form = soma(linhas.map(converter).filter(valido));

  return (
    <>
      <nav><Link className="brand" href="/">Saving</Link>{Object.entries(TELAS).map(([k, n]) => <button key={k} aria-current={tela === k ? 'page' : undefined} onClick={() => setTela(k)}>{n}</button>)}<Link href="/relatorio">Relatório</Link></nav>
      <main>
        <div className="head">
          <h1>{TELAS[tela]}</h1>
          {tela !== 'nova' && <select aria-label="Filtrar por mês" value={mes} onChange={e => setFiltro(e.target.value)}>
            <option value="">Todo o período</option>
            {meses.map(m => <option key={m} value={m}>{m.slice(5)}/{m.slice(0, 4)}</option>)}
          </select>}
        </div>

        {tela === 'painel' && <section>
          <div className="grid">
            <div className="card">{eco < 0 ? 'Pago a mais' : 'Economizado'}<strong className={eco < 0 ? 'neg' : ''}>{brl(Math.abs(eco))}</strong>
              <span className="badge">{(t.m ? Math.abs(eco / t.m * 100) : 0).toLocaleString('pt-BR', { maximumFractionDigits: 1 })}{eco < 0 ? '% mais caro' : '% de desconto'}</span></div>
            <div className="card">No supermercado seria<strong>{brl(t.m)}</strong><span className="mut">Preço de prateleira</span></div>
            <div className="card">Pago na internet<strong>{brl(t.i)}</strong><span className="mut">{lista.length} item(ns)</span></div>
          </div>
          <div className="charts">
            <div className="card"><h2>Últimos 12 meses</h2>
              <div className="mut"><i className="dot" style={{ background: 'var(--lil)' }} />Supermercado <i className="dot" style={{ background: 'var(--g)' }} />Internet</div>
              <div className="bars">{ultimos.map(u => <div className="mes" key={u.mes} title={`${u.nome}: mercado ${brl(u.m)}, internet ${brl(u.i)}`}>
                <div className="par"><i style={{ height: `${u.m / max * 100}%` }} /><i style={{ height: `${u.i / max * 100}%` }} /></div><span>{u.nome}</span></div>)}</div>
            </div>
            <div className="card"><h2>Economia por supermercado</h2>
              <div id="donut" style={{ background: positivo ? `conic-gradient(${fatias.join(',')})` : 'var(--soft)' }}><div>{brl(eco)}</div></div>
              {MERC.map((n, k) => <div className="line" key={n}><span><i className="dot" style={{ background: CORES[k] }} />{n}</span><b className={porMercado[k] < 0 ? 'neg' : ''}>{brl(porMercado[k])}</b></div>)}
            </div>
          </div>
          <div className="card"><h2>Onde você mais economizou</h2><div className="scroll"><table>
            <thead><tr><th>Produto</th><th>Mercado</th><th>Data</th><th>Economia</th></tr></thead>
            <tbody>{topo.map(i => <tr key={i.id}><td>{i.produto}</td><td>{i.mercado}</td><td>{dia(i.data)}</td><td><span className="badge">{brl((i.pm - i.pi) * i.qtd)}</span></td></tr>)}</tbody>
          </table></div></div>
        </section>}

        {tela === 'nova' && <form id="f" onSubmit={salvar}>
          <div className="top">
            <label>Comparar com<select value={mercado} onChange={e => setMercado(e.target.value)}>{MERC.map(m => <option key={m}>{m}</option>)}</select></label>
            <label>Data da compra<input type="date" required value={data} onChange={e => setData(e.target.value)} /></label>
          </div>
          {linhas.map(l => {
            const i = converter(l), v = (i.pm - i.pi) * i.qtd;
            const campo = (rotulo, k, extra) => <label>{rotulo}<input value={l[k]} onChange={e => mudar(l.id, k, e.target.value)} {...extra} /></label>;
            return <div className="prod" key={l.id}>
              <label className="nome">Produto<input list="nomes" maxLength={80} value={l.produto} onChange={e => mudar(l.id, 'produto', e.target.value)} onBlur={() => sugerir(l)} /></label>
              {campo('No mercado (un.)', 'pm', { inputMode: 'decimal', placeholder: '0,00' })}
              {campo('Na internet (un.)', 'pi', { inputMode: 'decimal', placeholder: '0,00' })}
              {campo('Qtd.', 'qtd', { inputMode: 'decimal' })}
              <div className="line"><span className="mut">{Number.isFinite(v) ? `${v < 0 ? 'A mais' : 'Economia'}: ${brl(Math.abs(v))}` : ''}</span>
                <button type="button" onClick={() => setLinhas(linhas.length > 1 ? linhas.filter(x => x.id !== l.id) : [vazia()])}>Remover</button></div>
            </div>;
          })}
          {!editando && <button type="button" id="add" onClick={() => setLinhas([...linhas, vazia()])}>+ Adicionar outro produto</button>}
          <div className="resumo">
            <div className="line"><span>No supermercado seria</span><b>{brl(form.m)}</b></div>
            <div className="line"><span>Na internet</span><b>{brl(form.i)}</b></div>
            <div className="line"><span>{form.m < form.i ? 'Você paga a mais' : 'Você economiza'}</span><b>{brl(Math.abs(form.m - form.i))}</b></div>
          </div>
          <button className="main" disabled={!pronto}>{editando ? 'Salvar alterações' : 'Salvar compra'}</button>
          <p><button type="button" onClick={limpar}>Limpar formulário</button></p>
          <datalist id="nomes">{[...new Set(itens.map(i => i.produto))].map(n => <option key={n} value={n} />)}</datalist>
        </form>}

        {tela === 'compras' && <section>
          <div className="csv"><button onClick={exportar}>Exportar CSV</button><button disabled={!pronto} onClick={() => arq.current.click()}>Importar CSV</button>
            <input ref={arq} type="file" accept=".csv,text/csv" hidden onChange={importar} /></div>
          {!lista.length && <p className="mut">Nenhuma compra ainda.</p>}
          {Object.keys(grupos).sort().reverse().map(k => {
            const [d, m] = k.split('|'), s = soma(grupos[k]);
            return <details key={k}><summary>{dia(d)}, {m}: {s.m < s.i ? 'a mais ' : 'economia de '}{brl(Math.abs(s.m - s.i))}</summary>
              {grupos[k].map(i => <div className="it" key={i.id}>
                <div className="line"><b>{i.produto}</b><b className={i.pm < i.pi ? 'neg' : ''}>{brl((i.pm - i.pi) * i.qtd)}</b></div>
                <div className="line"><span className="mut">{txt(i.qtd)} un. Mercado {brl(i.pm)}, internet {brl(i.pi)}</span>
                  <span><button onClick={() => editar(i)}>Editar</button><button onClick={() => apagar(i.id)}>{excluir === i.id ? 'Confirmar exclusão' : 'Excluir'}</button></span></div>
              </div>)}
            </details>;
          })}
        </section>}
        <p className="mut" role="status">{aviso}</p>
      </main>
    </>
  );
}
