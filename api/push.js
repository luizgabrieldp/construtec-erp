import {
  FIRESTORE_BASE_URL,
  fromFirestoreFields,
  isValidPushEndpoint,
  sendWebPushNotification,
  VAPID_PUBLIC_KEY,
} from './_webpush.js';

async function carregarSubscriptionsFirestore() {
  try {
    const res = await fetch(`${FIRESTORE_BASE_URL}/push_subscriptions`);
    if (!res.ok) return [];
    const doc = await res.json();
    const fields = doc?.fields || {};
    if (Array.isArray(fields.subscriptions?.arrayValue?.values)) {
      const parsed = fromFirestoreFields(fields);
      return Array.isArray(parsed.subscriptions) ? parsed.subscriptions : [];
    }
    const rawJson = fields?.payload?.stringValue;
    if (!rawJson) return [];
    const parsed = JSON.parse(rawJson);
    return Array.isArray(parsed.subscriptions) ? parsed.subscriptions : [];
  } catch {
    return [];
  }
}

function isRequisicaoAutorizada(req) {
  const cronSecret = process.env.CRON_SECRET;
  const authHeader = req.headers?.authorization || '';
  if (cronSecret && authHeader === `Bearer ${cronSecret}`) {
    return true;
  }

  const reqHost = String(req.headers?.['x-forwarded-host'] || req.headers?.host || '').toLowerCase();
  const origin = req.headers?.origin || req.headers?.referer;
  if (!origin || !reqHost) return false;
  try {
    const parsed = new URL(String(origin));
    return parsed.host.toLowerCase() === reqHost;
  } catch {
    return false;
  }
}

export default async function handler(req, res) {
  if (req.method === 'GET') {
    return res.status(200).json({
      ok: true,
      vapidPublicKey: VAPID_PUBLIC_KEY,
    });
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  if (!isRequisicaoAutorizada(req)) {
    return res.status(403).json({ error: 'Forbidden origin' });
  }

  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body || {};
    const { subscription, destinatarioTipo, destinatarioId, notification } = body;

    if (!notification || typeof notification.title !== 'string' || !notification.title.trim()) {
      return res.status(400).json({ error: 'Missing notification title' });
    }

    const sanitizedNotification = {
      title: notification.title.trim().slice(0, 140),
      body: typeof notification.body === 'string' ? notification.body.trim().slice(0, 500) : '',
      tag: typeof notification.tag === 'string' ? notification.tag.slice(0, 80) : 'construtec-push',
      data: {
        url: typeof notification.data?.url === 'string' && notification.data.url.startsWith('/')
          ? notification.data.url
          : '/tarefas',
      },
    };

    const targets = [];

    if (subscription && subscription.keys) {
      if (!isValidPushEndpoint(subscription.endpoint)) {
        return res.status(400).json({ error: 'Invalid push subscription endpoint' });
      }
      targets.push(subscription);
    } else {
      const todas = await carregarSubscriptionsFirestore();
      for (const item of todas) {
        if (!item?.subscription || !isValidPushEndpoint(item.subscription.endpoint)) continue;
        const isTodos = !destinatarioTipo || destinatarioTipo === 'todos';
        const isDestinatario = destinatarioId && item.usuarioId === destinatarioId;
        if (isTodos || isDestinatario) {
          targets.push(item.subscription);
        }
      }
    }

    const results = await Promise.allSettled(
      targets.map((sub) => sendWebPushNotification(sub, sanitizedNotification)),
    );

    const enviados = results.filter((r) => r.status === 'fulfilled' && r.value.ok).length;
    return res.status(200).json({
      ok: true,
      totalTargets: targets.length,
      enviados,
    });
  } catch (err) {
    return res.status(500).json({
      ok: false,
      error: err instanceof Error ? err.message : 'Internal error',
    });
  }
}
