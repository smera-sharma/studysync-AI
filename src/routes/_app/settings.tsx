import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { AppShell } from "@/components/app-shell";
import { useAuth } from "@/lib/auth";
import { useData } from "@/lib/data";
import { useTheme } from "@/lib/theme";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription,
  AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { toast } from "sonner";
import { Moon, Sun } from "lucide-react";

export const Route = createFileRoute("/_app/settings")({
  head: () => ({ meta: [{ title: "Settings — StudySync AI" }] }),
  component: SettingsPage,
});

function SettingsPage() {
  const { user, prefs, updateProfile, updatePassword, updatePrefs } = useAuth();
  const { resetSeed } = useData();
  const { theme, setTheme } = useTheme();

  const [name, setName] = useState(user?.name ?? "");
  const [email, setEmail] = useState(user?.email ?? "");
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");

  return (
    <AppShell title="Settings" subtitle="Manage your account, preferences, and security">
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader><CardTitle className="text-base">Profile</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2"><Label>Full name</Label><Input value={name} onChange={(e) => setName(e.target.value)} /></div>
            <div className="space-y-2"><Label>Email</Label><Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} /></div>
            <Button onClick={() => {
              if (!name.trim() || !email.trim()) { toast.error("Name and email required"); return; }
              updateProfile({ name: name.trim(), email: email.trim() });
              toast.success("Profile updated");
            }}>Save profile</Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="text-base">Preferences</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2"><Label>Daily study hours</Label>
                <Input type="number" min={1} max={12} value={prefs.dailyHours} onChange={(e) => updatePrefs({ dailyHours: Number(e.target.value) })} />
              </div>
              <div className="space-y-2"><Label>Session length (min)</Label>
                <Input type="number" min={15} max={180} step={5} value={prefs.sessionLength} onChange={(e) => updatePrefs({ sessionLength: Number(e.target.value) })} />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Preferred study time</Label>
              <Select value={prefs.preferredTime} onValueChange={(v) => updatePrefs({ preferredTime: v as typeof prefs.preferredTime })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="morning">Morning</SelectItem>
                  <SelectItem value="afternoon">Afternoon</SelectItem>
                  <SelectItem value="evening">Evening</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Theme</Label>
              <div className="flex gap-2">
                <Button variant={theme === "light" ? "default" : "outline"} onClick={() => setTheme("light")} className="flex-1"><Sun className="mr-2 h-4 w-4" /> Light</Button>
                <Button variant={theme === "dark" ? "default" : "outline"} onClick={() => setTheme("dark")} className="flex-1"><Moon className="mr-2 h-4 w-4" /> Dark</Button>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="text-base">Security</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2"><Label>Current password</Label><Input type="password" value={current} onChange={(e) => setCurrent(e.target.value)} /></div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2"><Label>New password</Label><Input type="password" value={next} onChange={(e) => setNext(e.target.value)} /></div>
              <div className="space-y-2"><Label>Confirm</Label><Input type="password" value={confirm} onChange={(e) => setConfirm(e.target.value)} /></div>
            </div>
            <Button onClick={async () => {
              if (next.length < 6) { toast.error("New password must be at least 6 characters"); return; }
              if (next !== confirm) { toast.error("Passwords don't match"); return; }
              try {
                await updatePassword(current, next);
                setCurrent(""); setNext(""); setConfirm("");
                toast.success("Password updated");
              } catch (e) { toast.error(e instanceof Error ? e.message : "Failed"); }
            }}>Update password</Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="text-base">Danger zone</CardTitle></CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">Reset your subjects and tasks back to the demo seed data. Useful for showcasing the app.</p>
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="outline" className="mt-4">Reset to demo data</Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Reset all data?</AlertDialogTitle>
                  <AlertDialogDescription>Your current subjects, tasks, and plan will be replaced with the seed data.</AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction onClick={() => { resetSeed(); toast.success("Demo data restored"); }}>Reset</AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
