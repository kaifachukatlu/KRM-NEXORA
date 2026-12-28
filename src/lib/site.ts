export const site = {
  name: "KRM NEXORA",
  url: (process.env.NEXT_PUBLIC_SITE_URL || "https://krm-nexora.vercel.app").replace(/\/+$/, ""),
  phone: { label: "94412 05786", href: "tel:+919441205786" },
  whatsapp: { label: "63044 57355", href: "https://wa.me/916304457355" },
  email: "support@krmnexora.com",
};

export const stages = [
  { name: "Registered", note: "You send the form and get a registration ID." },
  { name: "Requirement Review", note: "We go through your idea, scope, timeline and cost with you." },
  { name: "Development", note: "We build the software, hardware or both." },
  { name: "Testing", note: "We check that it works the way you asked." },
  { name: "Documentation", note: "We prepare the report and slides, if you asked for them." },
  { name: "Completed", note: "You download the files from your tracking page." },
];

export const formatDate = (d: Date) =>
  d.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Kolkata" });
