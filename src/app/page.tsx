import { Navbar } from "@/components/marketing/navbar";
import { Container } from "@/components/ui/container";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/card";
import {
  ScanLine,
  Video,
  Truck,
  Upload,
  Activity,
  Stethoscope,
  ShieldCheck,
  Lock,
  BadgeCheck,
  Sparkles,
  Baby,
  Star,
} from "lucide-react";

const features = [
  {
    icon: ScanLine,
    title: "AI Skin Diagnostics",
    desc: "Photograph a concern and get a triaged read in about 2 seconds, powered by our EfficientNetB0 classifier.",
  },
  {
    icon: Video,
    title: "24/7 Specialist Consultations",
    desc: "Chat or video with board-certified GPs, pediatricians, and dermatologists whenever you need them.",
  },
  {
    icon: Truck,
    title: "Doorstep Pharmacy Delivery",
    desc: "Prescriptions route straight to a verified pharmacy and arrive at your door — no extra pharmacy run.",
  },
];

const steps = [
  { icon: Upload, title: "Upload a photo", desc: "Guided capture with on-screen framing so the scan reads clean the first time." },
  { icon: Activity, title: "Get an AI triage", desc: "Top-3 predictions and an urgency level, in seconds." },
  { icon: Stethoscope, title: "Consult a specialist", desc: "Escalate straight into chat or video with the right doctor." },
  { icon: Truck, title: "Receive meds", desc: "Prescription and lab orders, fulfilled and delivered." },
];

const specialties = [
  { icon: Stethoscope, name: "General Practitioners", count: "42 online now" },
  { icon: Sparkles, name: "Dermatologists", count: "26 online now" },
  { icon: Baby, name: "Pediatricians", count: "18 online now" },
];

