
import { getAdmin } from '../../lib/supabaseAdmin';

export default async function handler(req, res) {
  try {
    if (req.method !== 'POST') return res.status(405).end();
    const token = (req.query.token || '').toString();
    if (!token) return res.status(401).json({ error: 'Missing token' });

    const admin = getAdmin();

    // Resolve account by token
    const { data: settings, error: setErr } = await admin.from('account_settings').select('account_id, calendly_link, timezone, twilio_from_number').eq('intake_token', token).single();
    if (setErr || !settings) return res.status(401).json({ error: 'Invalid token' });

    const { name, phone, email, source } = req.body || {};
    if (!name || !phone || !email) return res.status(400).json({ error: 'Missing name/phone/email' });

    // Insert lead scoped to account
    const { data: lead, error } = await admin.from('leads').insert({ name, phone, email, source, account_id: settings.account_id }).select().single();
    if (error) throw error;

    // (Later) trigger Twilio call here
    return res.status(200).json({ ok: true, leadId: lead.id, accountId: settings.account_id });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ error: e.message || 'Server error' });
  }
}
