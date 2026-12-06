// SpinYT — utilitaires génériques (DOM, aléatoire, format, fichiers, toast).

export const PALETTE = ['#C6452C','#3E5468','#5C7A4C','#B07A1E','#6B4A6E','#2F6E75','#8A5A2B','#4A5A8A','#8A6A9E','#6E6C62'];

export function $(sel, root = document) { return root.querySelector(sel); }
export function $$(sel, root = document) { return Array.from(root.querySelectorAll(sel)); }

export function el(tag, attrs = {}, children = []) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v === null || v === undefined || v === false) continue;
    if (k === 'class') node.className = v;
    else if (k === 'html') node.innerHTML = v;
    else if (k === 'text') node.textContent = v;
    else if (k === 'style' && typeof v === 'object') Object.assign(node.style, v);
    else if (k.startsWith('on') && typeof v === 'function') node.addEventListener(k.slice(2).toLowerCase(), v);
    else if (k === 'dataset') Object.assign(node.dataset, v);
    else node.setAttribute(k, v);
  }
  (Array.isArray(children) ? children : [children]).forEach(c => {
    if (c === null || c === undefined) return;
    node.appendChild(typeof c === 'string' || typeof c === 'number' ? document.createTextNode(String(c)) : c);
  });
  return node;
}

export function escapeHtml(str = '') {
  return String(str).replace(/[&<>"']/g, m => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[m]));
}

let _uid = 0;
export function uid(prefix = 'id') {
  _uid++;
  return `${prefix}_${Date.now().toString(36)}${_uid.toString(36)}${Math.random().toString(36).slice(2, 6)}`;
}

export function clamp(v, min, max) { return Math.max(min, Math.min(max, v)); }
export function rand(min, max) { return Math.random() * (max - min) + min; }
export function randInt(min, max) { return Math.floor(rand(min, max + 1)); }
export function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
export function pickMany(arr, n) {
  const copy = [...arr]; const out = [];
  n = Math.min(n, copy.length);
  for (let i = 0; i < n; i++) out.push(copy.splice(Math.floor(Math.random() * copy.length), 1)[0]);
  return out;
}
export function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
export function weightedPick(items, weightFn = x => x.weight || 1) {
  const total = items.reduce((s, x) => s + Math.max(0, weightFn(x)), 0);
  if (total <= 0) return pick(items);
  let r = Math.random() * total;
  for (const x of items) { r -= Math.max(0, weightFn(x)); if (r <= 0) return x; }
  return items[items.length - 1];
}
export function byWeight(list) { // renvoie les probabilités normalisées en %
  const total = list.reduce((s, x) => s + Math.max(0, x.weight || 0), 0) || 1;
  return list.map(x => ({ ...x, pct: (Math.max(0, x.weight || 0) / total) * 100 }));
}

export function fmtNum(n) { return new Intl.NumberFormat('fr-FR').format(n); }
export function fmtDate(ts) { return new Date(ts).toLocaleString('fr-FR', { dateStyle: 'medium', timeStyle: 'short' }); }
export function slug(str = '') { return str.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/(^-|-$)/g,''); }

export function download(filename, text, type = 'application/json') {
  const blob = new Blob([text], { type });
  const a = el('a', { href: URL.createObjectURL(blob), download: filename });
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 3000);
}

export function readFile(file, asText = true) {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onerror = reject;
    r.onload = () => resolve(asText ? r.result : r.result);
    if (asText) r.readAsText(file); else r.readAsDataURL(file);
  });
}

export function speak(text, enabled) { /* réservé — la synthèse vocale est optionnelle */ }

export function toast(msg, kind = '', ms = 3200) {
  const root = document.getElementById('toaster');
  if (!root) return;
  const t = el('div', { class: `toast ${kind}`, html: msg });
  root.appendChild(t);
  setTimeout(() => { t.style.transition = '.3s'; t.style.opacity = '0'; t.style.transform = 'translateX(30px)'; setTimeout(() => t.remove(), 320); }, ms);
}

export function openModal(contentNode) {
  const root = document.getElementById('modal-root');
  const box = el('div', { class: 'modal' }, [contentNode]);
  root.innerHTML = '';
  root.appendChild(box);
  root.classList.add('open');
  root.onclick = (e) => { if (e.target === root) closeModal(); };
  return closeModal;
}
export function closeModal() {
  const root = document.getElementById('modal-root');
  root.classList.remove('open'); root.innerHTML = '';
}

export function confirmDialog(message, { okLabel = 'Confirmer', danger = false } = {}) {
  return new Promise(resolve => {
    const box = el('div', {}, [
      el('h3', { text: 'Confirmation' }),
      el('p', { class: 'muted', html: escapeHtml(message) }),
      el('div', { class: 'row', style: { justifyContent: 'flex-end', marginTop: '18px' } }, [
        el('button', { class: 'btn', text: 'Annuler', onclick: () => { closeModal(); resolve(false); } }),
        el('button', { class: `btn ${danger ? 'danger' : 'primary'}`, text: okLabel, onclick: () => { closeModal(); resolve(true); } })
      ])
    ]);
    openModal(box);
  });
}
