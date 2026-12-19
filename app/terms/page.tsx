import type { Metadata } from 'next';
import Legal from '@/components/landing/Legal';

export const metadata: Metadata = { title: 'Terms of Service · saveourdate', robots: { index: true, follow: true } };

export default function Terms() {
  return (
    <Legal title="Terms of Service" updated="December 18, 2026">
      <p>By using saveourdate you agree to these terms.</p>
      <h2>The service</h2>
      <p>saveourdate lets you create digital invitations for events and share a personal link with each guest. We may improve, change or discontinue features over time.</p>
      <h2>Your account and content</h2>
      <p>You are responsible for your account and for the events, names and details you add. Only add guests whose information you are allowed to share, and only send invitations to people you know.</p>
      <h2>Acceptable use</h2>
      <p>Do not use the service for spam, harassment, illegal activity, or content that infringes the rights of others. We may suspend accounts that do.</p>
      <h2>Availability</h2>
      <p>The service is provided “as is”, without warranties. We do our best to keep it running, but we do not guarantee it will always be available or error-free.</p>
      <h2>Liability</h2>
      <p>To the extent permitted by law, we are not liable for indirect or consequential damages arising from the use of the service.</p>
      <h2>Changes</h2>
      <p>We may update these terms. Continuing to use the service after a change means you accept it.</p>
      <h2>Contact</h2>
      <p><a href="mailto:hola@saveourdate.io">hola@saveourdate.io</a></p>
    </Legal>
  );
}
