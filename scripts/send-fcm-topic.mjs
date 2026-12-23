import { readFileSync } from "node:fs";
import { cert, getApps, initializeApp } from "firebase-admin/app";
import { getMessaging } from "firebase-admin/messaging";

const rawCredentials = process.env.FIREBASE_SERVICE_ACCOUNT_JSON;
if (!rawCredentials) {
  throw new Error("Missing GitHub Actions secret FIREBASE_SERVICE_ACCOUNT_JSON");
}

let serviceAccount;
try {
  serviceAccount = JSON.parse(rawCredentials);
} catch {
  throw new Error("FIREBASE_SERVICE_ACCOUNT_JSON must contain valid service-account JSON");
}

if (!serviceAccount.project_id || !serviceAccount.client_email || !serviceAccount.private_key) {
  throw new Error("Firebase service-account JSON is missing required fields");
}

const app = getApps()[0] ?? initializeApp({ credential: cert(serviceAccount) });
const topic = process.env.FCM_TOPIC || "lazisnu-all";
const title = process.env.FCM_TITLE;
const body = process.env.FCM_BODY;
const route = process.env.FCM_ROUTE || "/";

if (!title || !body) {
  throw new Error("FCM_TITLE and FCM_BODY are required");
}
if (!route.startsWith("/") || route.startsWith("//")) {
  throw new Error("FCM_ROUTE must be a safe app-relative path");
}

const messageId = await getMessaging(app).send({
  topic,
  notification: { title, body },
  data: { route },
  android: {
    priority: "high",
    notification: { channelId: "default", sound: "default" },
  },
});
console.log(`FCM message accepted for topic "${topic}": ${messageId}`);
