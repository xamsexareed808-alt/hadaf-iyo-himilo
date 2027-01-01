# Firebase (login + database) for Jadwalkayga

- Project: `hadaf--iyo-himilo` (Firestore europe-west1, Google sign-in).
- `firebase-jadwal.js` is a bundle of `tools/firebase-entry.js` (firebase npm 13.5):
  `npx esbuild tools/firebase-entry.js --bundle --minify --format=iife --target=es2020,safari15 --outfile=firebase-jadwal.js`
- Security rules: `firestore.rules` (paste into Firebase console → Firestore → Rules → Publish).
- Teachers: Firestore collection `macallimiin`, document ID = teacher's Gmail in lower case.
- Students: `ardayda/{uid}` = { magac, fasal (rabic | thalith-a | thalith-b), email, xog (planner JSON), kooban (summary), updated }.
- Visits: `kooban.furay` (count) and `kooban.furayT` (last time), written by `HHFB.visit` at most once per 30 minutes per phone. Counted from 28 Dec 2026. The teacher page compares the accounts with the registration list, which it reads from the Horumarkayga service.
- Filled in: `jadwal-buuxin.js` works it out from `xog` on the teacher's phone (nothing extra is stored). Full = the three goals and a finished study schedule; part = anything else written or ticked; none = opened only. Shown on `macallin.html` and as a card on the teacher dashboard in `horumarka.html`.
- Private texts ("Qarsoodi"): inside `xog` each one is replaced by 🔒; the words are only in `xog.qx`, encrypted on the phone (AES-GCM). `xog.qar` lists which fields are private. The student chooses the password; the key is made from it on the phone (PBKDF2-SHA256, 600,000 rounds, random salt). Neither is uploaded, so a forgotten password cannot be recovered. `xog.qo` lists the ids of replaced keys, so other phones know to ask for the new password. Students from before 28 Dec 2026 may still have a 16-character code until they choose a password. No rules change is needed.
- Teacher notes: `ardayda/{uid}/faallo/{id}`.
- Teacher page: `macallin.html`.
- Local test: run the Auth + Firestore emulators and open `jadwal.html?emu=1` on localhost.
