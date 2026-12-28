import type { Metadata } from "next";
import FormAssembly from "@/components/FormAssembly";
import SubmitButton from "@/components/SubmitButton";
import { site } from "@/lib/site";
import { submitRegistration } from "../actions";

export const metadata: Metadata = { title: "Register a project" };

const types = ["Minor Project", "Major / Final Year Project", "Software Project", "Hardware Project", "IoT Project", "AI/ML Project", "Mobile Application", "Web Application", "Personal Portfolio"];
const statuses = ["New Project", "Already Have a Project", "Need Improvements", "Need UI/Dashboard", "Need Documentation", "Need PPT / Presentation"];
const stacks = ["React / Next.js", "Python / Django / Flask", "Java / Spring Boot", "Node.js / Express", "Flutter / Dart", "Android (Kotlin/Java)", "Arduino / ESP32", "Other / Not Sure"];
const budgets = ["Below ₹5,000", "₹5,000 - ₹10,000", "₹10,000 - ₹20,000", "Above ₹20,000"];

type FieldProps = React.InputHTMLAttributes<HTMLInputElement> & { name: string; label: string };

function Field({ label, name, ...rest }: FieldProps) {
  return (
    <div className="field">
      <label htmlFor={name}>{label} {!rest.required && <span className="opt">(optional)</span>}</label>
      <input id={name} name={name} className="input" {...rest} />
    </div>
  );
}

function Select({ label, name, options, required = true, defaultValue = "" }: { label: string; name: string; options: string[]; required?: boolean; defaultValue?: string }) {
  return (
    <div className="field">
      <label htmlFor={name}>{label} {!required && <span className="opt">(optional)</span>}</label>
      <select id={name} name={name} className="input" required={required} defaultValue={defaultValue}>
        <option value="" disabled={required}>Choose one</option>
        {options.map((o) => <option key={o}>{o}</option>)}
      </select>
    </div>
  );
}

export default async function RegisterPage({ searchParams }: PageProps<"/register">) {
  const upgrade = (await searchParams).type === "ui";

  return (
    <div className="wrap inner">
      <div className="page-head">
        <h1>{upgrade ? "Upgrade your project" : "Register your project"}</h1>
        <p className="lead">Tell us what you need and our team will contact you shortly.</p>
      </div>

      <div className="form-layout">
        <form id="register-form" action={submitRegistration}>
          <fieldset>
            <legend>About you</legend>
            <div className="fields">
              <Field label="Full name" name="fullName" autoComplete="name" required />
              <Field label="Email address" name="emailAddress" type="email" autoComplete="email" required />
              <Field label="Mobile number" name="mobileNumber" type="tel" autoComplete="tel" required />
              <Field label="College or university" name="college" autoComplete="organization" required />
              <Field label="Department" name="department" required />
              <Field label="Year or semester" name="yearSemester" required />
            </div>
          </fieldset>

          <fieldset>
            <legend>About the project</legend>
            <div className="fields">
              <div className="field wide">
                <label htmlFor="projectTitle">Project title or idea</label>
                <input id="projectTitle" name="projectTitle" className="input" required placeholder="Smart campus navigation system" />
              </div>
              <Select label="Project type" name="projectType" options={types} defaultValue={upgrade ? "Web Application" : ""} />
              <Select label="Where it stands now" name="projectStatus" options={statuses} defaultValue={upgrade ? "Need UI/Dashboard" : ""} />
              <Select label="Technology" name="techPreference" options={stacks} />
              <Select label="Budget range" name="budgetRange" options={budgets} required={false} />
              <Field label="When you need it" name="expectedDate" type="date" />
              <div className="field wide">
                <label htmlFor="requirements">What should it do?</label>
                <textarea id="requirements" name="requirements" className="input" rows={6} required placeholder="Describe what you want to build or the problem you are solving" />
              </div>
              <label className="check wide">
                <input type="checkbox" required />
                <span>I confirm that the information provided is correct.</span>
              </label>
              <div className="wide"><SubmitButton label="Send project request" pendingLabel="Sending…" /></div>
            </div>
          </fieldset>
        </form>

        <aside className="side">
          <div className="side-scene"><FormAssembly form="register-form" /></div>
          <div className="aside">
          <h2>What happens next</h2>
          <ol>
            <li><span>You get a registration ID on screen and by email.</span></li>
            <li><span>Send us any files you have (slides, PDF, source code) on WhatsApp.</span></li>
            <li><span>We agree the scope, timeline and cost with you before we start.</span></li>
            <li><span>You follow each stage on your tracking page.</span></li>
          </ol>
          <p>Questions first? Call <a className="link" href={site.phone.href}>{site.phone.label}</a> or WhatsApp <a className="link" href={site.whatsapp.href}>{site.whatsapp.label}</a>.</p>
          </div>
        </aside>
      </div>
    </div>
  );
}
