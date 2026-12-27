# Firebase (login + database) for Jadwalkayga

- Project: `hadaf--iyo-himilo` (Firestore europe-west1, Google sign-in).
- `firebase-jadwal.js` is a bundle of `tools/firebase-entry.js` (firebase npm 13.5):
  `npx esbuild tools/firebase-entry.js --bundle --minify --format=iife --target=es2020,safari15 --outfile=firebase-jadwal.js`
- Security rules: `firestore.rules` (paste into Firebase console → Firestore → Rules → Publish).
- Teachers: Firestore collection `macallimiin`, document ID = teacher's Gmail in lower case.
- Students: `ardayda/{uid}` = { magac, fasal (rabic | thalith-a | thalith-b), email, xog (planner JSON), kooban (summary), updated }.
- Private texts ("Qarsoodi"): inside `xog` each one is replaced by 🔒; the words are only in `xog.qx`, encrypted on the phone (AES-GCM). `xog.qar` lists which fields are private. The key is kept on the student's phone and written down by the student, never uploaded, so it cannot be recovered. No rules change is needed.
- Teacher notes: `ardayda/{uid}/faallo/{id}`.
- Teacher page: `macallin.html`.
- Local test: run the Auth + Firestore emulators and open `jadwal.html?emu=1` on localhost.
