import { createFileRoute, Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Brain, Calendar, ChartBar, CheckCircle2, GraduationCap, Sparkles, Github, Shield, Mail } from "lucide-react";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "StudySync AI — Plan smarter. Stress less." },
      { name: "description", content: "AI-powered study planner that turns your exam dates and subjects into a personalized weekly schedule." },
    ],
  }),
  component: Landing,
});

function Nav() {
  return (
    <header className="sticky top-0 z-40 w-full border-b border-border/60 bg-background/70 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
        <Link to="/" className="flex items-center gap-2 font-semibold">
          <span className="grid h-8 w-8 place-items-center rounded-lg gradient-surface">
            <GraduationCap className="h-4 w-4 text-primary" />
          </span>
          <span className="text-lg">StudySync<span className="gradient-text"> AI</span></span>
        </Link>
        <nav className="hidden items-center gap-7 text-sm text-muted-foreground md:flex">
          <a href="#features" className="hover:text-foreground transition">Features</a>
          <a href="#how" className="hover:text-foreground transition">How it works</a>
          <a href="#about" className="hover:text-foreground transition">About</a>
        </nav>
        <div className="flex items-center gap-2">
          <Button asChild variant="ghost" size="sm"><Link to="/login">Login</Link></Button>
          <Button asChild size="sm"><Link to="/signup">Sign up</Link></Button>
        </div>
      </div>
    </header>
  );
}

