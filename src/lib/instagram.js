const GRAPH_VERSION = 'v21.0';
const BASE_URL = `https://graph.facebook.com/${GRAPH_VERSION}`;

function headers() {
  return {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${process.env.META_ACCESS_TOKEN}`,
  };
}

export async function sendTextIG(toIgId, text) {
  const pageId = process.env.META_IG_PAGE_ID ?? process.env.META_PHONE_NUMBER_ID;
  const res = await fetch(`${BASE_URL}/${pageId}/messages`, {
    method: 'POST',
    headers: headers(),
    body: JSON.stringify({
      recipient: { id: toIgId },
      message: { text },
    }),
  });
  if (!res.ok) {
    const body = await res.text();
    throw new Error(`Instagram sendTextIG error ${res.status}: ${body}`);
  }
  return res.json();
}
