// Podaci: Firebase kad je config.js popunjen, inače proba u memoriji s primjerima.
import { firebaseConfig, PUSH_URL } from "./config.js";
export const demo = !firebaseConfig.apiKey;

/* S = stanje koje čita app.js; change() javlja da se nešto promijenilo */
export const S = { ready: false, mods: null, obavijesti: null, izrada: null, ideje: null, pic: {}, picV: {}, user: null, admin: false, owner: false, upload: false, member: false, users: [], adminUid: null };

export async function open(change, fail) { return demo ? openDemo(change) : openFirebase(change, fail); }

async function openFirebase(change, fail) {
  const V = "https://www.gstatic.com/firebasejs/10.12.2/";
  const [A, U, F] = await Promise.all([import(V + "firebase-app.js"), import(V + "firebase-auth.js"), import(V + "firebase-firestore.js")]);
  const app = A.initializeApp(firebaseConfig), auth = U.getAuth(app);
  let db;
  try { db = F.initializeFirestore(app, { localCache: F.persistentLocalCache({ tabManager: F.persistentMultipleTabManager() }) }); }
  catch (e) { db = F.getFirestore(app); }
  const list = s => s.docs.map(d => ({ id: d.id, ...d.data() }));
  const mod = id => F.doc(db, 'mods', id), pics = id => F.doc(db, 'slike', id), links = id => F.doc(db, 'linkovi', id), kom = id => F.collection(db, 'mods', id, 'komentari');
  let offs = [], usersOff = null;

  /* Obavijesti na uređaj: Firebase Cloud Messaging, a šalje ih skripta na PUSH_URL */
  let tok = null, M = null;
  const msg = async () => { M ??= await import(V + "firebase-messaging.js"); return M.getMessaging(app); };
  const zovi = async (a, x = {}) => {
    const r = await fetch(PUSH_URL, { method: 'POST', body: JSON.stringify({ a, id: await auth.currentUser.getIdToken(), tok, ...x }) }), o = await r.json();
    if (!o.ok) throw new Error(o.e || r.status); return o;
  };
  const push = {
    ok: !!PUSH_URL,
    async on(l) { const m = await msg(); tok = await M.getToken(m, { serviceWorkerRegistration: await navigator.serviceWorker.ready }); await zovi('prijava', { l }); },
    async off() { const m = await msg(); tok ??= await M.getToken(m, { serviceWorkerRegistration: await navigator.serviceWorker.ready }); await zovi('odjava').catch(console.error); await M.deleteToken(m); tok = null; },
    test: () => zovi('proba')
  };
  // javlja skripti što je objavljeno; ako ne uspije, objava je svejedno spremljena
  const javi = (k, d) => { if (PUSH_URL) zovi('novo', { k, d }).catch(console.error); };

  // modovi se učitavaju tek kad je korisnik prijavljen i upisan kao član
  const readMods = () => offs.push(F.onSnapshot(F.collection(db, 'mods'), s => { S.mods = list(s); change(); }, e => { S.mods ??= []; fail(e); change(); }), ...['obavijesti', 'izrada', 'ideje'].map(k => F.onSnapshot(F.query(F.collection(db, k), F.orderBy('ts', 'desc'), F.limit(100)), s => { S[k] = list(s); for (const o of S[k]) { const v = o.izm || 0; if (S.picV[o.id] !== undefined && S.picV[o.id] !== v) delete S.pic[o.id]; S.picV[o.id] = v; } change(); }, e => { S[k] ??= []; fail(e); change(); })));

  U.onAuthStateChanged(auth, async u => {
    offs.forEach(f => f()); offs = []; usersOff?.(); usersOff = null;
    let reading = false;
    Object.assign(S, { ready: true, mods: null, obavijesti: null, izrada: null, ideje: null, user: u ? { uid: u.uid, ime: u.displayName || 'Korisnik' } : null, admin: false, owner: false, upload: false, member: false, users: [], adminUid: null });
    change();
    if (!u) return;
    try {
      const a = F.doc(db, 'config', 'admin'), me = F.doc(db, 'korisnici', u.uid);
      let as = await F.getDoc(a);
      if (!as.exists()) { await F.setDoc(a, { uid: u.uid }).catch(() => {}); as = await F.getDoc(a); }   // prva prijava = administrator
      if (!(await F.getDoc(me)).exists()) await F.setDoc(me, { ime: S.user.ime.slice(0, 80), upload: false });
      if (S.user?.uid !== u.uid) return;
      S.adminUid = as.data()?.uid;
      // administrator = prva prijava; vlasnik (vlasnik: true) ima iste ovlasti
      offs.push(F.onSnapshot(me, s => {
        S.member = s.exists(); S.owner = !!s.data()?.vlasnik; S.admin = S.owner || S.adminUid === u.uid; S.upload = S.admin || !!s.data()?.upload;
        if (S.admin && !usersOff) usersOff = F.onSnapshot(F.collection(db, 'korisnici'), l => { S.users = list(l); change(); }, e => { usersOff = null; if (S.admin) fail(e); });
        if (!S.admin && usersOff) { usersOff(); usersOff = null; S.users = []; }
        if (S.member && !reading) { reading = true; readMods(); }
        change();
      }, fail));
    } catch (e) { if (S.user?.uid === u.uid) { S.mods ??= []; fail(e); change(); } }
  });

  return {
    async login() {
      const p = new U.GoogleAuthProvider(); p.setCustomParameters({ prompt: 'select_account' });
      try { await U.signInWithPopup(auth, p); }
      catch (e) {
        if (/closed-by-user|cancelled/.test(e.code)) return;
        if (/popup-blocked|not-supported/.test(e.code)) return U.signInWithRedirect(auth, p);
        throw e;
      }
    },
    push,
    async logout() { if (tok) await Promise.race([push.off().catch(console.error), new Promise(r => setTimeout(r, 4000))]); return U.signOut(auth); },
    async save(id, { link, ...data }, images) {
      const ref = id ? mod(id) : F.doc(F.collection(db, 'mods')), b = F.writeBatch(db);
      if (id) b.update(ref, data); else b.set(ref, { ...data, uid: S.user.uid, ts: data.upd, dl: 0, likes: [] });
      b.set(pics(ref.id), { list: images }); b.set(links(ref.id), { link });   // link vide samo prijavljeni članovi
      await b.commit(); javi('mods', ref.id); return ref.id;
    },
    async del(id) {
      const ks = await F.getDocs(kom(id)), b = F.writeBatch(db);
      ks.docs.slice(0, 450).forEach(d => b.delete(d.ref)); b.delete(pics(id)); b.delete(links(id)); b.delete(mod(id));
      await b.commit();
    },
    images: async id => (await F.getDoc(pics(id))).data()?.list || [],
    link: async id => (await F.getDoc(links(id))).data()?.link || '',
    // stari zapis s javnim linkom premjesti u zaštićeni dio
    hideLink(m) { const b = F.writeBatch(db); b.set(links(m.id), { link: m.link }); b.update(mod(m.id), { link: F.deleteField() }); return b.commit(); },
    dl: id => F.updateDoc(mod(id), { dl: F.increment(1) }),
    like: (id, on) => F.updateDoc(mod(id), { likes: on ? F.arrayUnion(S.user.uid) : F.arrayRemove(S.user.uid) }),
    comments: (id, cb) => F.onSnapshot(kom(id), s => cb(list(s)), fail),
    comment: (id, text) => F.addDoc(kom(id), { uid: S.user.uid, ime: S.user.ime.slice(0, 80), text, ts: Date.now() }),
    editComment: (id, k, text) => F.updateDoc(F.doc(db, 'mods', id, 'komentari', k), { text, izm: Date.now() }),
    delComment: (id, k) => F.deleteDoc(F.doc(db, 'mods', id, 'komentari', k)),
    // slika objave je u zasebnom dokumentu (objaveslike) i učitava se tek kad dođe na zaslon
    // imgs: popis slika (najviše 6, sve zajedno ispod 1 MB)
    async addPost(k, d, imgs) {
      const ref = F.doc(F.collection(db, k)), b = F.writeBatch(db);
      b.set(ref, { ...d, slika: imgs.length > 0, uid: S.user.uid, ime: S.user.ime.slice(0, 80), ts: Date.now(), ...(k === 'ideje' ? { likes: [] } : {}) });
      if (imgs.length) { S.pic[ref.id] = imgs; b.set(F.doc(db, 'objaveslike', ref.id), { list: imgs, uid: S.user.uid }); }
      await b.commit(); javi(k, ref.id);
    },
    // imgs: undefined = slike ostaju iste, [] = ukloni ih
    async editPost(k, id, d, imgs) {
      const o = S[k].find(x => x.id === id), b = F.writeBatch(db), izm = Date.now(), old = S.pic[id], pic = F.doc(db, 'objaveslike', id);
      b.update(F.doc(db, k, id), { ...d, izm, slika: imgs ? imgs.length > 0 : !!o.slika });
      if (imgs?.length) { b.set(pic, { list: imgs, uid: o.uid }); S.pic[id] = imgs; } else if (imgs && o.slika) { b.delete(pic); delete S.pic[id]; }
      S.picV[id] = izm;
      try { await b.commit(); } catch (e) { if (old === undefined) delete S.pic[id]; else S.pic[id] = old; throw e; }
    },
    postPic: async id => { const x = (await F.getDoc(F.doc(db, 'objaveslike', id))).data(); return x?.list || (x?.img ? [x.img] : []); },
    delPost(k, id) { const b = F.writeBatch(db); if (S[k].find(x => x.id === id)?.slika) b.delete(F.doc(db, 'objaveslike', id)); b.delete(F.doc(db, k, id)); return b.commit(); },
    likeIdea: (id, on) => F.updateDoc(F.doc(db, 'ideje', id), { likes: on ? F.arrayUnion(S.user.uid) : F.arrayRemove(S.user.uid) }),
    setRole: (uid, role) => F.updateDoc(F.doc(db, 'korisnici', uid), { upload: role !== 'korisnik', vlasnik: role === 'vlasnik' })
  };
}

