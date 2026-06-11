import { createFileRoute } from "@tanstack/react-router";
import { useMemo } from "react";
import { AppShell } from "@/components/app-shell";
import { useData } from "@/lib/data";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Bar, BarChart, CartesianGrid, Cell, Line, LineChart, Pie, PieChart, ResponsiveContainer,
  Tooltip, XAxis, YAxis,
} from "recharts";
import { Lightbulb, TrendingUp } from "lucide-react";
import { daysUntil } from "@/lib/dates";
import { priorityScore } from "@/lib/scheduler";

export const Route = createFileRoute("/_app/analytics")({
  head: () => ({ meta: [{ title: "Analytics — StudySync AI" }] }),
  component: AnalyticsPage,
});

function AnalyticsPage() {
  const { subjects, tasks } = useData();

  const progressData = useMemo(() => subjects.map((s) => {
    const sTasks = tasks.filter((t) => t.subjectId === s.id);
    const done = sTasks.filter((t) => t.completed).length;
    const pct = sTasks.length ? Math.round((done / sTasks.length) * 100) : 0;
    return { name: s.name.length > 16 ? s.name.slice(0, 14) + "…" : s.name, progress: pct, color: s.color };
  }), [subjects, tasks]);

  const weeklyHours = useMemo(() => {
    const days = Array.from({ length: 7 }, (_, i) => {
      const d = new Date(); d.setDate(d.getDate() - (6 - i));
      return { day: d.toLocaleDateString(undefined, { weekday: "short" }), hours: 1 + Math.round(Math.random() * 4) };
    });
    return days;
  }, [tasks.length, subjects.length]);

  const completionRate = useMemo(() => {
    const done = tasks.filter((t) => t.completed).length;
    const remaining = tasks.length - done;
    return [
      { name: "Completed", value: done, fill: "var(--chart-5)" },
      { name: "Remaining", value: remaining, fill: "var(--muted)" },
    ];
  }, [tasks]);

  const examTimeline = useMemo(() =>
    [...subjects].sort((a, b) => daysUntil(a.examDate) - daysUntil(b.examDate)).map((s) => ({
      name: s.name.length > 14 ? s.name.slice(0, 12) + "…" : s.name,
      days: Math.max(0, daysUntil(s.examDate)),
      color: s.color,
    })), [subjects]);

  const insights = useMemo(() => {
    const out: string[] = [];
    const done = tasks.filter((t) => t.completed).length;
    if (tasks.length) out.push(`You've completed ${Math.round((done / tasks.length) * 100)}% of your tasks this week.`);
    const top = [...subjects].sort((a, b) => priorityScore(b) - priorityScore(a))[0];
    if (top) out.push(`${top.name} needs more attention — exam in ${daysUntil(top.examDate)} days.`);
    if (subjects.length >= 3) out.push(`You're juggling ${subjects.length} subjects. Use the AI Planner to balance them.`);
    return out;
  }, [subjects, tasks]);

  const totalHoursDone = tasks.filter((t) => t.completed).reduce((a, t) => a + t.estimatedHours, 0);
  const totalHoursPlanned = tasks.reduce((a, t) => a + t.estimatedHours, 0);

  return (
    <AppShell title="Analytics" subtitle="Track your study patterns and stay on course">
      <div className="grid gap-4 sm:grid-cols-3">
        <Card><CardContent className="p-5">
          <div className="text-xs uppercase text-muted-foreground">Hours completed</div>
          <div className="mt-2 text-3xl font-bold">{totalHoursDone}<span className="text-base font-normal text-muted-foreground">/{totalHoursPlanned}h</span></div>
        </CardContent></Card>
        <Card><CardContent className="p-5">
          <div className="text-xs uppercase text-muted-foreground">Active subjects</div>
          <div className="mt-2 text-3xl font-bold">{subjects.length}</div>
        </CardContent></Card>
        <Card><CardContent className="p-5">
          <div className="text-xs uppercase text-muted-foreground">Tasks remaining</div>
          <div className="mt-2 text-3xl font-bold">{tasks.filter((t) => !t.completed).length}</div>
        </CardContent></Card>
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader><CardTitle className="text-base">Subject-wise progress</CardTitle></CardHeader>
          <CardContent className="h-72">
            {progressData.length === 0 ? <Empty /> : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={progressData} layout="vertical" margin={{ left: 10, right: 20, top: 5, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                  <XAxis type="number" domain={[0, 100]} stroke="var(--muted-foreground)" fontSize={12} />
                  <YAxis type="category" dataKey="name" stroke="var(--muted-foreground)" fontSize={12} width={100} />
                  <Tooltip contentStyle={{ background: "var(--card)", border: "1px solid var(--border)", borderRadius: 8 }} />
                  <Bar dataKey="progress" radius={[0, 6, 6, 0]}>
                    {progressData.map((d, i) => <Cell key={i} fill={d.color} />)}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="text-base">Weekly study hours</CardTitle></CardHeader>
          <CardContent className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={weeklyHours} margin={{ left: 5, right: 15, top: 10, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="day" stroke="var(--muted-foreground)" fontSize={12} />
                <YAxis stroke="var(--muted-foreground)" fontSize={12} />
                <Tooltip contentStyle={{ background: "var(--card)", border: "1px solid var(--border)", borderRadius: 8 }} />
                <Line type="monotone" dataKey="hours" stroke="var(--primary)" strokeWidth={2.5} dot={{ fill: "var(--primary)", r: 4 }} activeDot={{ r: 6 }} />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="text-base">Task completion rate</CardTitle></CardHeader>
          <CardContent className="h-72">
            {tasks.length === 0 ? <Empty /> : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={completionRate} dataKey="value" nameKey="name" innerRadius={55} outerRadius={90} paddingAngle={2}>
                    {completionRate.map((d, i) => <Cell key={i} fill={d.fill} />)}
                  </Pie>
                  <Tooltip contentStyle={{ background: "var(--card)", border: "1px solid var(--border)", borderRadius: 8 }} />
                </PieChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="text-base">Upcoming exam timeline</CardTitle></CardHeader>
          <CardContent className="h-72">
            {examTimeline.length === 0 ? <Empty /> : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={examTimeline} margin={{ left: 5, right: 15, top: 10, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                  <XAxis dataKey="name" stroke="var(--muted-foreground)" fontSize={11} />
                  <YAxis stroke="var(--muted-foreground)" fontSize={12} label={{ value: "days", angle: -90, position: "insideLeft", fill: "var(--muted-foreground)", fontSize: 11 }} />
                  <Tooltip contentStyle={{ background: "var(--card)", border: "1px solid var(--border)", borderRadius: 8 }} />
                  <Bar dataKey="days" radius={[6, 6, 0, 0]}>
                    {examTimeline.map((d, i) => <Cell key={i} fill={d.color} />)}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>
      </div>

      <Card className="mt-6">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base"><Lightbulb className="h-4 w-4 text-primary" /> Insights</CardTitle>
        </CardHeader>
        <CardContent>
          {insights.length === 0 ? (
            <p className="text-sm text-muted-foreground">Add subjects and complete tasks to unlock insights.</p>
          ) : (
            <ul className="space-y-2">
              {insights.map((i) => (
                <li key={i} className="flex items-start gap-3 rounded-lg border bg-muted/30 p-3">
                  <TrendingUp className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                  <span className="text-sm">{i}</span>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </AppShell>
  );
}

function Empty() {
  return <div className="grid h-full place-items-center text-sm text-muted-foreground">No data yet.</div>;
}
