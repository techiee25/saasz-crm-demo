import webpush from "web-push";

const publicKey = process.env.VAPID_PUBLIC_KEY;
const privateKey = process.env.VAPID_PRIVATE_KEY;

if (publicKey && privateKey) {
  webpush.setVapidDetails(
    "mailto:demo@example.com",
    publicKey,
    privateKey
  );
}

export async function sendNotificationToAll(subscriptions, payload) {
  const results = await Promise.allSettled(
    subscriptions.map((sub) =>
      webpush.sendNotification(sub, JSON.stringify(payload))
    )
  );
  return results;
}

export { webpush };
