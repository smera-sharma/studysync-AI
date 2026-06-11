import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { AppShell } from "@/components/app-shell";
import { useData } from "@/lib/data";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import {
  Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle,
} from "@/components/ui/dialog";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription,
  AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Plus, Search, Trash2, ListChecks } from "lucide-react";
import { formatShort } from "@/lib/dates";
import { toast } from "sonner";

export const Route = createFileRoute("/_app/tasks")({
  head: () => ({ meta: [{ title: "Tasks — StudySync AI" }] }),
  component: TasksPage,
});

function TasksPage() {
  const { subjects, tasks, addTask, deleteTask, toggleTask } = useData();
  const [query, setQuery] = useState("");
  const [subjectFilter, setSubjectFilter] = useState<string>("all");
  const [open, setOpen] = useState(false);

  const filtered = useMemo(() => tasks.filter((t) => {
    const sub = subjects.find((s) => s.id === t.subjectId);
    if (subjectFilter !== "all" && t.subjectId !== subjectFilter) return false;
    if (query && !t.title.toLowerCase().includes(query.toLowerCase()) && !sub?.name.toLowerCase().includes(query.toLowerCase())) return false;
    return true;
  }), [tasks, subjects, query, subjectFilter]);

  const total = tasks.length;
  const completed = tasks.filter((t) => t.completed).length;
  const pct = total ? Math.round((completed / total) * 100) : 0;

  return (
    <AppShell
      title="Tasks"
      subtitle="Topics broken down across your subjects"
      actions={<Button onClick={() => setOpen(true)} disabled={subjects.length === 0}><Plus className="mr-2 h-4 w-4" /> New task</Button>}
    >
      <Card className="p-5">
        <div className="flex items-center justify-between gap-4">
          <div>
            <div className="text-sm font-medium">Overall progress</div>
            <div className="text-xs text-muted-foreground">{completed} of {total} tasks completed</div>
          </div>
          <div className="text-2xl font-bold gradient-text">{pct}%</div>
        </div>
        <Progress value={pct} className="mt-3 h-2" />
      </Card>

      <div className="mt-6 flex flex-col items-stretch gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input placeholder="Search topics or subjects" value={query} onChange={(e) => setQuery(e.target.value)} className="pl-9" />
        </div>
        <Select value={subjectFilter} onValueChange={setSubjectFilter}>
          <SelectTrigger className="sm:w-64"><SelectValue placeholder="All subjects" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All subjects</SelectItem>
            {subjects.map((s) => <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>

      <Card className="mt-4 overflow-hidden">
        {filtered.length === 0 ? (
          <div className="grid place-items-center p-12 text-center">
            <div className="grid h-12 w-12 place-items-center rounded-full gradient-surface">
              <ListChecks className="h-6 w-6 text-primary" />
            </div>
            <h3 className="mt-4 text-base font-semibold">{tasks.length === 0 ? "No tasks yet" : "No matches"}</h3>
            <p className="mt-1 max-w-sm text-sm text-muted-foreground">
              {tasks.length === 0 ? "Break a subject into topics to start tracking progress." : "Try a different search or filter."}
            </p>
          </div>
        ) : (
          <ul className="divide-y">
            {filtered.map((t) => {
              const sub = subjects.find((s) => s.id === t.subjectId);
              return (
                <li key={t.id} className="flex items-center justify-between gap-3 p-4 hover:bg-muted/30 transition">
                  <div className="flex min-w-0 items-center gap-3">
                    <Checkbox checked={t.completed} onCheckedChange={() => { toggleTask(t.id); toast.success(t.completed ? "Marked incomplete" : "Marked complete"); }} />
                    <span className="h-7 w-1 shrink-0 rounded-full" style={{ background: sub?.color ?? "var(--muted)" }} />
                    <div className="min-w-0">
                      <div className={`truncate text-sm font-medium ${t.completed ? "line-through text-muted-foreground" : ""}`}>{t.title}</div>
                      <div className="truncate text-xs text-muted-foreground">{sub?.name ?? "Unknown subject"} · due {formatShort(t.deadline)}</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant="secondary">{t.estimatedHours}h</Badge>
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-destructive"><Trash2 className="h-4 w-4" /></Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Delete task?</AlertDialogTitle>
                          <AlertDialogDescription>This will permanently remove "{t.title}".</AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancel</AlertDialogCancel>
                          <AlertDialogAction onClick={() => { deleteTask(t.id); toast.success("Task deleted"); }}>Delete</AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </Card>

      <TaskDialog open={open} onOpenChange={setOpen} subjects={subjects} onCreate={(payload) => { addTask(payload); toast.success("Task added"); setOpen(false); }} />
    </AppShell>
  );
}

function TaskDialog({ open, onOpenChange, subjects, onCreate }: {
  open: boolean; onOpenChange: (b: boolean) => void;
  subjects: { id: string; name: string }[];
  onCreate: (t: { subjectId: string; title: string; estimatedHours: number; deadline: string }) => void;
}) {
  const [title, setTitle] = useState("");
  const [subjectId, setSubjectId] = useState<string>(subjects[0]?.id ?? "");
  const [hours, setHours] = useState(2);
  const [deadline, setDeadline] = useState("");

  return (
    <Dialog open={open} onOpenChange={(v) => { onOpenChange(v); if (!v) { setTitle(""); setHours(2); setDeadline(""); } }}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>New task</DialogTitle>
          <DialogDescription>Add a topic under one of your subjects.</DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <div className="space-y-2"><Label>Topic name</Label><Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Dynamic Programming" /></div>
          <div className="space-y-2">
            <Label>Subject</Label>
            <Select value={subjectId} onValueChange={setSubjectId}>
              <SelectTrigger><SelectValue placeholder="Pick a subject" /></SelectTrigger>
              <SelectContent>{subjects.map((s) => <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2"><Label>Estimated hours</Label><Input type="number" min={1} value={hours} onChange={(e) => setHours(Number(e.target.value))} /></div>
            <div className="space-y-2"><Label>Deadline</Label><Input type="date" value={deadline} onChange={(e) => setDeadline(e.target.value)} /></div>
          </div>
        </div>
        <DialogFooter>
          <Button variant="ghost" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button onClick={() => {
            if (!title.trim() || !subjectId || !deadline) { toast.error("Fill in all fields"); return; }
            onCreate({ title: title.trim(), subjectId, estimatedHours: Math.max(1, hours), deadline: new Date(deadline).toISOString() });
          }}>Add task</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
