import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { AppShell } from "@/components/app-shell";
import { useAuth } from "@/lib/auth";
import { useData } from "@/lib/data";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Sparkles, Download, RotateCw } from "lucide-react";
import { generateSchedule } from "@/lib/scheduler";
import { toast } from "sonner";
import type { StudyPlan } from "@/lib/types";

export const Route = createFileRoute("/_app/planner")({
  head: () => ({ meta: [{ title: "AI Planner — StudySync AI" }] }),
  component: PlannerPage,
});

const DAY_LABELS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function PlannerPage() {
  const { user, prefs, updatePrefs } = useAuth();
  const { subjects, tasks, plan, setPlan } = useData();

  const [daily, setDaily] = useState(prefs.dailyHours);
  const [time, setTime] = useState<"morning" | "afternoon" | "evening">(prefs.preferredTime);
  const [daysOff, setDaysOff] = useState<number[]>([0]); // Sunday off

  const grouped = useMemo(() => {
    if (!plan) return new Map<string, typeof plan.sessions>();
    const m = new Map<string, typeof plan.sessions>();
    plan.sessions.forEach((s) => {
      const key = s.scheduledDate.slice(0, 10);
      if (!m.has(key)) m.set(key, []);
      m.get(key)!.push(s);
    });
    return m;
  }, [plan]);

  function regen() {
    if (subjects.length === 0) { toast.error("Add a subject first"); return; }
    const sessions = generateSchedule({ subjects, tasks, dailyHours: daily, daysOff, horizonDays: 14 });
    const newPlan: StudyPlan = {
      id: crypto.randomUUID(),
      userId: user!.id,
      generatedAt: new Date().toISOString(),
      dailyHours: daily,
      preferredTime: time,
      daysOff,
      sessions,
    };
    setPlan(newPlan);
    updatePrefs({ dailyHours: daily, preferredTime: time });
    toast.success(`Generated ${sessions.length} sessions across the next 2 weeks`);
  }

  return (
    <AppShell
      title="AI Study Planner"
      subtitle="Personalized schedule based on urgency and difficulty"
      actions={
        <div className="hidden gap-2 sm:flex">
          <Button variant="outline" onClick={() => window.print()} disabled={!plan}>
            <Download className="mr-2 h-4 w-4" /> Download PDF
          </Button>
          <Button onClick={regen}><Sparkles className="mr-2 h-4 w-4" /> Generate plan</Button>
        </div>
      }
    >
      <Card className="no-print">
        <CardHeader><CardTitle className="text-base">Your preferences</CardTitle></CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-3">
          <div className="space-y-2">
            <Label>Daily study hours</Label>
            <Input type="number" min={1} max={12} value={daily} onChange={(e) => setDaily(Number(e.target.value))} />
          </div>
          <div className="space-y-2">
            <Label>Preferred time</Label>
            <Select value={time} onValueChange={(v) => setTime(v as typeof time)}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="morning">Morning</SelectItem>
                <SelectItem value="afternoon">Afternoon</SelectItem>
                <SelectItem value="evening">Evening</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label>Days off</Label>
            <div className="flex flex-wrap gap-2 pt-1">
              {DAY_LABELS.map((d, i) => {
                const checked = daysOff.includes(i);
                return (
                  <label key={d} className={`flex cursor-pointer items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-xs transition ${checked ? "bg-primary text-primary-foreground border-primary" : "hover:bg-accent"}`}>
                    <Checkbox className="sr-only" checked={checked} onCheckedChange={(v) => {
                      setDaysOff((prev) => v ? [...prev, i] : prev.filter((x) => x !== i));
                    }} />
                    {d}
                  </label>
                );
              })}
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="mt-6 flex items-center justify-between sm:hidden no-print">
        <Button onClick={regen} size="sm"><RotateCw className="mr-2 h-4 w-4" />Generate</Button>
        <Button variant="outline" size="sm" onClick={() => window.print()} disabled={!plan}><Download className="mr-2 h-4 w-4" />PDF</Button>
      </div>

      <div className="mt-6">
        {!plan ? (
          <Card className="grid place-items-center p-12 text-center">
            <div className="grid h-12 w-12 place-items-center rounded-full gradient-surface">
              <Sparkles className="h-6 w-6 text-primary" />
            </div>
            <h3 className="mt-4 text-base font-semibold">Your plan will appear here</h3>
            <p className="mt-1 max-w-sm text-sm text-muted-foreground">Set your preferences above and hit Generate. We'll prioritize based on exam date and difficulty.</p>
          </Card>
        ) : (
          <>
            <div className="mb-4 flex items-center justify-between gap-2">
              <div className="text-sm text-muted-foreground">Generated {new Date(plan.generatedAt).toLocaleString()} · {plan.sessions.length} sessions</div>
              <Badge variant="secondary" className="no-print">{plan.dailyHours}h/day · {plan.preferredTime}</Badge>
            </div>
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {Array.from(grouped.entries()).map(([date, sessions]) => {
                const d = new Date(date);
                return (
                  <Card key={date} className="overflow-hidden">
                    <div className="flex items-center justify-between border-b bg-muted/40 px-4 py-3">
                      <div>
                        <div className="text-xs uppercase tracking-wide text-muted-foreground">{d.toLocaleDateString(undefined, { weekday: "long" })}</div>
                        <div className="text-sm font-semibold">{d.toLocaleDateString(undefined, { month: "short", day: "numeric" })}</div>
                      </div>
                      <Badge variant="outline">{sessions.reduce((a, s) => a + s.scheduledHours, 0)}h</Badge>
                    </div>
                    <div className="space-y-2 p-3">
                      {sessions.map((s) => {
                        const sub = subjects.find((x) => x.id === s.subjectId);
                        const task = tasks.find((t) => t.id === s.taskId);
                        return (
                          <div key={s.id} className="flex items-center gap-3 rounded-md border bg-card p-2.5">
                            <span className="h-8 w-1 rounded-full" style={{ background: sub?.color }} />
                            <div className="min-w-0 flex-1">
                              <div className="truncate text-sm font-medium">{task?.title ?? "Task"}</div>
                              <div className="truncate text-xs text-muted-foreground">{sub?.name}</div>
                            </div>
                            <Badge>{s.scheduledHours}h</Badge>
                          </div>
                        );
                      })}
                    </div>
                  </Card>
                );
              })}
            </div>
          </>
        )}
      </div>
    </AppShell>
  );
}
