// Hadaf iyo Himilo · Firebase bridge (bundled with esbuild into firebase-jadwal.js)
import { initializeApp } from 'firebase/app';
import { initializeAuth, indexedDBLocalPersistence, browserLocalPersistence, browserPopupRedirectResolver,
  GoogleAuthProvider, signInWithPopup, signInWithRedirect, getRedirectResult, onAuthStateChanged, signOut, connectAuthEmulator, signInWithCredential } from 'firebase/auth';
import { getFirestore, connectFirestoreEmulator, doc, getDoc, setDoc, updateDoc, increment, deleteDoc, collection, getDocs, addDoc, query, orderBy, limit, serverTimestamp } from 'firebase/firestore/lite';

const cfg = {
  apiKey: "AIzaSyCFJkjFzJMhnAVWYCiK9pbMne6ZU8i8WUc",
  authDomain: "hadaf--iyo-himilo.firebaseapp.com",
  projectId: "hadaf--iyo-himilo",
  storageBucket: "hadaf--iyo-himilo.firebasestorage.app",
  messagingSenderId: "3972148947",
  appId: "1:3972148947:web:f6fc81abaad9a455fdee26"
};
const emu = /^(localhost|127\.0\.0\.1)$/.test(location.hostname) && /[?&]emu=1/.test(location.search);
const app = initializeApp(cfg);
const auth = initializeAuth(app, { persistence: [indexedDBLocalPersistence, browserLocalPersistence], popupRedirectResolver: browserPopupRedirectResolver });
const db = getFirestore(app);
if (emu) { connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true }); connectFirestoreEmulator(db, '127.0.0.1', 8080); }
const provider = new GoogleAuthProvider(); provider.setCustomParameters({ prompt: 'select_account' });
getRedirectResult(auth).catch(() => {});

const ts = v => (v && v.toMillis) ? v.toMillis() : (typeof v === 'number' ? v : 0);
window.HHFB = {
  emu,
  onUser(cb) { return onAuthStateChanged(auth, cb); },
  user() { return auth.currentUser; },
  async signIn(noRedirect) { // noRedirect: Safari blocks the redirect way on github.io, so show the error instead
    try { return await signInWithPopup(auth, provider); }
    catch (e) {
      if (!noRedirect && ['auth/popup-blocked', 'auth/operation-not-supported-in-this-environment', 'auth/cancelled-popup-request'].includes(e.code)) return signInWithRedirect(auth, provider);
      throw e;
    }
  },
  signOut() { return signOut(auth); },
  async getStudent(uid) { const s = await getDoc(doc(db, 'ardayda', uid)); return s.exists() ? { ...s.data(), updated: ts(s.data().updated) } : null; },
  // merge: kooban.furay / furayT (visits) are written by visit() and must survive a save
  saveStudent(uid, d) { return setDoc(doc(db, 'ardayda', uid), { ...d, updated: Date.now() }, { merge: true }); },
  visit(uid) { return updateDoc(doc(db, 'ardayda', uid), { 'kooban.furay': increment(1), 'kooban.furayT': Date.now() }); },
  deleteStudent(uid) { return deleteDoc(doc(db, 'ardayda', uid)); },
  async listStudents() { const q = await getDocs(collection(db, 'ardayda')); return q.docs.map(d => ({ uid: d.id, ...d.data(), updated: ts(d.data().updated) })); },
  async isTeacher(email) { try { return (await getDoc(doc(db, 'macallimiin', String(email).toLowerCase()))).exists(); } catch (e) { return 'err:' + (e && (e.code || e.message) || '?'); } },
  async getFaallo(uid) { const q = await getDocs(query(collection(db, 'ardayda', uid, 'faallo'), orderBy('t', 'desc'), limit(20))); return q.docs.map(d => ({ id: d.id, ...d.data() })); },
  addFaallo(uid, text, by) { return addDoc(collection(db, 'ardayda', uid, 'faallo'), { text: String(text).slice(0, 600), by: String(by || '').slice(0, 80), t: Date.now() }); },
  delFaallo(uid, id) { return deleteDoc(doc(db, 'ardayda', uid, 'faallo', id)); }
};
if (emu) window.HHFB.signInEmu = (email, name) => signInWithCredential(auth, GoogleAuthProvider.credential(JSON.stringify({ sub: 'g-' + email, email, email_verified: true, name })));
window.dispatchEvent(new Event('hhfb-ready'));
