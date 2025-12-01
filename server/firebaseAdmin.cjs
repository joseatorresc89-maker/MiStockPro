const path = require("path");
const admin = require("firebase-admin");

const serviceAccountPath =
  process.env.GOOGLE_APPLICATION_CREDENTIALS ||
  path.join(__dirname, "serviceAccountKey.json");

let serviceAccount;
try {
  // eslint-disable-next-line import/no-dynamic-require, global-require
  serviceAccount = require(serviceAccountPath);
} catch (err) {
  throw new Error(
    `No se pudo cargar la clave de servicio de Firebase Admin. ` +
    `Define GOOGLE_APPLICATION_CREDENTIALS o coloca serviceAccountKey.json en ${__dirname}. ` +
    `Error: ${err.message}`
  );
}

const app =
  admin.apps.length > 0
    ? admin.app()
    : admin.initializeApp({
        credential: admin.credential.cert(serviceAccount),
      });

const db = admin.firestore();
const auth = admin.auth();

module.exports = { admin, app, db, auth };
