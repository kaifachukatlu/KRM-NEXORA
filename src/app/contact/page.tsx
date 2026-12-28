import type { Metadata } from "next";
import Link from "next/link";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Contact and questions",
  description: "Call, WhatsApp or email KRM NEXORA, and read answers to common questions about cost, files, tracking and refunds.",
};

const ways = [
  { name: "WhatsApp", value: site.whatsapp.label, href: site.whatsapp.href, note: "Best for sending files, slides and source code." },
  { name: "Call", value: site.phone.label, href: site.phone.href, note: "Best for talking an idea through." },
  { name: "Email", value: site.email, href: `mailto:${site.email}`, note: "Best for refunds and written records." },
];

const questions = [
  ["How much will my project cost?", <>It depends on the work. You can choose a budget range when you <Link href="/register">register</Link>, and we agree the scope, timeline and cost with you before we start.</>],
  ["Can I ask for only a report, slides or a dashboard?", <>Yes. Choose what you need under &ldquo;Where it stands now&rdquo; on the <Link href="/register">registration form</Link>.</>],
  ["I already have a working project. Can you improve it?", <>Yes. We can keep your code and give it a new interface or new features. <Link href="/register?type=ui">Start an upgrade request</Link>.</>],
  ["How do I follow the progress?", <>Enter your registration ID on the <Link href="/dashboard/student">tracking page</Link>. It shows which of the six stages your project is in.</>],
  ["How do I get the finished files?", <>A download button appears on your tracking page when they are ready.</>],
  ["Who owns the source code?", <>After full payment, the code and files are yours for personal or academic use. We may still show the general idea or design in our portfolio. The <Link href="/terms">terms</Link> explain this.</>],
  ["Can I get a refund?", <>In some cases, for example if we can&rsquo;t deliver what was agreed. Read the <Link href="/refund">refund policy</Link> before you start.</>],
  ["Do you guarantee marks?", <>No. Our work is for learning, reference and technical help, and your college decides the grade.</>],
] as const;

export default function ContactPage() {
  return (
    <div className="wrap inner">
      <div className="page-head">
        <h1>Talk to us</h1>
        <p className="lead">We are based in Hyderabad, India.</p>
      </div>
      <ul className="ways">
        {ways.map((w) => (
          <li key={w.name}>
            <h2>{w.name}</h2>
            <p>{w.note}</p>
            <a href={w.href}>{w.value}</a>
          </li>
        ))}
      </ul>
      <section className="faq" id="faq">
        <h2>Common questions</h2>
        <div>
          {questions.map(([q, a]) => (
            <details key={q}><summary>{q}</summary><p>{a}</p></details>
          ))}
        </div>
      </section>
    </div>
  );
}
