import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { AppShell } from "@/components/app-shell";
import { useData } from "@/lib/data";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger,
} from "@/components/ui/dialog";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription,
  AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Plus, Pencil, Trash2, BookOpen } from "lucide-react";
import { daysUntil, formatShort } from "@/lib/dates";
import { toast } from "sonner";
import type { Subject } from "@/lib/types";

export const Route = createFileRoute("/_app/subjects")({
  head: () => ({ meta: [{ title: "Subjects — StudySync AI" }] }),
  component: SubjectsPage,
});

function SubjectsPage() {
  const { subjects, tasks, addSubject, updateSubject, deleteSubject } = useData();
  const [editing, setEditing] = useState<Subject | null>(null);
  const [open, setOpen] = useState(false);

  return (
    <AppShell
      title="Subjects"
      subtitle={`${subjects.length} active subject${subjects.length === 1 ? "" : "s"}`}
      actions={
        <Button onClick={() => { setEditing(null); setOpen(true); }}>
          <Plus className="mr-2 h-4 w-4" /> Add subject
        </Button>
      }
    >
      {subjects.length === 0 ? (
        <Empty onAdd={() => setOpen(true)} />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {subjects.map((s) => {
            const done = tasks.filter((t) => t.subjectId === s.id && t.completed).length;
            const total = tasks.filter((t) => t.subjectId === s.id).length;
            const pct = total ? Math.round((done / total) * 100) : 0;
            const d = daysUntil(s.examDate);
            return (
              <Card key={s.id} className="group overflow-hidden transition hover:-translate-y-0.5 hover:shadow-lg">
                <div className="h-1.5" style={{ background: s.color }} />
                <CardContent className="p-5">
                  <div className="flex items-start justify-between">
                    <div className="min-w-0">
                      <h3 className="truncate text-base font-semibold">{s.name}</h3>
                      <p className="mt-0.5 text-xs text-muted-foreground">Exam {formatShort(s.examDate)}</p>
                    </div>
                    <Badge variant={d <= 7 ? "destructive" : d <= 14 ? "default" : "secondary"}>{d >= 0 ? `${d}d` : "past"}</Badge>
                  </div>
                  <div className="mt-4 flex items-center justify-between text-xs text-muted-foreground">
                    <span>Difficulty</span>
                    <span>{"★".repeat(s.difficulty)}{"☆".repeat(5 - s.difficulty)}</span>
                  </div>
                  <div className="mt-1 flex items-center justify-between text-xs text-muted-foreground">
                    <span>Progress</span>
                    <span>{pct}% · {done}/{total} tasks</span>
                  </div>
                  <Progress value={pct} className="mt-2 h-1.5" />
                  <div className="mt-4 flex justify-end gap-1 opacity-0 transition group-hover:opacity-100">
                    <Button size="sm" variant="ghost" onClick={() => { setEditing(s); setOpen(true); }}>
                      <Pencil className="mr-1.5 h-3.5 w-3.5" /> Edit
                    </Button>
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button size="sm" variant="ghost" className="text-destructive hover:text-destructive">
                          <Trash2 className="mr-1.5 h-3.5 w-3.5" /> Delete
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Delete this subject?</AlertDialogTitle>
                          <AlertDialogDescription>
                            "{s.name}" and all its tasks will be permanently removed.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancel</AlertDialogCancel>
                          <AlertDialogAction onClick={() => { deleteSubject(s.id); toast.success("Subject deleted"); }}>
                            Delete
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      <SubjectDialog
        open={open}
        onOpenChange={setOpen}
        initial={editing}
        onSave={(payload) => {
          if (editing) { updateSubject(editing.id, payload); toast.success("Subject updated"); }
          else { addSubject(payload); toast.success("Subject added"); }
          setOpen(false);
        }}
      />
    </AppShell>
  );
}

function Empty({ onAdd }: { onAdd: () => void }) {
  return (
    <Card className="grid place-items-center p-12 text-center">
      <div className="grid h-12 w-12 place-items-center rounded-full gradient-surface">
        <BookOpen className="h-6 w-6 text-primary" />
      </div>
      <h3 className="mt-4 text-base font-semibold">No subjects yet</h3>
      <p className="mt-1 max-w-sm text-sm text-muted-foreground">Add your first subject to start building a personalized study plan.</p>
      <Button className="mt-5" onClick={onAdd}><Plus className="mr-2 h-4 w-4" /> Add your first subject</Button>
    </Card>
  );
}

function SubjectDialog({ open, onOpenChange, initial, onSave }: {
  open: boolean; onOpenChange: (b: boolean) => void; initial: Subject | null;
  onSave: (s: { name: string; examDate: string; difficulty: 1 | 2 | 3 | 4 | 5; estimatedHours: number }) => void;
}) {
  const [name, setName] = useState(initial?.name ?? "");
  const [examDate, setExamDate] = useState(initial?.examDate.slice(0, 10) ?? "");
  const [difficulty, setDifficulty] = useState<number>(initial?.difficulty ?? 3);
  const [hours, setHours] = useState<number>(initial?.estimatedHours ?? 20);

  // Reset when reopening with different data
  if (open && initial && initial.name !== name && name === "") setName(initial.name);

  return (
    <Dialog open={open} onOpenChange={(v) => {
      onOpenChange(v);
      if (!v) { setName(""); setExamDate(""); setDifficulty(3); setHours(20); }
      else if (initial) { setName(initial.name); setExamDate(initial.examDate.slice(0, 10)); setDifficulty(initial.difficulty); setHours(initial.estimatedHours); }
    }}>
      <DialogTrigger asChild><span /></DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{initial ? "Edit subject" : "Add a subject"}</DialogTitle>
          <DialogDescription>Set exam date, difficulty, and total preparation hours.</DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <div className="space-y-2">
            <Label>Subject name</Label>
            <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Data Structures" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Exam date</Label>
              <Input type="date" value={examDate} onChange={(e) => setExamDate(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>Estimated hours</Label>
              <Input type="number" min={1} value={hours} onChange={(e) => setHours(Number(e.target.value))} />
            </div>
          </div>
          <div className="space-y-2">
            <Label>Difficulty (1–5)</Label>
            <div className="flex gap-2">
              {[1, 2, 3, 4, 5].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setDifficulty(n)}
                  className={`h-9 flex-1 rounded-md border text-sm transition ${difficulty === n ? "bg-primary text-primary-foreground border-primary" : "hover:bg-accent"}`}
                >{"★".repeat(n)}</button>
              ))}
            </div>
          </div>
        </div>
        <DialogFooter>
          <Button variant="ghost" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button
            onClick={() => {
              if (!name.trim() || !examDate) { toast.error("Name and exam date are required"); return; }
              onSave({
                name: name.trim(),
                examDate: new Date(examDate).toISOString(),
                difficulty: Math.min(5, Math.max(1, difficulty)) as 1 | 2 | 3 | 4 | 5,
                estimatedHours: Math.max(1, hours),
              });
            }}
          >{initial ? "Save changes" : "Add subject"}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
