import type { Subject, Task, StudySession } from "./types";

export function priorityScore(subject: Subject): number {
  const ms = new Date(subject.examDate).getTime() - Date.now();
  const days = Math.max(1, ms / 86400000);
  return (1 / days) * 70 + (subject.difficulty / 5) * 30;
}

export type ScheduleInput = {
  subjects: Subject[];
  tasks: Task[];
  dailyHours: number;
  daysOff: number[]; // 0=Sun..6=Sat
  horizonDays?: number;
};

export function generateSchedule({ subjects, tasks, dailyHours, daysOff, horizonDays = 14 }: ScheduleInput): StudySession[] {
  const pending = tasks
    .filter((t) => !t.completed)
    .map((t) => {
      const s = subjects.find((x) => x.id === t.subjectId)!;
      return { task: t, subject: s, score: priorityScore(s) };
    })
    .filter((x) => x.subject)
    .sort((a, b) => b.score - a.score);

  const sessions: StudySession[] = [];
  let remaining = pending.map((p) => ({ ...p, left: p.task.estimatedHours }));

  for (let d = 0; d < horizonDays && remaining.some((r) => r.left > 0); d++) {
    const date = new Date();
    date.setDate(date.getDate() + d);
    date.setHours(0, 0, 0, 0);
    if (daysOff.includes(date.getDay())) continue;

    let hoursLeft = dailyHours;
    // Re-sort each day so urgency updates
    remaining.sort((a, b) => priorityScore(b.subject) - priorityScore(a.subject));
    for (const r of remaining) {
      if (hoursLeft <= 0) break;
      if (r.left <= 0) continue;
      const block = Math.min(r.left, Math.max(1, Math.min(2, hoursLeft)));
      sessions.push({
        id: crypto.randomUUID(),
        taskId: r.task.id,
        subjectId: r.subject.id,
        scheduledDate: date.toISOString(),
        scheduledHours: block,
      });
      r.left -= block;
      hoursLeft -= block;
    }
  }
  return sessions;
}
