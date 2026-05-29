// Sends a notification to a Telegram chat when a new order / booking arrives.
// No-ops cleanly if TELEGRAM_BOT_TOKEN / TELEGRAM_CHAT_ID are not configured.

const TOKEN = process.env.TELEGRAM_BOT_TOKEN;
const CHAT_ID = process.env.TELEGRAM_CHAT_ID;

export async function notifyTelegram(text) {
  if (!TOKEN || !CHAT_ID) {
    console.log('[telegram] not configured — skipping notification');
    return;
  }
  try {
    const res = await fetch(`https://api.telegram.org/bot${TOKEN}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: CHAT_ID,
        text,
        parse_mode: 'HTML',
        disable_web_page_preview: true,
      }),
    });
    if (!res.ok) console.error('[telegram] send failed:', res.status, await res.text());
  } catch (err) {
    console.error('[telegram] error:', err.message);
  }
}

const esc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

export function formatOrder(o) {
  const lines = (o.items || []).map(i => `  • ${esc(i.name)} ×${i.qty} — J$${(i.price * i.qty).toLocaleString()}`);
  return [
    `🛎 <b>New order ${esc(o.ref)}</b>`,
    ``,
    `👤 ${esc(o.customer_name)}`,
    `📞 ${esc(o.phone)}`,
    o.fulfilment === 'pickup' ? `🏃 Pickup` : `🛵 Delivery — ${esc(o.address || 'no address')}${o.zone ? ` (${esc(o.zone)})` : ''}`,
    ``,
    ...lines,
    ``,
    `Subtotal: J$${Number(o.subtotal).toLocaleString()}`,
    o.delivery_fee ? `Delivery: J$${Number(o.delivery_fee).toLocaleString()}` : null,
    `<b>Total: J$${Number(o.total).toLocaleString()}</b>`,
    o.notes ? `\n📝 ${esc(o.notes)}` : null,
  ].filter(Boolean).join('\n');
}

export function formatBooking(b) {
  return [
    `📅 <b>New booking ${esc(b.ref)}</b>`,
    ``,
    `👤 ${esc(b.name)}`,
    `📞 ${esc(b.phone)}`,
    b.email ? `✉️ ${esc(b.email)}` : null,
    b.event_type ? `🎉 ${esc(b.event_type)}` : null,
    b.event_date ? `🗓 ${esc(b.event_date)}` : null,
    b.party_size ? `👥 ${esc(b.party_size)} people` : null,
    b.notes ? `\n📝 ${esc(b.notes)}` : null,
  ].filter(Boolean).join('\n');
}
