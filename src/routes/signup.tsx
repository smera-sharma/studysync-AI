import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useAuth } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { GraduationCap, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { z } from "zod";

export const Route = createFileRoute("/signup")({
  head: () => ({ meta: [{ title: "Sign up — StudySync AI" }, { name: "description", content: "Create your free StudySync AI account." }] }),
  component: SignupPage,
});

const schema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(80),
  email: z.string().trim().email("Enter a valid email").max(255),
  password: z.string().min(6, "Password must be at least 6 characters").max(128),
  confirm: z.string(),
}).refine((d) => d.password === d.confirm, { message: "Passwords don't match", path: ["confirm"] });

function SignupPage() {
  const { signup, user, ready } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "", confirm: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);

  useEffect(() => { if (ready && user) navigate({ to: "/dashboard" }); }, [ready, user, navigate]);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const parsed = schema.safeParse(form);
    if (!parsed.success) {
      const errs: Record<string, string> = {};
      parsed.error.issues.forEach((i) => { errs[i.path[0] as string] = i.message; });
      setErrors(errs);
      return;
    }
    setErrors({});
    setLoading(true);
    try {
      await signup(form.name.trim(), form.email.trim(), form.password);
      toast.success("Account created — welcome!");
      navigate({ to: "/dashboard" });
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Sign up failed";
      setErrors({ email: msg });
      toast.error(msg);
    } finally { setLoading(false); }
  }

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="flex items-center justify-center p-6 md:p-12">
        <Card className="w-full max-w-md p-8">
          <h1 className="text-2xl font-bold">Create your account</h1>
          <p className="mt-1 text-sm text-muted-foreground">Start planning smarter in under a minute.</p>
          <form onSubmit={onSubmit} className="mt-6 space-y-4" noValidate>
            <Field id="name" label="Full name" value={form.name} error={errors.name} onChange={(v) => setForm({ ...form, name: v })} placeholder="Ada Lovelace" />
            <Field id="email" type="email" label="Email" value={form.email} error={errors.email} onChange={(v) => setForm({ ...form, email: v })} placeholder="you@university.edu" />
            <Field id="password" type="password" label="Password" value={form.password} error={errors.password} onChange={(v) => setForm({ ...form, password: v })} placeholder="At least 6 characters" />
            <Field id="confirm" type="password" label="Confirm password" value={form.confirm} error={errors.confirm} onChange={(v) => setForm({ ...form, confirm: v })} placeholder="Repeat password" />
            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Create account"}
            </Button>
          </form>
          <p className="mt-6 text-center text-sm text-muted-foreground">
            Already have one? <Link to="/login" className="font-medium text-primary hover:underline">Log in</Link>
          </p>
        </Card>
      </div>
      <div className="hidden flex-col justify-between gradient-surface p-12 lg:flex">
        <Link to="/" className="flex items-center gap-2 font-semibold">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-background/60"><GraduationCap className="h-4 w-4 text-primary" /></span>
          StudySync <span className="gradient-text">AI</span>
        </Link>
        <div>
          <h2 className="text-3xl font-bold">Your semester, finally organized.</h2>
          <p className="mt-4 text-sm text-muted-foreground">We seed your account with realistic CS demo data so you can explore the planner instantly.</p>
        </div>
        <p className="text-xs text-muted-foreground">© {new Date().getFullYear()} StudySync AI</p>
      </div>
    </div>
  );
}

function Field({ id, label, value, onChange, error, type = "text", placeholder }: { id: string; label: string; value: string; onChange: (v: string) => void; error?: string; type?: string; placeholder?: string }) {
  return (
    <div className="space-y-2">
      <Label htmlFor={id}>{label}</Label>
      <Input id={id} type={type} value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} aria-invalid={!!error} />
      {error && <p className="text-xs text-destructive">{error}</p>}
    </div>
  );
}