function Hero() {
  return (
    <section className="relative overflow-hidden">
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute -top-32 left-1/2 h-[40rem] w-[40rem] -translate-x-1/2 rounded-full opacity-30 blur-3xl gradient-surface" />
      </div>
      <div className="mx-auto max-w-6xl px-4 py-24 text-center md:py-32">
        <div className="mx-auto inline-flex items-center gap-2 rounded-full border bg-card/60 px-3 py-1 text-xs text-muted-foreground backdrop-blur">
          <Sparkles className="h-3.5 w-3.5 text-primary" />
          AI study scheduling for college students
        </div>
        <h1 className="mx-auto mt-6 max-w-3xl text-4xl font-extrabold tracking-tight md:text-6xl">
          Plan smarter.<br />
          <span className="gradient-text">Ace every exam.</span>
        </h1>
        <p className="mx-auto mt-5 max-w-xl text-base text-muted-foreground md:text-lg">
          StudySync AI turns your subjects, exam dates, and available hours into a personalized weekly study plan — automatically.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Button asChild size="lg" className="px-6"><Link to="/signup">Get started — it's free</Link></Button>
          <Button asChild size="lg" variant="outline"><Link to="/login">Login</Link></Button>
        </div>
        <div className="mt-16 grid grid-cols-3 gap-6 text-left md:gap-8">
          {[
            { k: "10×", v: "faster planning" },
            { k: "85%", v: "tasks completed" },
            { k: "5+", v: "subjects tracked" },
          ].map((s) => (
            <div key={s.k} className="rounded-xl border bg-card/60 p-4 backdrop-blur">
              <div className="text-2xl font-bold gradient-text md:text-3xl">{s.k}</div>
              <div className="mt-1 text-xs text-muted-foreground md:text-sm">{s.v}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

const FEATURES = [
  { icon: Brain, title: "AI scheduling engine", desc: "Priority-based algorithm weighs exam urgency and subject difficulty to allocate your hours." },
  { icon: Calendar, title: "Weekly study plan", desc: "Generate a beautiful timetable in seconds. Regenerate any time your priorities shift." },
  { icon: ChartBar, title: "Progress analytics", desc: "Track completion rate, weekly hours, and subject-wise progress with rich charts." },
  { icon: CheckCircle2, title: "Topics & tasks", desc: "Break subjects into topics, mark them complete, and watch your progress grow." },
  { icon: GraduationCap, title: "Built for students", desc: "Designed for CS students juggling DSA, DBMS, OS, Networks, ML and more." },
  { icon: Shield, title: "Private by default", desc: "Your study data lives in your account. No noisy notifications, no distractions." },
];

function Features() {
  return (
    <section id="features" className="border-t bg-muted/30 py-24">
      <div className="mx-auto max-w-6xl px-4">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-bold tracking-tight md:text-4xl">Everything you need to study with intention</h2>
          <p className="mt-4 text-muted-foreground">Stop building plans on paper. Let StudySync do the math while you do the work.</p>
        </div>
        <div className="mt-14 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((f) => (
            <Card key={f.title} className="group relative overflow-hidden border bg-card/80 p-6 transition hover:-translate-y-0.5 hover:shadow-lg">
              <div className="mb-4 grid h-10 w-10 place-items-center rounded-lg gradient-surface">
                <f.icon className="h-5 w-5 text-primary" />
              </div>
              <h3 className="text-base font-semibold">{f.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{f.desc}</p>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}

function HowItWorks() {
  const steps = [
    { n: "01", t: "Add your subjects", d: "Drop in subjects with exam dates, difficulty, and target hours." },
    { n: "02", t: "Tell us your availability", d: "Set daily study hours, preferred time, and days off." },
    { n: "03", t: "Get your plan", d: "Our priority engine generates a balanced weekly schedule." },
  ];
  return (
    <section id="how" className="py-24">
      <div className="mx-auto max-w-6xl px-4">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-bold tracking-tight md:text-4xl">How it works</h2>
          <p className="mt-4 text-muted-foreground">Three steps from chaos to clarity.</p>
        </div>
        <div className="mt-14 grid gap-5 md:grid-cols-3">
          {steps.map((s) => (
            <Card key={s.n} className="p-6">
              <div className="text-3xl font-bold gradient-text">{s.n}</div>
              <h3 className="mt-3 text-base font-semibold">{s.t}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{s.d}</p>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}

function Testimonials() {
  const t = [
    { q: "Saved my finals week. Watching the priorities shift in real-time is addictive.", a: "Priya · CS Sophomore" },
    { q: "Finally a planner that gets that DSA needs more love than my electives.", a: "Marco · 2nd-year SE" },
    { q: "Replaced three apps and a paper planner. The analytics keep me honest.", a: "Aisha · CS Junior" },
  ];
  return (
    <section className="border-t bg-muted/30 py-24">
      <div className="mx-auto max-w-6xl px-4">
        <h2 className="text-center text-3xl font-bold tracking-tight md:text-4xl">Loved by students</h2>
        <div className="mt-12 grid gap-5 md:grid-cols-3">
          {t.map((x) => (
            <Card key={x.a} className="p-6">
              <p className="text-sm leading-relaxed">"{x.q}"</p>
              <p className="mt-4 text-xs font-medium text-muted-foreground">{x.a}</p>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}

function CTA() {
  return (
    <section id="about" className="py-24">
      <div className="mx-auto max-w-4xl px-4">
        <div className="overflow-hidden rounded-2xl border gradient-surface p-10 text-center md:p-14">
          <h2 className="text-3xl font-bold tracking-tight md:text-4xl">Start your smartest semester yet</h2>
          <p className="mx-auto mt-3 max-w-xl text-muted-foreground">Free to get started. Demo data included so you can explore the full dashboard in seconds.</p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Button asChild size="lg"><Link to="/signup">Create your account</Link></Button>
            <Button asChild variant="outline" size="lg"><Link to="/login">I already have one</Link></Button>
          </div>
        </div>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="border-t py-10">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 text-sm text-muted-foreground md:flex-row">
        <div className="flex items-center gap-2">
          <GraduationCap className="h-4 w-4 text-primary" />
          <span>© {new Date().getFullYear()} StudySync AI</span>
        </div>
        <div className="flex items-center gap-5">
          <a href="mailto:hello@studysync.app" className="inline-flex items-center gap-1.5 hover:text-foreground"><Mail className="h-3.5 w-3.5" /> Contact</a>
          <a href="https://github.com" target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 hover:text-foreground"><Github className="h-3.5 w-3.5" /> GitHub</a>
          <a href="#" className="inline-flex items-center gap-1.5 hover:text-foreground"><Shield className="h-3.5 w-3.5" /> Privacy</a>
        </div>
      </div>
    </footer>
  );
}

function Landing() {
  return (
    <div className="min-h-screen bg-background">
      <Nav />
      <main>
        <Hero />
        <Features />
        <HowItWorks />
        <Testimonials />
        <CTA />
      </main>
      <Footer />
    </div>
  );
}