export default function LandingPage() {
  return (
    <>
      <Navbar />

      {/* Hero */}
      <section className="relative overflow-hidden bg-pine-900">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(127,179,163,0.25),transparent_45%),radial-gradient(circle_at_80%_0%,rgba(79,70,229,0.25),transparent_40%)]" />
        <Container className="relative grid gap-12 py-20 md:grid-cols-2 md:items-center md:py-28">
          <div className="animate-fadeUp">
            <Badge tone="indigo" className="bg-indigo-500/15 text-indigo-200">
              <Sparkles size={12} /> AI triage in ~2 seconds
            </Badge>
            <h1 className="mt-6 font-display text-4xl font-medium leading-[1.08] text-white text-balance md:text-6xl">
              Healthcare in your pocket:{" "}
              <span className="italic text-pine-200">AI diagnostics</span> &amp;
              teleconsultations.
            </h1>
            <p className="mt-6 max-w-md text-lg text-pine-100/80">
              Scan a skin concern, get triaged instantly, and talk to a certified
              specialist — all before you'd have finished waiting in a clinic lobby.
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Button href="/patient/scanner" variant="coral" size="lg">
                <ScanLine size={18} /> Scan skin condition now
              </Button>
              <Button href="/patient/doctors" variant="outline-light" size="lg">
                Book a doctor
              </Button>
            </div>
          </div>

          {/* Signature element: phone with scan-line sweep */}
          <div className="relative mx-auto flex h-[420px] w-[220px] items-center justify-center md:h-[480px] md:w-[250px]">
            <div className="relative h-full w-full overflow-hidden rounded-[2.5rem] border-[6px] border-pine-950 bg-gradient-to-b from-pine-300 via-pine-400 to-pine-600 shadow-2xl">
              <div className="absolute inset-x-0 top-0 h-6 rounded-b-2xl bg-pine-950/80 mx-auto w-24" />
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 px-6 text-center">
                <span className="font-mono text-[10px] uppercase tracking-[0.3em] text-white/70">
                  Analyzing
                </span>
                <div className="h-1.5 w-32 overflow-hidden rounded-full bg-white/20">
                  <div className="h-full w-2/3 rounded-full bg-white/90" />
                </div>
              </div>
              <div className="absolute left-0 right-0 h-16 bg-gradient-to-b from-transparent via-white/40 to-transparent animate-scanline" />
            </div>
            <div className="absolute -bottom-6 left-1/2 flex -translate-x-1/2 items-center gap-2 rounded-full bg-white px-4 py-2 shadow-soft">
              <span className="h-2 w-2 rounded-full bg-coral-500 animate-pulse" />
              <span className="font-mono text-xs font-medium text-ink-800">Triage: Moderate</span>
            </div>
          </div>
        </Container>
      </section>

      {/* Features */}
      <section id="services" className="py-24">
        <Container>
          <div className="mx-auto max-w-2xl text-center">
            <span className="text-sm font-medium uppercase tracking-widest text-pine-500">
              What you get
            </span>
            <h2 className="mt-3 font-display text-3xl font-medium text-ink-900 md:text-4xl">
              One app, the whole visit.
            </h2>
          </div>
          <div className="mt-14 grid gap-6 md:grid-cols-3">
            {features.map((f) => (
              <div key={f.title} className="rounded-2xl border border-pine-100 bg-white p-8 shadow-card">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-pine-50 text-pine-700">
                  <f.icon size={20} />
                </span>
                <h3 className="mt-5 font-display text-xl font-medium text-ink-900">{f.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-700/80">{f.desc}</p>
              </div>
            ))}
          </div>
        </Container>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="bg-pine-50 py-24">
        <Container>
          <div className="mx-auto max-w-2xl text-center">
            <span className="text-sm font-medium uppercase tracking-widest text-pine-500">
              How it works
            </span>
            <h2 className="mt-3 font-display text-3xl font-medium text-ink-900 md:text-4xl">
              From concern to cure, in four steps.
            </h2>
          </div>
          <div className="relative mt-16 grid gap-10 md:grid-cols-4">
            <div className="absolute left-0 right-0 top-6 hidden h-px bg-pine-200 md:block" />
            {steps.map((s, i) => (
              <div key={s.title} className="relative text-center">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border-2 border-pine-700 bg-pine-50 font-mono text-sm font-semibold text-pine-700">
                  {String(i + 1).padStart(2, "0")}
                </div>
                <s.icon className="mx-auto mt-4 text-pine-600" size={22} />
                <h3 className="mt-3 font-medium text-ink-900">{s.title}</h3>
                <p className="mt-1 text-sm text-ink-700/70">{s.desc}</p>
              </div>
            ))}
          </div>
        </Container>
      </section>

      {/* Doctor network */}
      <section id="doctors" className="py-24">
        <Container>
          <div className="grid gap-12 md:grid-cols-2 md:items-center">
            <div>
              <span className="text-sm font-medium uppercase tracking-widest text-pine-500">
                Doctor network
              </span>
              <h2 className="mt-3 font-display text-3xl font-medium text-ink-900 md:text-4xl">
                Board-certified, always on call.
              </h2>
              <p className="mt-4 max-w-md text-ink-700/80">
                General practitioners, pediatricians, and dermatologists — vetted,
                licensed, and rated by patients like you.
              </p>
              <Button href="/patient/doctors" variant="primary" size="md" className="mt-6">
                Browse the network
              </Button>
            </div>
            <div className="grid gap-4">
              {specialties.map((s) => (
                <div
                  key={s.name}
                  className="flex items-center justify-between rounded-2xl border border-pine-100 bg-white p-5 shadow-card"
                >
                  <div className="flex items-center gap-4">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-pine-50 text-pine-700">
                      <s.icon size={18} />
                    </span>
                    <div>
                      <p className="font-medium text-ink-900">{s.name}</p>
                      <p className="text-xs text-ink-700/60">{s.count}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 text-amber-500">
                    <Star size={14} fill="currentColor" />
                    <span className="text-sm font-medium text-ink-800">4.8</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </Container>
      </section>

      {/* Trust & safety */}
      <section className="bg-ink-900 py-16">
        <Container>
          <div className="grid gap-8 text-pine-100 sm:grid-cols-3">
            <div className="flex items-start gap-3">
              <ShieldCheck className="mt-1 shrink-0 text-pine-300" size={22} />
              <div>
                <p className="font-medium text-white">HIPAA / GDPR-ready</p>
                <p className="mt-1 text-sm text-pine-200/70">
                  Your records are encrypted in transit and at rest.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <BadgeCheck className="mt-1 shrink-0 text-pine-300" size={22} />
              <div>
                <p className="font-medium text-white">Licensed clinicians only</p>
                <p className="mt-1 text-sm text-pine-200/70">
                  Every doctor is credential-verified before they see a patient.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Lock className="mt-1 shrink-0 text-pine-300" size={22} />
              <div>
                <p className="font-medium text-white">AI is a triage aid, not a diagnosis</p>
                <p className="mt-1 text-sm text-pine-200/70">
                  Every scan result recommends confirming with a licensed specialist.
                </p>
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* Footer */}
      <footer className="bg-mist-200 py-14">
        <Container className="flex flex-col gap-10 md:flex-row md:justify-between">
          <div className="max-w-xs">
            <span className="font-display text-lg font-semibold text-ink-900">PocketDoc</span>
            <p className="mt-3 text-sm text-ink-700/70">
              Healthcare in your pocket. Not a substitute for emergency care — dial
              your local emergency number for urgent, life-threatening symptoms.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-10 sm:grid-cols-3">
            <div>
              <p className="text-sm font-medium text-ink-900">Product</p>
              <ul className="mt-3 space-y-2 text-sm text-ink-700/70">
                <li>AI Scanner</li>
                <li>Find Doctors</li>
                <li>Pharmacy</li>
              </ul>
            </div>
            <div>
              <p className="text-sm font-medium text-ink-900">Company</p>
              <ul className="mt-3 space-y-2 text-sm text-ink-700/70">
                <li>About</li>
                <li>Careers</li>
                <li>Contact</li>
              </ul>
            </div>
            <div>
              <p className="text-sm font-medium text-ink-900">Legal</p>
              <ul className="mt-3 space-y-2 text-sm text-ink-700/70">
                <li>Terms</li>
                <li>Privacy Policy</li>
                <li>Medical Disclaimer</li>
              </ul>
            </div>
          </div>
        </Container>
        <Container className="mt-10 border-t border-ink-900/10 pt-6 text-xs text-ink-700/60">
          © 2026 PocketDoc. All rights reserved.
        </Container>
      </footer>
    </>
  );
}
