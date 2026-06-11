import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo } from "react";
import { AppShell } from "@/components/app-shell";
import { useAuth } from "@/lib/auth";
import { useData } from "@/lib/data";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { BookOpen, Calendar, CheckCircle2, Flame, Sparkles, X } from "lucide-react";
import { daysUntil, formatShort } from "@/lib/dates";
import { generateSchedule, priorityScore } from "@/lib/scheduler";
import { toast } from "sonner";

export const Route = createFileRoute("/_app/dashboard")({
  head: () => ({ meta: [{ title: "Dashboard — StudySync AI" }] }),
  component: Dashboard,
});

function Stat({ icon: Icon, label, value, hint, accent }: { icon: typeof BookOpen; label: string; value: string | number; hint?: string; accent?: string }) {
  return (
    <Card className="overflow-hidden">
      <CardContent className="p-5">
        <div className="flex items-start justify-between">
          <div>
            <div className="text-xs uppercase tracking-wide text-muted-foreground">{label}</div>
            <div className="mt-2 text-3xl font-bold">{value}</div>
            {hint && <div className="mt-1 text-xs text-muted-foreground">{hint}</div>}
          </div>
          <div className="grid h-10 w-10 place-items-center rounded-lg" style={{ background: accent ?? "var(--accent)" }}>
            <Icon className="h-5 w-5 text-primary" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function Dashboard() {
  const { user, prefs } = useAuth();
  const { subjects, tasks, toggleTask } = useData();

  const stats = useMemo(() => {
    const upcoming = subjects.filter((s) => daysUntil(s.examDate) >= 0).length;
    const completed = tasks.filter((t) => t.completed).length;
    return {
      subjects: subjects.length,
      upcoming,
      completed,
      streak: Math.min(7, completed),
    };
  }, [subjects, tasks]);

  const todaySessions = useMemo(() => {
    const sessions = generateSchedule({
      subjects,
      tasks,
      dailyHours: prefs.dailyHours,
      daysOff: [],
      horizonDays: 1,
    });
    return sessions.map((s) => {
      const subj = subjects.find((x) => x.id === s.subjectId);
      const task = tasks.find((t) => t.id === s.taskId);
      return { ...s, subj, task };
    }).filter((x) => x.subj && x.task);
  }, [subjects, tasks, prefs.dailyHours]);

  const upcomingExams = useMemo(() =>
    [...subjects].sort((a, b) => priorityScore(b) - priorityScore(a)).slice(0, 5),
  [subjects]);

  return (
    <AppShell title={`Welcome back, ${user?.name.split(" ")[0] ?? "there"} 👋`} subtitle="Here's your study snapshot for today.">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat icon={BookOpen} label="Total subjects" value={stats.subjects} hint="Active this term" />
        <Stat icon={Calendar} label="Upcoming exams" value={stats.upcoming} hint="In the next 30 days" />
        <Stat icon={CheckCircle2} label="Tasks completed" value={stats.completed} hint={`${tasks.length} total`} />
        <Stat icon={Flame} label="Study streak" value={`${stats.streak}d`} hint="Keep it going" />
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-start justify-between space-y-0">
            <div>
              <CardTitle className="text-base">Today's study plan</CardTitle>
              <p className="mt-1 text-xs text-muted-foreground">{todaySessions.length} session{todaySessions.length === 1 ? "" : "s"} prioritized by exam urgency</p>
            </div>
            <Button asChild size="sm" variant="outline">
              <Link to="/planner"><Sparkles className="mr-2 h-4 w-4" /> Open planner</Link>
            </Button>
          </CardHeader>
          <CardContent className="space-y-2">
            {todaySessions.length === 0 ? (
              <EmptyState message="No tasks scheduled. Add subjects to get started." />
            ) : (
              todaySessions.map((s) => (
                <div key={s.id} className="flex items-center justify-between gap-3 rounded-lg border bg-card p-3 hover:shadow-sm transition">
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="h-9 w-1.5 shrink-0 rounded-full" style={{ background: s.subj!.color }} />
                    <div className="min-w-0">
                      <div className="truncate text-sm font-medium">{s.task!.title}</div>
                      <div className="truncate text-xs text-muted-foreground">{s.subj!.name} · {s.scheduledHours}h block</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-1">
                    <Button size="sm" variant="ghost" onClick={() => { toggleTask(s.task!.id); toast.success("Marked complete"); }}>
                      <CheckCircle2 className="mr-1.5 h-4 w-4" /> Complete
                    </Button>
                    <Button size="sm" variant="ghost" onClick={() => toast.info("Skipped — will reschedule")}>
                      <X className="mr-1.5 h-4 w-4" /> Skip
                    </Button>
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Upcoming exams</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {upcomingExams.length === 0 ? (
              <EmptyState message="No subjects yet." />
            ) : upcomingExams.map((s) => {
              const d = daysUntil(s.examDate);
              const done = tasks.filter((t) => t.subjectId === s.id && t.completed).length;
              const total = tasks.filter((t) => t.subjectId === s.id).length;
              const pct = total ? Math.round((done / total) * 100) : 0;
              return (
                <div key={s.id}>
                  <div className="flex items-center justify-between">
                    <div className="min-w-0">
                      <div className="truncate text-sm font-medium">{s.name}</div>
                      <div className="text-xs text-muted-foreground">{formatShort(s.examDate)}</div>
                    </div>
                    <Badge variant={d <= 7 ? "destructive" : d <= 14 ? "default" : "secondary"}>{d}d</Badge>
                  </div>
                  <Progress value={pct} className="mt-2 h-1.5" />
                </div>
              );
            })}
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}

function EmptyState({ message }: { message: string }) {
  return (
    <div className="grid place-items-center rounded-lg border border-dashed py-10 text-center text-sm text-muted-foreground">
      {message}
    </div>
  );
}
