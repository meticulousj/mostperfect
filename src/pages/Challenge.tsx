import { useSearchParams, Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CalendarCheck,
  Check,
  CheckCircle2,
  Clock3,
  RotateCcw,
  ShieldCheck,
  Target,
} from "lucide-react";
import SEO from "@/components/SEO";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Textarea } from "@/components/ui/textarea";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { challengeDays, challengePhases } from "@/data/challengeContent";
import { useChallenge } from "@/hooks/useChallenge";
import { isChallengeDay } from "@/lib/challengeProgress";
import { cn } from "@/lib/utils";

const Challenge = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const {
    progress,
    completedCount,
    percentage,
    nextDay,
    isCompleted,
    toggleDay,
    setReflection,
    resetChallenge,
  } = useChallenge();

  const requestedDay = Number(searchParams.get("day"));
  const selectedDay = isChallengeDay(requestedDay) ? requestedDay : nextDay ?? 30;
  const selected = challengeDays[selectedDay - 1];
  const selectedPhase = challengePhases[selected.phase - 1];
  const selectedCompleted = isCompleted(selected.day);
  const hasSavedWork = completedCount > 0 || Object.keys(progress.reflections).length > 0;

  const selectDay = (day: number, scroll = false) => {
    setSearchParams((current) => {
      const updated = new URLSearchParams(current);
      updated.set("day", String(day));
      return updated;
    });
    if (scroll) {
      document.getElementById("daily-practice")?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const handleToggle = () => {
    if (!searchParams.get("day")) selectDay(selected.day);
    toggleDay(selected.day);
  };

  return (
    <div className="min-h-screen bg-background">
      <SEO
        title="30-Day Above Human Challenge — Most Perfect"
        description="Turn the Most Perfect framework into daily practice with 30 guided actions, reflection prompts, and verification steps."
        path="/challenge"
      />

      <section className="border-b">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 py-16 sm:px-6 sm:py-20 lg:grid-cols-[1.2fr_0.8fr] lg:items-center">
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
            <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-primary">
              <CalendarCheck className="h-4 w-4" />
              30-Day Above Human Challenge
            </p>
            <h1 className="mt-4 font-serif text-4xl font-bold leading-tight text-foreground sm:text-5xl">
              Turn your standard into daily proof.
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
              One focused action each day. Move from seeing your defaults to choosing,
              practicing, and verifying a standard you can live.
            </p>
            <div className="mt-7 flex flex-wrap gap-x-5 gap-y-2 text-sm text-muted-foreground">
              <span>30 guided days</span>
              <span>10–20 minutes a day</span>
              <span>Self-paced</span>
            </div>
            <Button size="lg" className="mt-8 gap-2" onClick={() => selectDay(nextDay ?? 30, true)}>
              {completedCount === 0 ? "Start Day 1" : nextDay ? `Continue with Day ${nextDay}` : "Review your declaration"}
              <ArrowRight className="h-4 w-4" />
            </Button>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1, duration: 0.5 }}
            className="rounded-xl border bg-card p-6 shadow-sm sm:p-8"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Your challenge</p>
                <p className="mt-2 font-serif text-4xl font-bold text-foreground">
                  {completedCount}<span className="text-xl text-muted-foreground">/30</span>
                </p>
              </div>
              <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
                {percentage}% complete
              </span>
            </div>
            <Progress value={percentage} className="mt-5 h-2.5" />
            <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
              {completedCount === 30
                ? "Challenge complete. Your declaration is ready to revisit."
                : nextDay
                  ? `Up next: Day ${nextDay} — ${challengeDays[nextDay - 1].title}`
                  : "Choose any day to begin."}
            </p>
            <div className="mt-5 flex items-center gap-2 border-t pt-4 text-xs text-muted-foreground">
              <ShieldCheck className="h-4 w-4 shrink-0" />
              Reflections and progress save automatically on this device.
            </div>
            {hasSavedWork && (
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button variant="ghost" size="sm" className="mt-3 gap-2 px-0 text-muted-foreground">
                    <RotateCcw className="h-3.5 w-3.5" />
                    Reset challenge
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Reset your 30-day challenge?</AlertDialogTitle>
                    <AlertDialogDescription>
                      This removes all completed days and challenge reflections from this device. Your reading progress will not change.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Keep my progress</AlertDialogCancel>
                    <AlertDialogAction onClick={resetChallenge}>Reset challenge</AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            )}
          </motion.div>
        </div>
      </section>

      <section id="daily-practice" className="scroll-mt-24 border-b bg-accent/20">
        <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 sm:py-16">
          <div className="rounded-xl border bg-card p-6 shadow-sm sm:p-8 lg:p-10">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs font-semibold uppercase tracking-widest text-primary">
                {selectedPhase.title} · Day {selected.day}
              </p>
              <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <Clock3 className="h-3.5 w-3.5" />
                {selected.minutes} minutes
              </span>
            </div>
            <h2 className="mt-3 font-serif text-3xl font-bold text-foreground sm:text-4xl">
              {selected.title}
            </h2>
            <p className="mt-3 text-base leading-relaxed text-muted-foreground">{selected.intention}</p>

            <div className="mt-8 grid gap-4 md:grid-cols-3">
              <div className="rounded-lg border bg-background p-5">
                <Target className="h-5 w-5 text-primary" />
                <h3 className="mt-3 font-serif text-lg font-semibold">Do</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{selected.action}</p>
              </div>
              <div className="rounded-lg border bg-background p-5">
                <BookOpen className="h-5 w-5 text-primary" />
                <h3 className="mt-3 font-serif text-lg font-semibold">Reflect</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{selected.reflection}</p>
              </div>
              <div className="rounded-lg border bg-background p-5">
                <ShieldCheck className="h-5 w-5 text-primary" />
                <h3 className="mt-3 font-serif text-lg font-semibold">Verify</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{selected.proof}</p>
              </div>
            </div>

            <div className="mt-8">
              <label htmlFor="challenge-reflection" className="text-sm font-medium text-foreground">
                Your reflection
              </label>
              <Textarea
                id="challenge-reflection"
                value={progress.reflections[String(selected.day)] ?? ""}
                onChange={(event) => setReflection(selected.day, event.target.value)}
                placeholder="Write what you noticed, did, or learned…"
                className="mt-2 min-h-32 resize-y"
              />
              <p className="mt-2 text-xs text-muted-foreground">Saved automatically on this device.</p>
            </div>

            <div className="mt-7 flex flex-col gap-4 border-t pt-6 sm:flex-row sm:items-center sm:justify-between">
              <Button
                size="lg"
                variant={selectedCompleted ? "secondary" : "default"}
                className="gap-2"
                onClick={handleToggle}
              >
                <CheckCircle2 className="h-4 w-4" />
                {selectedCompleted ? `Day ${selected.day} completed` : `Mark Day ${selected.day} complete`}
              </Button>
              <Button asChild variant="ghost" className="gap-2 text-muted-foreground">
                <Link to={`/read/${selected.chapterId}`}>
                  <BookOpen className="h-4 w-4" />
                  Read the related chapter
                </Link>
              </Button>
            </div>

            <div className="mt-6 flex items-center justify-between gap-3">
              <Button
                variant="outline"
                size="sm"
                className="gap-2"
                disabled={selected.day === 1}
                onClick={() => selectDay(selected.day - 1)}
              >
                <ArrowLeft className="h-4 w-4" />
                Previous
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="gap-2"
                disabled={selected.day === 30}
                onClick={() => selectDay(selected.day + 1)}
              >
                Next day
                <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-widest text-primary">Your 30-day map</p>
          <h2 className="mt-2 font-serif text-3xl font-bold text-foreground">Practice in four phases</h2>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
            Follow the sequence or choose the day you need. Completed days stay marked as you move through the map.
          </p>
        </div>

        <div className="mt-10 space-y-10">
          {challengePhases.map((phase) => {
            const days = challengeDays.filter((day) => day.phase === phase.id);
            const phaseCompleted = days.filter((day) => isCompleted(day.day)).length;
            return (
              <div key={phase.id}>
                <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-widest text-primary">{phase.range}</p>
                    <h3 className="mt-1 font-serif text-2xl font-semibold text-foreground">
                      Phase {phase.id}: {phase.title}
                    </h3>
                    <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">{phase.description}</p>
                  </div>
                  <span className="shrink-0 text-sm font-medium text-muted-foreground">
                    {phaseCompleted}/{days.length} complete
                  </span>
                </div>
                <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {days.map((day) => {
                    const completed = isCompleted(day.day);
                    const active = selected.day === day.day;
                    return (
                      <button
                        key={day.day}
                        type="button"
                        aria-pressed={active}
                        aria-label={`Day ${day.day}: ${day.title}${completed ? " (completed)" : ""}`}
                        onClick={() => selectDay(day.day, true)}
                        className={cn(
                          "flex min-h-24 items-start gap-3 rounded-lg border bg-card p-4 text-left transition-colors hover:border-primary/40",
                          active && "border-primary bg-primary/5",
                          completed && !active && "bg-accent/30"
                        )}
                      >
                        <span
                          className={cn(
                            "flex h-8 w-8 shrink-0 items-center justify-center rounded-full border text-xs font-semibold",
                            completed && "border-primary bg-primary text-primary-foreground"
                          )}
                        >
                          {completed ? <Check className="h-4 w-4" aria-hidden="true" /> : day.day}
                        </span>
                        <span>
                          <span className="block text-sm font-medium leading-snug text-foreground">{day.title}</span>
                          <span className="mt-1 block text-xs text-muted-foreground">{day.minutes} minutes</span>
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};

export default Challenge;
