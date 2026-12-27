export const MERC = [
  'São Vicente',
  'Atacadão',
  'Pão de Açúcar',
  'Alvorada',
  'São Caetano',
  'Carrefour',
  'Extra',
  'Tenda',
  'Delta',
  'Vip 10',
  'Parana',
  'Bom Lugar',
  'Dia',
  'Pague Menos',
];
export const KEY = 'economia-compras';
const COLS = ['id', 'produto', 'mercado', 'data', 'preco_mercado', 'preco_internet', 'quantidade'];
export const brl = v => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
export const txt = v => String(v).replace('.', ',');
export const dia = d => d.split('-').reverse().join('/');
export const num = s => { s = String(s).replace(/[R$\s]/g, ''); if (s.includes(',')) s = s.replace(/\./g, '').replace(',', '.'); return s ? Number(s) : NaN; };
export const hoje = () => { const d = new Date(); return new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10); };
export const novoId = () => 'c' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
export const valido = i => i.produto && i.pm >= 0 && i.pi >= 0 && i.qtd > 0;
export const soma = l => l.reduce((a, i) => ({ m: a.m + i.pm * i.qtd, i: a.i + i.pi * i.qtd }), { m: 0, i: 0 });

const chave = v => v.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
const cel = v => { v = String(v); if (/^[=+\-@]/.test(v)) v = "'" + v; return /[;"\r\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; };

export const gerarCsv = itens => '\ufeff' + [COLS, ...itens.map(i => [i.id, i.produto, i.mercado, i.data, txt(i.pm), txt(i.pi), txt(i.qtd)])]
  .map(r => r.map(cel).join(';')).join('\r\n');

function separar(t) {
  t = t.replace(/^\ufeff/, '');
  const sep = t.split('\n')[0].includes(';') ? ';' : ',';
  const L = []; let r = [], c = '', q = false;
  for (let k = 0; k < t.length; k++) {
    const x = t[k];
    if (q) { if (x === '"') { if (t[k + 1] === '"') { c += '"'; k++; } else q = false; } else c += x; }
    else if (x === '"' && !c) q = true;
    else if (x === sep) { r.push(c); c = ''; }
    else if (x === '\n') { r.push(c); L.push(r); r = []; c = ''; }
    else if (x !== '\r') c += x;
  }
  if (c || r.length) { r.push(c); L.push(r); }
  return L.filter(l => l.some(v => v.trim()));
}
function dataIso(v) {
  v = v.trim();
  const m = v.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (m) v = `${m[3]}-${m[2].padStart(2, '0')}-${m[1].padStart(2, '0')}`;
  const d = new Date(v + 'T00:00:00Z');
  return /^\d{4}-\d{2}-\d{2}$/.test(v) && !isNaN(d) && d.toISOString().startsWith(v) ? v : '';
}
export function lerCsv(t) {
  const [cab = [], ...linhas] = separar(t);
  const pos = COLS.map(n => cab.findIndex(h => chave(h) === n));
  if (pos.slice(1).includes(-1)) throw new Error('O CSV precisa das colunas: ' + COLS.slice(1).join(', ') + '.');
  const vistos = {}, novos = []; let ruins = 0;
  for (const l of linhas) {
    const [id, prod, merc, dt, pm, pi, qtd] = pos.map(p => (l[p] || '').trim());
    const i = { produto: prod.replace(/^'(?=[=+\-@])/, '').slice(0, 80), mercado: MERC.find(m => chave(m) === chave(merc)), data: dataIso(dt), pm: num(pm), pi: num(pi), qtd: num(qtd) };
    if (!i.mercado || !i.data || !valido(i)) { ruins++; continue; }
    const base = JSON.stringify(i);
    vistos[base] = (vistos[base] || 0) + 1;
    let h = 0; for (const x of base + vistos[base]) h = (h * 31 + x.charCodeAt(0)) >>> 0;
    novos.push({ ...i, id: /^[A-Za-z0-9_-]{1,60}$/.test(id) ? id : 'i' + h.toString(36) });
  }
  return { novos, ruins };
}
