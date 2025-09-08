
import { getAdmin } from '../../lib/supabaseAdmin';
import { createClient } from '@supabase/supabase-js';

function browserClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  return createClient(url, anon);
}

async function getUserFromAuth(req) {
  const auth = req.headers.authorization || '';
  const token = auth.startsWith('Bearer ') ? auth.slice(7) : null;
  if (!token) return null;
  const supa = browserClient();
  const { data, error } = await supa.auth.getUser(token);
  if (error) return null;
  return data.user || null;
}

function randomToken() {
  return Math.random().toString(36).slice(2) + Math.random().toString(36).slice(2);
}

export default async function handler(req, res) {
  try {
    const user = await getUserFromAuth(req);
    if (!user?.email) return res.status(401).json({ error: 'Not authenticated' });

    const admin = getAdmin();

    // Bootstrap: find or create account for this owner
    let { data: account } = await admin.from('accounts').select('*').eq('owner_email', user.email).single();
    let bootstrap = false;
    if (!account) {
      const { data: newAcc, error } = await admin.from('accounts').insert({ owner_email: user.email, name: user.email.split('@')[0] }).select().single();
      if (error) throw error;
      account = newAcc;
      await admin.from('account_users').insert({ account_id: account.id, email: user.email, role: 'owner' });
      bootstrap = true;
    }

    if (req.method === 'GET') {
      const { data: settings } = await admin.from('account_settings').select('*').eq('account_id', account.id).single();
      return res.status(200).json({ settings, bootstrap });
    }

    if (req.method === 'POST') {
      const { calendly_link, timezone, twilio_from_number, sms_copy } = req.body || {};
      // Ensure settings row & token
      let { data: settings } = await admin.from('account_settings').select('*').eq('account_id', account.id).single();
      if (!settings) {
        settings = { account_id: account.id, calendly_link, timezone, twilio_from_number, sms_copy, intake_token: randomToken() };
        const { data: ins, error } = await admin.from('account_settings').insert(settings).select().single();
        if (error) throw error;
        settings = ins;
      } else {
        const patch = { calendly_link, timezone, twilio_from_number, sms_copy };
        const { data: upd, error } = await admin.from('account_settings').update(patch).eq('account_id', account.id).select().single();
        if (error) throw error;
        settings = upd;
        if (!settings.intake_token) {
          const { data: upd2 } = await admin.from('account_settings').update({ intake_token: randomToken() }).eq('account_id', account.id).select().single();
          settings = upd2 || settings;
        }
      }
      return res.status(200).json({ settings });
    }

    return res.status(405).end();
  } catch (e) {
    console.error(e);
    return res.status(500).json({ error: e.message || 'Server error' });
  }
}
