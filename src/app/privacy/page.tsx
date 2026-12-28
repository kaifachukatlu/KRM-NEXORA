import type { Metadata } from "next";

export const metadata: Metadata = { title: "Privacy policy" };

export default function PrivacyPage() {
  return (
    <article className="wrap inner prose" style={{ marginInline: "auto" }}>
      <h1>Privacy policy</h1>
      <p className="muted">Last updated 20 August 2026</p>
      <h2>Information We Collect</h2>
      <p>At KRM NEXORA Technologies, we collect information that you provide directly to us when you register a project, create an account, or communicate with us. This may include your name, email address, phone number, and project details.</p>
      <h2>How We Use Your Information</h2>
      <p>We use the information we collect to provide, maintain, and improve our services, to process your project requests, and to communicate with you about your projects and updates.</p>
      <h2>Data Security</h2>
      <p>We implement appropriate technical and organizational security measures to protect your personal information from unauthorized access, disclosure, or destruction. We do not sell your personal data to third parties.</p>
      <h2>Contact Us</h2>
      <p>If you have any questions about this Privacy Policy, please contact us at support@krmnexora.com.</p>
    </article>
  );
}
