import type { Metadata, Viewport } from "next";
import { Archivo } from "next/font/google";
import Link from "next/link";
import Brand from "@/components/Brand";
import MobileMenu from "@/components/MobileMenu";
import { site } from "@/lib/site";
import "./globals.css";

const archivo = Archivo({ subsets: ["latin"], axes: ["wdth"], variable: "--font-archivo" });

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: "KRM NEXORA | College project development", template: "%s | KRM NEXORA" },
  description:
    "Register your minor, major or final year project. We build software, hardware, IoT, AI/ML and mobile apps, with reports and slides.",
  openGraph: { siteName: site.name, type: "website", images: ["/projects/skillorbit/cover.webp"] },
};

export const viewport: Viewport = { themeColor: "#06120f" };

const links = [
  { href: "/projects", label: "Projects" },
  { href: "/#services", label: "Services" },
  { href: "/#process", label: "How it works" },
  { href: "/dashboard/student", label: "Track a project" },
  { href: "/contact", label: "Contact" },
];

const company = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "KRM NEXORA Technologies",
  url: site.url,
  logo: `${site.url}/icon.svg`,
  email: site.email,
  telephone: "+91 94412 05786",
  address: { "@type": "PostalAddress", addressLocality: "Hyderabad", addressCountry: "IN" },
  founder: ["Kaif", "Rithik", "Medhas"].map((name) => ({ "@type": "Person", name })),
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={archivo.variable}>
      <body>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(company).replace(/</g, "\\u003c") }} />
        <a href="#main" className="skip">Skip to content</a>
        <header className="top">
          <div className="wrap">
            <Brand />
            <nav className="nav" aria-label="Main">
              {links.map((l) => <Link key={l.href} href={l.href}>{l.label}</Link>)}
              <Link href="/register" className="btn btn-main">Register a project</Link>
            </nav>
            <MobileMenu links={links} />
          </div>
        </header>

        <main id="main">{children}</main>

        <footer className="foot">
          <div className="wrap">
            <div className="foot-grid">
              <div>
                <Brand />
                <p>Project development, hardware integration and documentation for college students.</p>
              </div>
              <div>
                <h2>Explore</h2>
                <ul>
                  {links.map((l) => <li key={l.href}><Link href={l.href}>{l.label}</Link></li>)}
                </ul>
              </div>
              <div>
                <h2>Policies</h2>
                <ul>
                  <li><Link href="/privacy">Privacy policy</Link></li>
                  <li><Link href="/terms">Terms of service</Link></li>
                  <li><Link href="/refund">Refund policy</Link></li>
                </ul>
              </div>
              <div>
                <h2>Contact</h2>
                <ul>
                  <li>Call <a href={site.phone.href}>{site.phone.label}</a></li>
                  <li>WhatsApp <a href={site.whatsapp.href}>{site.whatsapp.label}</a></li>
                  <li><a href={`mailto:${site.email}`}>{site.email}</a></li>
                  <li>Hyderabad, India</li>
                </ul>
              </div>
            </div>
            <div className="foot-end">
              <p>&copy; {new Date().getFullYear()} KRM NEXORA Technologies</p>
              <p>Built by Kaif, Rithik and Medhas</p>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
