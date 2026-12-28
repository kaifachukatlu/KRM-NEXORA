import type { Metadata } from "next";

export const metadata: Metadata = { title: "Refund policy" };

export default function RefundPage() {
  return (
    <article className="wrap inner prose" style={{ marginInline: "auto" }}>
      <h1>Refund policy</h1>
      <p className="muted">Last updated 21 August 2026</p>
      <h2>General Policy</h2>
      <p>At KRM NEXORA Technologies, we strive to deliver high-quality academic and professional projects. Due to the custom and digital nature of software development, documentation, and hardware integration, our refund policy is strictly structured.</p>
      <h2>Eligibility for Refunds</h2>
      <p>Refunds may only be considered under the following circumstances:</p>
      <ul>
        <li>We are unable to start or deliver the project as per the initially agreed requirements.</li>
        <li>A major technical failure on our end prevents the project from being completed, and no alternative solution can be provided.</li>
      </ul>
      <h2>Non-Refundable Scenarios</h2>
      <p>We do not issue refunds for the following:</p>
      <ul>
        <li>Change of mind after development has officially commenced.</li>
        <li>Changes in project requirements by your university or evaluators after the initial agreement.</li>
        <li>Failure to pass academic evaluations or vivas, as our services are intended for technical assistance and learning purposes only.</li>
        <li>Hardware components that have already been purchased or shipped.</li>
      </ul>
      <h2>Requesting a Refund</h2>
      <p>To request a refund, please contact us at support@krmnexora.com with your project details and the reason for the request. Each request is evaluated on a case-by-case basis by our founders.</p>
    </article>
  );
}
