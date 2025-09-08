
import { useEffect, useState } from 'react';
import { getBrowserSupabase } from '../lib/supabaseClient';

export default function Settings() {
  const [session, setSession] = useState(null);
  const [form, setForm] = useState({ calendly_link:'', timezone:'Australia/Brisbane', twilio_from_number:'', sms_copy:'' });
  const [intakeToken, setIntakeToken] = useState('');
  const [msg, setMsg] = useState('');

  useEffect(() => {
    const supabase = getBrowserSupabase();
    supabase.auth.getSession().then(({ data }) => setSession(data.session || null));
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => setSession(s));
    return () => sub?.subscription?.unsubscribe();
  }, []);

  async function load() {
    setMsg('');
    try {
      const token = await getAccessToken();
      const res = await fetch('/api/settings', { headers: { Authorization: `Bearer ${token}` } });
      const data = await res.json();
      if (data.settings) {
        setForm({
          calendly_link: data.settings.calendly_link || '',
          timezone: data.settings.timezone || 'Australia/Brisbane',
          twilio_from_number: data.settings.twilio_from_number || '',
          sms_copy: data.settings.sms_copy || ''
        });
        setIntakeToken(data.settings.intake_token || '');
      }
      if (data.bootstrap) setMsg('Account created. Save your settings below.');
    } catch (e) {
      setMsg(e.message || 'Failed to load settings');
    }
  }

  async function getAccessToken() {
    const supabase = getBrowserSupabase();
    const { data, error } = await supabase.auth.getSession();
    if (error || !data.session) throw new Error('Please login via /login');
    return data.session.access_token;
  }

  async function submit(e) {
    e.preventDefault();
    setMsg('');
    try {
      const token = await getAccessToken();
      const res = await fetch('/api/settings', {
        method: 'POST',
        headers: { 'Content-Type':'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify(form)
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Save failed');
      setIntakeToken(data.settings.intake_token);
      setMsg('Saved ✔');
    } catch (e) {
      setMsg(e.message || 'Error');
    }
  }

  useEffect(() => { if (session) load(); }, [session]);

  return (
    <main style={{fontFamily:'sans-serif', padding:'2rem', maxWidth:720, margin:'0 auto'}}>
      <h1>Account Settings</h1>
      {!session && <p>Please <a href="/login">login</a> first.</p>}
      {session && (
        <>
          <form onSubmit={submit} style={{display:'grid', gap:'0.8rem'}}>
            <label>Calendly link
              <input value={form.calendly_link} onChange={e=>setForm({...form, calendly_link:e.target.value})} placeholder="https://calendly.com/you/discovery-call" style={{width:'100%', padding:'0.6rem'}} />
            </label>
            <label>Timezone
              <input value={form.timezone} onChange={e=>setForm({...form, timezone:e.target.value})} placeholder="Australia/Brisbane" style={{width:'100%', padding:'0.6rem'}} />
            </label>
            <label>Twilio from number (E.164)
              <input value={form.twilio_from_number} onChange={e=>setForm({...form, twilio_from_number:e.target.value})} placeholder="+61..." style={{width:'100%', padding:'0.6rem'}} />
            </label>
            <label>SMS copy (optional)
              <textarea value={form.sms_copy} onChange={e=>setForm({...form, sms_copy:e.target.value})} rows={4} placeholder="Hi {first_name}, book your 20-minute Discovery Call here: {calendly_link}" style={{width:'100%', padding:'0.6rem'}}/>
            </label>
            <button type="submit" style={{padding:'0.6rem 1rem'}}>Save</button>
          </form>

          <section style={{marginTop:'1rem', padding:'1rem', border:'1px solid #ddd', borderRadius:8}}>
            <h3>Lead intake token</h3>
            {intakeToken ? (
              <>
                <p>Use this token to POST leads:</p>
                <code>/api/leads?token={intakeToken}</code>
              </>
            ) : <p>Will appear after saving.</p>}
          </section>
        </>
      )}
      {msg && <p style={{marginTop:'1rem'}}>{msg}</p>}
    </main>
  );
}