function openDemo(change) {
  const day = 864e5, now = Date.now(), link = 'https://github.com/';
  const pic = {}, kom = { d1: [{ id: 'k1', uid: 'x', ime: 'Primjer', text: 'Ovako izgleda komentar.', ts: now - day }] };
  const m = (id, naziv, kat, ver, mb, d, opis, novo) => ({ id, naziv, kat, ver, mb, opis, novo, autor: "Agro Vojvodina", mp: true, link, cover: '', uid: 'me', ts: now - d * day - 9 * day, upd: now - d * day, dl: 0, likes: [] });
  S.mods = [
    m('d1', 'Balkan Pack', 'palete', '2.0.0.0', 180, 1, 'Vreće, palete i kanisteri domaćih marki. Marka, kultura i količina biraju se u trgovini.', 'Primjer: ovdje piše što je novo u verziji.'),
    m('d2', 'Torpedo 7506', 'traktori', '1.0.0.0', 95, 3, 'Primjer opisa moda.', ''),
    m('d3', 'Agromehanika Kranj 600 l', 'prikljucci', '1.1.0.0', 42, 8, 'Primjer opisa moda.', ''),
    m('d4', 'FAP 1620', 'kamioni', '1.0.0.0', 120, 14, 'Primjer opisa moda.', ''),
    m('d5', 'Zetor 5245', 'traktori', '1.0.0.0', 88, 20, 'Primjer opisa moda.', '')
  ];
  S.obavijesti = [{ id: 'o1', uid: 'x', ime: 'Primjer', naslov: 'Dobro došli', text: 'Primjer: ovdje administrator i vlasnik objavljuju novosti.', ts: now - day }];
  S.izrada = [{ id: 'z1', uid: 'x', ime: 'Primjer', naslov: 'Torpedo 4806', text: 'Primjer: ovdje se pokazuje na čemu se trenutno radi.', posto: 70, ts: now - day }];
  S.ideje = [{ id: 'i1', uid: 'x', ime: 'Primjer', naslov: 'Zmaj 780', text: 'Primjer ideje koju je predložio član.', ts: now - 2 * day, likes: ['x'] }];
  Object.assign(S, { ready: true, user: { uid: 'me', ime: 'Greba' }, admin: true, upload: true, member: true, adminUid: 'me', users: [{ id: 'me', ime: 'Greba', upload: true }, { id: 'x', ime: 'Primjer', upload: false }] });
  let watch = null; const get = id => S.mods.find(x => x.id === id), ping = id => watch?.id === id && watch.cb([...(kom[id] || [])]);
  setTimeout(change);
  return {
    push: { ok: !!window.__probaPush, async on() {}, async off() {}, async test() {} },
    async login() { Object.assign(S, { user: { uid: 'me', ime: 'Greba' }, admin: true, upload: true, member: true }); change(); },
    async logout() { Object.assign(S, { user: null, admin: false, upload: false, member: false }); change(); },
    async save(id, data, images) {
      if (id) Object.assign(get(id), data); else { id = 'n' + Date.now(); S.mods.push({ ...data, id, uid: 'me', ts: data.upd, dl: 0, likes: [] }); }
      pic[id] = images; change(); return id;
    },
    async del(id) { S.mods = S.mods.filter(x => x.id !== id); change(); },
    images: async id => pic[id] || [],
    link: async id => get(id).link, hideLink() {},
    async dl(id) { get(id).dl++; change(); },
    async like(id, on) { const o = get(id); o.likes = o.likes.filter(u => u !== 'me'); if (on) o.likes.push('me'); change(); },
    comments(id, cb) { watch = { id, cb }; ping(id); return () => { watch = null; }; },
    async comment(id, text) { (kom[id] ??= []).push({ id: 'k' + Date.now(), uid: 'me', ime: S.user.ime, text, ts: Date.now() }); ping(id); },
    async editComment(id, k, text) { Object.assign(kom[id].find(x => x.id === k), { text, izm: Date.now() }); ping(id); },
    async delComment(id, k) { kom[id] = kom[id].filter(x => x.id !== k); ping(id); },
    async addPost(k, d, imgs) { const id = 'p' + Date.now(); if (imgs.length) S.pic[id] = imgs; S[k] = [{ ...d, slika: imgs.length > 0, id, uid: 'me', ime: S.user.ime, ts: Date.now(), likes: [] }, ...S[k]]; change(); },
    async editPost(k, id, d, imgs) { const o = S[k].find(x => x.id === id); if (imgs) S.pic[id] = imgs; Object.assign(o, d, { izm: Date.now(), slika: imgs ? imgs.length > 0 : !!o.slika }); change(); },
    postPic: async id => S.pic[id] || [],
    async delPost(k, id) { S[k] = S[k].filter(x => x.id !== id); change(); },
    async likeIdea(id, on) { const o = S.ideje.find(x => x.id === id); o.likes = o.likes.filter(u => u !== 'me'); if (on) o.likes.push('me'); change(); },
    async setRole(uid, role) { Object.assign(S.users.find(u => u.id === uid), { upload: role !== 'korisnik', vlasnik: role === 'vlasnik' }); change(); }
  };
}
