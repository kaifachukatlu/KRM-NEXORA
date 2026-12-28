import Link from "next/link";

export default function NotFound() {
  return (
    <div className="wrap inner">
      <div className="page-head">
        <h1>We can&apos;t find that page</h1>
        <p className="lead">The link may be old, or a registration ID may be incomplete.</p>
        <div className="btn-row">
          <Link href="/" className="btn btn-dark">Go to the home page</Link>
          <Link href="/dashboard/student" className="btn btn-line">Track a project</Link>
        </div>
      </div>
    </div>
  );
}
