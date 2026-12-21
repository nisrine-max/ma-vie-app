// Relie l'appli à Supabase : connexion, lecture, enregistrement, photos, hors connexion.
(() => {
  const C = window.MV || {}, K = 'mavie:', $ = i => document.getElementById(i);
  const lire = k => { try { return JSON.parse(localStorage.getItem(K + k)); } catch { return null; } };
  const ecrire = (k, v) => { try { v == null ? localStorage.removeItem(K + k) : localStorage.setItem(K + k, JSON.stringify(v)); } catch {} };
  let ses = lire('session'), docs = lire('docs') || {}, attente = lire('attente') || {}, urls = lire('urls') || {}, cb = null, rafr = null, envoi = null;
  const BUCKET = 'vie-photos', JOUR = 864e5;

  const entre = j => { ses = { a: j.access_token, r: j.refresh_token, u: j.user.id, m: j.user.email, x: Date.now() + j.expires_in * 1000 }; ecrire('session', ses); };
  const auth = (type, corps) => fetch(C.url + '/auth/v1/token?grant_type=' + type, { method: 'POST', headers: { apikey: C.key, 'Content-Type': 'application/json' }, body: JSON.stringify(corps) });
  async function jeton() {
    if (!ses) throw { code: 'deconnecte' };
    if (ses.x - Date.now() > 60000) return ses.a;
    rafr ??= (async () => { const r = await auth('refresh_token', { refresh_token: ses.r }); if (r.ok) entre(await r.json()); else if (r.status >= 400 && r.status < 500 && r.status != 429) { ecrire('session', ses = null); montrer(); throw { code: 'deconnecte' }; } else throw { code: 'serveur' }; })().finally(() => rafr = null);
    await rafr; return ses.a;
  }
  async function api(chemin, o = {}) {
    const r = await fetch(C.url + chemin, { ...o, headers: { apikey: C.key, Authorization: 'Bearer ' + await jeton(), ...(o.body && !(o.body instanceof Blob) ? { 'Content-Type': 'application/json' } : {}), ...o.headers } });
    if (!r.ok) throw { code: 'erreur ' + r.status }; return r.status == 204 || r.status == 201 && !r.headers.get('content-length') ? null : r.json().catch(() => null);
  }

  // photos privées : un lien signé, valable une semaine, par photo
  async function signer(ids) {
    ids = [...new Set(ids)].filter(i => !urls[i] || urls[i].x < Date.now() + JOUR); if (!ids.length) return;
    const l = await api('/storage/v1/object/sign/' + BUCKET, { method: 'POST', body: JSON.stringify({ expiresIn: 604800, paths: ids.map(i => ses.u + '/' + i) }) });
    l.forEach((x, n) => { if (x.signedURL) urls[ids[n]] = { h: C.url + '/storage/v1' + x.signedURL, x: Date.now() + 7 * JOUR }; }); ecrire('urls', urls);
  }
  window.photoURL = id => urls[id]?.h || 'icon-192.png';
  const photosDe = o => [...JSON.stringify(o).matchAll(/"([\w-]{8,}\.(?:jpg|png|webp))"/g)].map(m => m[1]);

  const donne = () => cb && cb({ metadata: { fromCache: false }, docs: Object.entries(docs).map(([id, d]) => ({ id, data: () => d })) });
  async function tirer() {
    await envoyer(); if (Object.keys(attente).length) return;
    const l = await api('/rest/v1/vie_docs?select=id,data'); if (Object.keys(attente).length) return;
    docs = Object.fromEntries(l.map(r => [r.id, r.data])); ecrire('docs', docs);
    await signer(photosDe(docs)).catch(() => {}); $('vide').hidden = l.length > 0; donne();
  }
  function envoyer() { return envoi ??= (async () => { for (const id of Object.keys(attente)) { const n = attente[id];
      await api('/rest/v1/vie_docs?on_conflict=owner,id', { method: 'POST', headers: { Prefer: 'resolution=merge-duplicates,return=minimal' }, body: JSON.stringify({ id, data: docs[id], updated_at: new Date().toISOString() }) });
      if (attente[id] === n) delete attente[id]; ecrire('attente', attente); } })().finally(() => { envoi = null; etat(); }); }
  const etat = () => { document.body.classList.toggle('horsligne', !navigator.onLine || Object.keys(attente).length > 0 && !envoi); };
  const db = { collection: () => ({
    onSnapshot(ok) { cb = ok; const vu = Object.keys(docs).length; if (vu) setTimeout(donne, 0); tirer().catch(() => { if (!vu) donne(); etat(); }); return () => cb = null; },
    doc: id => ({ async set(d) { docs[id] = d; attente[id] = Date.now() + Math.random(); ecrire('docs', docs); ecrire('attente', attente); envoyer().catch(etat); } }) }) };
  const relance = () => { if (!ses || document.hidden) return; if (typeof NOW != 'undefined' && iso(new Date()) != NOW && !document.querySelector('dialog[open]')) return envoyer().catch(() => {}).then(() => location.reload()); tirer().catch(etat); };
  addEventListener('online', relance); addEventListener('offline', etat); document.addEventListener('visibilitychange', relance); setInterval(() => Object.keys(attente).length && envoyer().catch(etat), 30000);

  const assets = { async upload(b) { const id = crypto.randomUUID() + '.jpg'; await api('/storage/v1/object/' + BUCKET + '/' + ses.u + '/' + id, { method: 'POST', body: b, headers: { 'Content-Type': b.type || 'image/jpeg' } }); await signer([id]); return { id, url: photoURL(id) }; } };
  const voix = { speak: (t, o = {}) => new Promise((ok, ko) => { const S = window.speechSynthesis; if (!S) return ko({ code: 'indisponible' }); S.cancel(); const u = new SpeechSynthesisUtterance(t); u.lang = 'en-GB'; u.rate = o.rate || 1; const v = S.getVoices().filter(x => /^en/.test(x.lang)); u.voice = v.find(x => /enhanced|premium|natural/i.test(x.name)) || v[0] || null; u.onend = ok; u.onerror = e => ko({ code: e.error == 'interrupted' || e.error == 'canceled' ? 'stopped' : e.error }); S.speak(u); }) };
  const downloads = { async save({ filename, data }) { const f = new File([data], filename, { type: data.type || 'application/pdf' }); if (navigator.canShare?.({ files: [f] })) return navigator.share({ files: [f] }).catch(e => { if (e.name != 'AbortError') throw e; }); const u = URL.createObjectURL(f), l = document.createElement('a'); l.href = u; l.download = filename; l.click(); setTimeout(() => URL.revokeObjectURL(u), 6e4); } };

  let pret; const connecte = new Promise(r => pret = r);
  const montrer = () => { $('entree').hidden = false; document.body.classList.add('ferme'); };
  const ouvrir = () => { $('entree').hidden = true; document.body.classList.remove('ferme'); pret(); };
  $('ef').addEventListener('submit', async e => { e.preventDefault(); e.stopPropagation(); const m = $('em'); m.textContent = 'Connexion…';
    try { const mail = $('ee').value.trim(), avant = lire('qui'), r = await auth('password', { email: mail, password: $('ep').value }); $('ep').value = '';
      if (!r.ok) { m.textContent = r.status == 400 ? 'E-mail ou mot de passe incorrect.' : 'Ça ne répond pas, réessaie dans un instant.'; return; }
      entre(await r.json()); if (avant && avant != ses.u) { docs = {}; attente = {}; urls = {}; ['docs', 'attente', 'urls'].forEach(k => ecrire(k, null)); } ecrire('qui', ses.u); m.textContent = '';
      if (cb) { ouvrir(); relance(); } else ouvrir(); } catch { m.textContent = 'Pas de connexion internet.'; } });
  window.sortir = async () => { if (Object.keys(attente).length) { try { await envoyer(); } catch { if (!confirm('Des changements ne sont pas encore enregistrés en ligne. Te déconnecter quand même ?')) return; } }
    try { await fetch(C.url + '/auth/v1/logout?scope=local', { method: 'POST', headers: { apikey: C.key, Authorization: 'Bearer ' + ses.a } }); } catch {} ['session', 'docs', 'attente', 'urls'].forEach(k => ecrire(k, null)); location.reload(); };
  // sauvegarde : un seul fichier avec les données et les photos
  const b64 = b => new Promise((ok, ko) => { const f = new FileReader(); f.onload = () => ok(f.result.split(',')[1]); f.onerror = ko; f.readAsDataURL(b); });
  window.sauver = async () => { toast('Je prépare ta sauvegarde…'); try { const photos = {}; for (const id of new Set(photosDe(docs))) if (urls[id]) photos[id] = await b64(await (await fetch(urls[id].h)).blob());
      const j = new Date(); await downloads.save({ filename: 'Ma vie - sauvegarde ' + [j.getFullYear(), j.getMonth() + 1, j.getDate()].map(n => String(n).padStart(2, '0')).join('-') + '.json', data: new Blob([JSON.stringify({ type: 'mavie', docs, photos })], { type: 'application/json' }) }); } catch { toast('La sauvegarde n’a pas marché. Vérifie ta connexion'); } };
  window.importer = () => { $('imp').value = ''; $('imp').click(); };
  $('imp').addEventListener('change', async e => { const f = e.target.files[0]; if (!f) return; const dit = t => { $('vm').textContent = t; toast(t); };
    try { const j = JSON.parse(await f.text()); if (j.type != 'mavie' || !j.docs) return dit('Ce n’est pas une sauvegarde de Ma vie.');
      if ($('vide').hidden && !confirm('Remplacer ce qu’il y a dans l’appli par cette sauvegarde ?')) return;
      const L = Object.entries(j.photos || {}); for (let i = 0; i < L.length; i++) { dit(`Photo ${i + 1} sur ${L.length}…`); const [id, d] = L[i], b = new Blob([Uint8Array.from(atob(d), c => c.charCodeAt(0))], { type: 'image/jpeg' });
        await api('/storage/v1/object/' + BUCKET + '/' + ses.u + '/' + id, { method: 'POST', body: b, headers: { 'Content-Type': 'image/jpeg', 'x-upsert': 'true' } }); }
      dit('J’enregistre tes données…'); docs = { ...docs, ...j.docs }; for (const k in j.docs) attente[k] = Math.random(); ecrire('docs', docs); ecrire('attente', attente); if (envoi) await envoi.catch(() => {}); await tirer(); if ($('menu').open) $('menu').close(); dit('Tout est là'); }
    catch { dit('L’import n’est pas allé au bout. Vérifie ta connexion et recommence avec le même fichier.'); } });
  if (ses) ouvrir(); else montrer(); etat();
  window.claude = { use: async n => ({ db: () => connecte.then(() => db), user: () => connecte.then(() => ({ id: async () => ses.u })), assets: () => connecte.then(() => assets), tts: () => voix, downloads: () => downloads }[n]?.() ?? null) };
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
})();
