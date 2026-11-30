"use client";

import ThinkingOrb from "@/components/fx/ThinkingOrb";
import KasiMark from "@/components/KasiMark";
import { useChatbot } from "@/contexts/ChatContext";
import { cn } from "@/lib/utils";
import { ArrowUp, MapPin, Pause, Play, RotateCcw } from "lucide-react";
import { useEffect, useRef, useState } from "react";

const QUESTION = "Where has Akash put up PhenoCams?";
const ANSWER =
  "Two stations so far: a PhenoMet station at KVK Dhanauri near Haridwar in November 2023, on a rice and wheat farm, and one in the pine and oak forest at Sitlakhet, Almora, in February 2026. In 2025 he also visited Kashmir to pick sites for more.";
const LINKS = [
  {
    label: "KVK Dhanauri, 2023",
    href: "/activities/phenocam-installation-kvk-2023",
  },
  { label: "Almora, 2026", href: "/activities/almora-phenomet-2026" },
  {
    label: "Kashmir site visit",
    href: "/activities/kashmir-phenocam-sites-2025",
  },
];

type Beat = "rest" | "typing" | "sent" | "thinking" | "answering" | "done";

/**
 * A faux Kasi window that plays one exchange: the cursor types a question,
 * the orb thinks, the answer streams in and its links light up. The payoff
 * frame is the resting state, so anyone who never presses play still sees
 * the whole answer. It plays once when it comes into view; the button
 * pauses, resumes or replays it. Every string is taken from the activities
 * on this site.
 */
