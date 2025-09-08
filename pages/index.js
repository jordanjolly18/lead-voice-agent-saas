
import Link from 'next/link';

export default function Home() {
  return (
    <main style={{ fontFamily: 'sans-serif', padding: '2rem', maxWidth: 720, margin: '0 auto' }}>
      <h1>Lead Voice Agent — SaaS</h1>
      <p>Welcome! Use the links below:</p>
      <ul>
        <li><Link href="/login">Login (magic link)</Link></li>
        <li><Link href="/settings">Settings (Calendly, timezone, Twilio number)</Link></li>
      </ul>
      <p style={{marginTop:'1rem'}}>After logging in and saving settings, you’ll get an <b>intake token</b> to post leads to <code>/api/leads?token=...</code>.</p>
    </main>
  );
}
