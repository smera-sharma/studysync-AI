import type { Subject, Task } from "./types";

const daysFromNow = (n: number) => {
  const d = new Date();
  d.setDate(d.getDate() + n);
  d.setHours(9, 0, 0, 0);
  return d.toISOString();
};

export function makeSeed(userId: string): { subjects: Subject[]; tasks: Task[] } {
  const subjects: Subject[] = [
    { id: crypto.randomUUID(), userId, name: "Data Structures & Algorithms", examDate: daysFromNow(10), difficulty: 5, estimatedHours: 40, color: "var(--chart-1)" },
    { id: crypto.randomUUID(), userId, name: "Database Management Systems", examDate: daysFromNow(6), difficulty: 4, estimatedHours: 25, color: "var(--chart-2)" },
    { id: crypto.randomUUID(), userId, name: "Operating Systems", examDate: daysFromNow(14), difficulty: 4, estimatedHours: 28, color: "var(--chart-3)" },
    { id: crypto.randomUUID(), userId, name: "Computer Networks", examDate: daysFromNow(20), difficulty: 3, estimatedHours: 22, color: "var(--chart-4)" },
    { id: crypto.randomUUID(), userId, name: "Machine Learning", examDate: daysFromNow(28), difficulty: 5, estimatedHours: 35, color: "var(--chart-5)" },
  ];
  const topicMap: Record<string, string[]> = {
    "Data Structures & Algorithms": ["Arrays & Strings", "Linked Lists", "Trees & BSTs", "Graphs & BFS/DFS", "Dynamic Programming", "Sorting Algorithms"],
    "Database Management Systems": ["ER Modeling", "Normalization", "SQL Joins", "Transactions & ACID", "Indexing"],
    "Operating Systems": ["Processes & Threads", "Scheduling", "Deadlocks", "Memory Management", "File Systems"],
    "Computer Networks": ["OSI Model", "TCP/IP", "Routing", "DNS & HTTP", "Network Security"],
    "Machine Learning": ["Linear Regression", "Logistic Regression", "Decision Trees", "Neural Networks", "Model Evaluation"],
  };
  const tasks: Task[] = [];
  for (const s of subjects) {
    const topics = topicMap[s.name] ?? [];
    topics.forEach((t, i) => {
      tasks.push({
        id: crypto.randomUUID(),
        subjectId: s.id,
        title: t,
        estimatedHours: 2 + (i % 3),
        completed: i < 2 && Math.random() > 0.5,
        deadline: daysFromNow(Math.max(1, Math.floor((new Date(s.examDate).getTime() - Date.now()) / 86400000) - (topics.length - i))),
        createdAt: new Date().toISOString(),
      });
    });
  }
  return { subjects, tasks };
}