export default function KasiDemo() {
  const { setIsOpen } = useChatbot();
  const rootRef = useRef<HTMLDivElement>(null);
  const [beat, setBeat] = useState<Beat>("done");
  const [typed, setTyped] = useState(QUESTION.length);
  const [shown, setShown] = useState(ANSWER.length);
  const [running, setRunning] = useState(false);
  const clock = useRef({ t: 0, last: 0, raf: 0, started: false });

  // One timeline in ms; the beat and the typed counts are pure functions of t.
  useEffect(() => {
    if (!running) return;
    const c = clock.current;
    const step = (now: number) => {
      c.t += c.last ? now - c.last : 0;
      c.last = now;
      const t = c.t;
      if (t < 300) {
        setBeat("rest");
        setTyped(0);
        setShown(0);
      } else if (t < 1500) {
        setBeat("typing");
        setTyped(Math.min(QUESTION.length, Math.floor((t - 300) / 32)));
      } else if (t < 1750) {
        setBeat("sent");
        setTyped(QUESTION.length);
      } else if (t < 2900) {
        setBeat("thinking");
      } else if (t < 6400) {
        setBeat("answering");
        setShown(
          Math.min(
            ANSWER.length,
            Math.floor(((t - 2900) / 3500) * ANSWER.length),
          ),
        );
      } else {
        setBeat("done");
        setShown(ANSWER.length);
        setRunning(false);
        return;
      }
      c.raf = requestAnimationFrame(step);
    };
    c.last = 0;
    c.raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(c.raf);
  }, [running]);

  // Plays once the first time it is mostly on screen.
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        const c = clock.current;
        if (entry.intersectionRatio > 0.35 && !c.started) {
          c.started = true;
          c.t = 0;
          setRunning(true);
        } else if (!entry.isIntersecting) {
          setRunning(false);
        }
      },
      { threshold: [0, 0.35] },
    );
    io.observe(root);
    return () => io.disconnect();
  }, []);

  const control = () => {
    const c = clock.current;
    c.started = true;
    if (running) setRunning(false);
    else {
      if (beat === "done") c.t = 0;
      setRunning(true);
    }
  };

  const ControlIcon = running ? Pause : beat === "done" ? RotateCcw : Play;
  const controlLabel = running
    ? "Pause the demo"
    : beat === "done"
      ? "Replay the demo"
      : "Resume the demo";
  const answerVisible = beat === "answering" || beat === "done";
  const questionSent = beat !== "rest" && beat !== "typing";

  return (
    <div ref={rootRef} className="relative">
      <div className="kasi-stage relative overflow-hidden rounded-[28px] bg-[hsl(var(--accent-ink)/0.08)] px-4 pt-8 sm:px-10 sm:pt-12 lg:pl-14">
        {/* The window fills most of the stage and runs off its right and bottom edges. */}
        <div className="bg-card relative -mr-6 -mb-px ml-0 overflow-hidden rounded-t-[20px] shadow-[0_0_0_0.5px_hsl(var(--foreground)/0.12),var(--e-3)] sm:-mr-16 lg:-mr-28">
          <div className="flex items-center gap-3 px-5 py-3.5 shadow-[inset_0_-0.5px_0_hsl(var(--foreground)/0.12)]">
            <KasiMark size="sm" />
            <div className="flex flex-col leading-tight">
              <span className="text-sm font-semibold">Kasi</span>
              <span className="text-muted-foreground text-xs">
                Akash&apos;s site guide
              </span>
            </div>
          </div>
          <div
            className="flex min-h-[340px] flex-col gap-4 px-5 py-5 sm:min-h-[300px] sm:pr-24 lg:pr-40"
            aria-hidden
          >
            {questionSent && (
              <p className="bg-foreground text-background ml-auto max-w-[80%] rounded-[16px] rounded-br-[6px] px-4 py-2.5 text-sm">
                {QUESTION}
              </p>
            )}
            {beat === "thinking" && (
              <p className="text-muted-foreground flex items-center gap-2.5 text-sm">
                <ThinkingOrb
                  variant="sphere"
                  size={20}
                  className="text-foreground"
                />
                Looking through the activities
              </p>
            )}
            {answerVisible && (
              <div className="flex max-w-[92%] flex-col gap-3">
                <p className="text-[15px] leading-relaxed">
                  {ANSWER.slice(0, shown)}
                  {beat === "answering" && (
                    <span className="ml-0.5 inline-block h-[1em] w-[0.45em] translate-y-[0.15em] rounded-[1px] bg-[hsl(var(--accent-ink))]" />
                  )}
                </p>
                <div
                  className={cn(
                    "flex flex-wrap gap-2 transition-opacity duration-300",
                    beat === "done" ? "opacity-100" : "opacity-0",
                  )}
                >
                  {LINKS.map((link) => (
                    <span key={link.href} className="chip chip-accent">
                      <MapPin className="size-3" aria-hidden />
                      {link.label}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
          <div className="flex items-center gap-2 px-4 pb-4" aria-hidden>
            <div className="bg-muted text-foreground/80 flex h-11 flex-1 items-center rounded-[12px] px-3.5 text-sm">
              {beat === "typing" ? (
                <span>
                  {QUESTION.slice(0, typed)}
                  <span className="bg-foreground/70 ml-px inline-block h-4 w-px translate-y-0.5" />
                </span>
              ) : (
                <span className="text-muted-foreground">
                  Ask about papers, fieldwork, tools
                </span>
              )}
            </div>
            <span
              className={cn(
                "grid size-11 place-items-center rounded-[12px] transition-[background-color,transform] duration-150",
                beat === "sent"
                  ? "bg-primary text-primary-foreground scale-95"
                  : "bg-foreground/[0.07] text-foreground/60",
              )}
            >
              <ArrowUp className="size-4" />
            </span>
          </div>
        </div>
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          data-kasi-toggle
          className="press bg-primary text-primary-foreground inline-flex h-12 items-center gap-2 rounded-[12px] px-[22px] text-base font-medium shadow-[inset_0_1px_0_rgb(255_255_255/0.18),0_1px_2px_rgb(10_14_22/0.14)]"
        >
          Ask Kasi yourself
        </button>
        <button
          type="button"
          onClick={control}
          className="press text-muted-foreground hover:text-foreground inline-flex h-10 items-center gap-2 rounded-[10px] px-3 text-sm"
        >
          <ControlIcon className="size-3.5" aria-hidden />
          {controlLabel}
        </button>
        <p className="sr-only" aria-live="polite">
          {beat === "done" ? `Demo answer: ${ANSWER}` : ""}
        </p>
      </div>
      <ul className="sr-only">
        {LINKS.map((link) => (
          <li key={link.href}>
            <a href={link.href}>{link.label}</a>
          </li>
        ))}
      </ul>
    </div>
  );
}
