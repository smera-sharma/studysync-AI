export type User = {
  id: string;
  name: string;
  email: string;
  createdAt: string;
};

export type Subject = {
  id: string;
  userId: string;
  name: string;
  examDate: string; // ISO
  difficulty: 1 | 2 | 3 | 4 | 5;
  estimatedHours: number;
  color: string;
};

export type Task = {
  id: string;
  subjectId: string;
  title: string;
  estimatedHours: number;
  completed: boolean;
  deadline: string; // ISO
  createdAt: string;
};

export type StudySession = {
  id: string;
  taskId: string;
  subjectId: string;
  scheduledDate: string; // ISO date
  scheduledHours: number;
};

export type StudyPlan = {
  id: string;
  userId: string;
  generatedAt: string;
  dailyHours: number;
  preferredTime: "morning" | "afternoon" | "evening";
  daysOff: number[]; // 0=Sun..6=Sat
  sessions: StudySession[];
};

export type Preferences = {
  dailyHours: number;
  sessionLength: number;
  preferredTime: "morning" | "afternoon" | "evening";
};
