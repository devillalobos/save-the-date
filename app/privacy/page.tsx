import type { Metadata } from 'next';
import Legal from '@/components/landing/Legal';

export const metadata: Metadata = { title: 'Privacy Policy · saveourdate', robots: { index: true, follow: true } };

export default function Privacy() {
  return (
    <Legal title="Privacy Policy" updated="December 18, 2026">
      <p>saveourdate (“we”, “us”) lets you create digital invitations and send each guest a personal link. This policy explains what we collect and how we use it.</p>
      <h2>What we collect</h2>
      <ul>
        <li><b>Your account:</b> your email address and, if you sign in with Google, your name and profile basics that Google shares (email, name). We never receive your Google password.</li>
        <li><b>Your events:</b> the event details you enter and the guest names, languages and link codes you add to your guest list.</li>
        <li><b>Site analytics:</b> we may use Google Analytics to understand how the public pages of the site are used (pages visited, device, approximate region). It does not include the content of your events or guest lists.</li>
        <li><b>Guest activity:</b> when a guest opens their invitation or adds the event to a calendar, so you can see who already opened it.</li>
      </ul>
      <h2>How we use it</h2>
      <p>Only to run the service: to sign you in, show your events and guests, deliver each invitation and show you who opened it. We do not sell your data, and we do not use it for advertising.</p>
      <h2>Who we share it with</h2>
      <p>Our infrastructure providers process data on our behalf: Supabase (database and authentication), Vercel (hosting) and Cloudflare (DNS and email) and Google (sign-in and, if enabled, analytics). Each guest link shows only that guest’s invitation.</p>
      <h2>Retention and deletion</h2>
      <p>You can delete any event, with its guests and activity, from your panel. To delete your account and all of its data, write to us and we will remove it.</p>
      <h2>Your rights</h2>
      <p>You can ask to access, correct or delete your personal data at any time.</p>
      <h2>Contact</h2>
      <p>Questions about this policy: <a href="mailto:hola@saveourdate.io">hola@saveourdate.io</a>.</p>
    </Legal>
  );
}
