/* Offline + data ownership. No server exists, so progress lives in this browser; this module
   registers the service worker, asks the browser not to evict the data, and offers backup/restore. */
(() => {
  'use strict';
  const PREFIXES = ['learnai', 'free-ai-learning'];
  const META = 'learnai-backup-meta-v1';
  const mine = k => PREFIXES.some(p => k.indexOf(p) === 0) && k !== META;
  const snapshot = () => {
    const data = {};
    for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (mine(k)) data[k] = localStorage.getItem(k); }
    return { app: 'learn-ai', format: 1, exportedAt: new Date().toISOString(), data };
  };
  const restore = (obj, mode) => {
    if (!obj || obj.app !== 'learn-ai' || !obj.data || typeof obj.data !== 'object') throw new Error('This is not a learn/ai backup file.');
    let n = 0; window.__learnaiNoLog = true;
    Object.keys(obj.data).forEach(k => { if (!mine(k) || typeof obj.data[k] !== 'string') return; if (mode === 'merge' && localStorage.getItem(k) != null) return; localStorage.setItem(k, obj.data[k]); n++; });
    window.__learnaiNoLog = false; return n;
  };
  const stamp = () => { try { return JSON.parse(localStorage.getItem(META) || '{}'); } catch (_) { return {}; } };
  const mark = f => { const m = stamp(); m[f] = new Date().toISOString(); localStorage.setItem(META, JSON.stringify(m)); };
  const exportFile = () => {
    const blob = new Blob([JSON.stringify(snapshot(), null, 2)], { type: 'application/json' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'learn-ai-progress-' + new Date().toISOString().slice(0, 10) + '.json';
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); mark('lastExport');
  };
  const toast = msg => { const t = document.createElement('div'); t.className = 'toast show'; t.textContent = msg; document.body.appendChild(t); setTimeout(() => t.remove(), 3500); };
  const importFile = file => file.text().then(txt => { const n = restore(JSON.parse(txt), 'overwrite'); mark('lastImport'); toast('Restored ' + n + ' items. Reloading…'); setTimeout(() => location.reload(), 900); }).catch(e => toast(e.message || 'Could not read that file.'));

  window.LearnAIBackup = { snapshot, restore, exportFile, importFile };

  const ui = () => {
    const foot = document.querySelector('.foot-bottom'); if (!foot || foot.querySelector('.backup-box')) return;
    const box = document.createElement('span'); box.className = 'backup-box';
    const last = stamp().lastExport; const when = last ? new Date(last).toLocaleDateString() : 'never';
    box.innerHTML = 'Progress is saved in this browser only. <button type="button" class="linklike" data-bk="exp">Back up</button> · <button type="button" class="linklike" data-bk="imp">Restore</button> <small>(last backup: ' + when + ')</small><input type="file" accept="application/json,.json" hidden>';
    box.querySelector('[data-bk=exp]').onclick = exportFile;
    const inp = box.querySelector('input'); box.querySelector('[data-bk=imp]').onclick = () => inp.click();
    inp.onchange = () => inp.files[0] && importFile(inp.files[0]);
    foot.appendChild(box);
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', ui); else ui();

  // ask the browser to keep our data when storage is tight
  try { navigator.storage && navigator.storage.persist && navigator.storage.persist(); } catch (_) {}

  // offline support (needs https or localhost, so it is skipped when opened as a file)
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
    window.addEventListener('load', () => {
      const base = document.querySelector('script[src$="assets/offline.js"]').src.replace(/assets\/offline\.js.*$/, '');
      navigator.serviceWorker.register(base + 'sw.js', { scope: base }).catch(() => {});
    });
  }
  const badge = () => document.documentElement.classList.toggle('is-offline', !navigator.onLine);
  window.addEventListener('online', badge); window.addEventListener('offline', () => { badge(); toast('You are offline. Saved lessons and labs still work.'); }); badge();
})();
