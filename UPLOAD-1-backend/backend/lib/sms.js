// SMS confirmations via Termii (https://termii.com — popular in Nigeria).
// Set TERMII_API_KEY (and optionally TERMII_SENDER_ID) in Render to switch this on.
// Without a key, SMS is skipped and logged so nothing else breaks.
import fetch from 'node-fetch'

export async function sendSms(phone, message) {
  if (!phone) return
  if (!process.env.TERMII_API_KEY) {
    console.log('[sms] TERMII_API_KEY not set — skipping SMS')
    return
  }
  // Normalise 0812… → 234812…
  const to = String(phone).replace(/\D/g, '').replace(/^0/, '234')
  try {
    await fetch('https://api.ng.termii.com/api/sms/send', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ to, from: process.env.TERMII_SENDER_ID || 'BuxTech', sms: message, type: 'plain', channel: 'generic', api_key: process.env.TERMII_API_KEY }),
    })
  } catch (err) {
    console.error('[sms] failed:', err.message)
  }
}
