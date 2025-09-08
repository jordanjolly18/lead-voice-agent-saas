
import { useState } from 'react';
import { getBrowserSupabase } from '../lib/supabaseClient';

export default function Login() {
  const [email, setEmail] = useState('');
  const [msg, setMsg] = useState('');
  const [loading, setLoading] = useState(false);

  async function sendLink(e) {
    e.preventDefault();
    setLoading(true);
    setMsg('');
    try {
      const supabase = getBrowserSupabase();
      const { error } = await supabase.auth.signInWithOtp({ email, options: { emailRedirectTo: typeof window !== 'undefined' ? `${window.location.origin}/settings` : undefined } });
      if (error) throw error;
      setMsg('Check your email for a magic link.');
    } catch (err) {
      setMsg(err.message || 'Error sending link');
    } finally {
      setLoading(false);
    }
  }

  return (
    <main style={{fontFamily:'sans-serif', padding:'2rem', maxWidth:420, margin:'0 auto'}}>
      <h1>Login</h1>
      <form onSubmit={sendLink} style={{display:'grid', gap:'0.8rem'}}>
        <label>
          Email
          <input type="email" required value={email} onChange={e=>setEmail(e.target.value)} style={{width:'100%', padding:'0.6rem'}} />
        </label>
        <button disabled={loading} type="submit" style={{padding:'0.6rem 1rem'}}>{loading?'Sending...':'Send magic link'}</button>
      </form>
      {msg && <p style={{marginTop:'1rem'}}>{msg}</p>}
    </main>
  );
}
