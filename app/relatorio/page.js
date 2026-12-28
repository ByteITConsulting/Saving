'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { MERC, KEY, brl, txt, dia, hoje, soma } from '../../lib/dados';

function Tabela({ titulo, coluna, grupos }) {
  return (
    <div className="card"><h2>{titulo}</h2><div className="scroll"><table>
      <thead><tr><th>{coluna}</th><th>Supermercado</th><th>Internet</th><th>Economia</th></tr></thead>
      <tbody>{grupos.map(([nome, itens]) => {
        const s = soma(itens);
        return <tr key={nome}><td>{nome}</td><td>{brl(s.m)}</td><td>{brl(s.i)}</td><td><span className={s.m < s.i ? 'badge neg' : 'badge'}>{brl(s.m - s.i)}</span></td></tr>;
      })}</tbody>
    </table></div></div>
  );
}
const agrupar = (lista, chave) => Object.entries(lista.reduce((g, i) => { (g[chave(i)] ??= []).push(i); return g; }, {}));

export default function Relatorio() {
  const [itens, setItens] = useState([]);
  const [inicio, setInicio] = useState('');
  const [fim, setFim] = useState('');
  const [erro, setErro] = useState('');

  useEffect(() => {
    try { setItens(JSON.parse(localStorage.getItem(KEY)) || []); }
    catch { setErro('Não foi possível ler os dados salvos neste navegador.'); }
    const ano = hoje().slice(0, 4);
    setInicio(`${ano}-01-01`); setFim(`${ano}-12-31`);
  }, []);

  const periodo = (a, b) => { setInicio(a); setFim(b); };
  const anos = [...new Set([hoje().slice(0, 4), ...itens.map(i => i.data.slice(0, 4))])].sort().reverse();
  const anoAtual = anos.find(a => inicio === `${a}-01-01` && fim === `${a}-12-31`) || '';
  const invertido = inicio && fim && inicio > fim;
  // data vazia significa "sem limite"
  const lista = itens.filter(i => (!inicio || i.data >= inicio) && (!fim || i.data <= fim)).sort((a, b) => a.data.localeCompare(b.data));
  const t = soma(lista), eco = t.m - t.i;

  function mesAtual() {
    const [a, m] = hoje().split('-').map(Number);
    const p = `${a}-${String(m).padStart(2, '0')}`;
    periodo(`${p}-01`, `${p}-${new Date(a, m, 0).getDate()}`);
  }

  return (
    <>
      <nav><b>Poupei</b><Link href="/app/">Painel</Link><Link href="/relatorio" aria-current="page">Relatório</Link></nav>
      <main>
        <div className="head"><h1>Relatório de economia</h1><button className="imprimir" onClick={() => window.print()}>Imprimir / salvar PDF</button></div>
        <div className="periodo">
          <label>Data inicial<input type="date" value={inicio} onChange={e => setInicio(e.target.value)} /></label>
          <label>Data final<input type="date" value={fim} onChange={e => setFim(e.target.value)} /></label>
          <label>Ou escolha o ano<select value={anoAtual} onChange={e => e.target.value && periodo(`${e.target.value}-01-01`, `${e.target.value}-12-31`)}>
            <option value="">Personalizado</option>{anos.map(a => <option key={a}>{a}</option>)}
          </select></label>
        </div>
        <div className="atalhos"><button onClick={mesAtual}>Este mês</button><button onClick={() => periodo('', '')}>Todo o período</button></div>
        <p className="mut">Período: {inicio ? dia(inicio) : 'início'} a {fim ? dia(fim) : 'hoje em diante'}</p>
        {erro && <p className="neg">{erro}</p>}
        {invertido ? <p className="neg">A data inicial é posterior à data final.</p> : !lista.length ? <p className="mut">Nenhuma compra neste período.</p> : <section>
          <div className="grid">
            <div className="card">{eco < 0 ? 'Pago a mais' : 'Economizado'}<strong className={eco < 0 ? 'neg' : ''}>{brl(Math.abs(eco))}</strong>
              <span className="mut">{(t.m ? eco / t.m * 100 : 0).toLocaleString('pt-BR', { maximumFractionDigits: 1 })}% de desconto</span></div>
            <div className="card">No supermercado seria<strong>{brl(t.m)}</strong></div>
            <div className="card">Pago na internet<strong>{brl(t.i)}</strong><span className="mut">{lista.length} item(ns)</span></div>
          </div>
          <Tabela titulo="Por supermercado" coluna="Mercado" grupos={MERC.map(m => [m, lista.filter(i => i.mercado === m)]).filter(([, itens]) => itens.length)} />
          <Tabela titulo="Por mês" coluna="Mês" grupos={agrupar(lista, i => `${i.data.slice(5, 7)}/${i.data.slice(0, 4)}`)} />
          <div className="card"><h2>Compras do período</h2><div className="scroll"><table>
            <thead><tr><th>Data</th><th>Produto</th><th>Mercado</th><th>Qtd.</th><th>Economia</th></tr></thead>
            <tbody>{lista.map(i => <tr key={i.id}><td>{dia(i.data)}</td><td>{i.produto}</td><td>{i.mercado}</td><td>{txt(i.qtd)}</td><td className={i.pm < i.pi ? 'neg' : ''}>{brl((i.pm - i.pi) * i.qtd)}</td></tr>)}</tbody>
          </table></div></div>
        </section>}
      </main>
    </>
  );
}
