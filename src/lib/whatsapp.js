const GRAPH_VERSION = 'v21.0';
const BASE_URL = `https://graph.facebook.com/${GRAPH_VERSION}`;

function headers() {
  return {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${process.env.META_ACCESS_TOKEN}`,
  };
}

export async function sendText(toPhone, body) {
  const phoneId = process.env.META_PHONE_NUMBER_ID;
  const res = await fetch(`${BASE_URL}/${phoneId}/messages`, {
    method: 'POST',
    headers: headers(),
    body: JSON.stringify({
      messaging_product: 'whatsapp',
      to: toPhone,
      type: 'text',
      text: { body },
    }),
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`WhatsApp sendText error ${res.status}: ${text}`);
  }
  return res.json();
}

export async function sendTemplate(toPhone, name, language = 'es_MX', components = []) {
  const phoneId = process.env.META_PHONE_NUMBER_ID;
  const res = await fetch(`${BASE_URL}/${phoneId}/messages`, {
    method: 'POST',
    headers: headers(),
    body: JSON.stringify({
      messaging_product: 'whatsapp',
      to: toPhone,
      type: 'template',
      template: { name, language: { code: language }, components },
    }),
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`WhatsApp sendTemplate error ${res.status}: ${text}`);
  }
  return res.json();
}
