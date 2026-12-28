import type { Metadata } from "next";

export const metadata: Metadata = { title: "Terms of service" };

export default function TermsPage() {
  return (
    <article className="wrap inner prose" style={{ marginInline: "auto" }}>
      <h1>Terms of service</h1>
      <p className="muted">Last updated 20 August 2026</p>
      <h2>Acceptance of Terms</h2>
      <p>By accessing or using the services provided by KRM NEXORA Technologies, you agree to be bound by these Terms of Service. If you do not agree to these terms, you may not access our services.</p>
      <h2>Project Services</h2>
      <p>We provide software development, hardware integration, and documentation services for academic and professional projects. The scope, timeline, and cost of each project will be agreed upon during the registration and consultation phase.</p>
      <h2>Intellectual Property</h2>
      <p>Upon full payment, the source code and project deliverables are transferred to you for your personal or academic use. However, KRM NEXORA retains the right to showcase the generic concepts or UI designs in our portfolio.</p>
      <h2>Limitation of Liability</h2>
      <p>KRM NEXORA Technologies is not liable for any academic grading outcomes resulting from the submission of our project deliverables. Our services are intended for learning, reference, and technical assistance.</p>
    </article>
  );
}
