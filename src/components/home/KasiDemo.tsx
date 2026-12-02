"use client";

import ThinkingOrb from "@/components/fx/ThinkingOrb";
import KasiMark from "@/components/KasiMark";
import { useChatbot } from "@/contexts/ChatContext";
import { cn } from "@/lib/utils";
import { ArrowUp, MapPin } from "lucide-react";
import { useEffect, useRef, useState } from "react";

type Exchange = {
  question: string;
  answer: string;
  links: { label: string; href: string }[];
};

const EXCHANGES: Exchange[] = [
  {
    question: "Where has Akash put up PhenoCams?",
    answer:
      "Two stations so far: a PhenoMet station at KVK Dhanauri near Haridwar in November 2023, and one in the pine and oak forest at Sitlakhet, Almora, in February 2026.",
    links: [
      {
        label: "KVK Dhanauri, 2023",
        href: "/activities/phenocam-installation-kvk-2023",
      },
      { label: "Almora, 2026", href: "/activities/almora-phenomet-2026" },
    ],
  },
  {
    question: "Which drones does he fly?",
    answer:
      "The IdeaForge Q6, the Trinity F90+ fixed wing, a DJI Matrice 100 and an agri-spray drone, with Pix4D to turn the images into maps.",
    links: [
      { label: "IdeaForge Q6", href: "/skills#ideaforge-q6" },
      { label: "Trinity F90+", href: "/skills#trinity-f90" },
      { label: "DJI Matrice 100", href: "/skills#dji-matrice-100" },
    ],
  },
  {
    question: "What is his latest paper?",
    answer:
      "A 2026 paper in Ecological Informatics that checks PlanetScope and Sentinel-2 wheat phenology against an infrared PhenoCam and field observations.",
    links: [
      {
        label: "Wheat phenology, 2026",
        href: "/publications/wheat-phenology-phenocam-2026",
      },
    ],
  },
];

type Beat = "rest" | "typing" | "sent" | "thinking" | "answering" | "done";

const TYPE_MS = 16;
const SENT_AT = 150;
const THINK_MS = 450;
const WRITE_MS = 1300;
const HOLD_MS = 1100;

/**
 * A faux Kasi window that plays a few quick exchanges in a row: the cursor
 * types a question, the orb thinks, the answer streams in and its links
 * light up, then the next question starts. It loops while it is on screen
 * and waits while it is off screen. The longest exchange sets the window's
 * height, so nothing below it moves. Clicking the window opens the real
 * Kasi. Every string is taken from this site.
 */
export default function KasiDemo() {
  const { setIsOpen } = useChatbot();
  const rootRef = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const [beat, setBeat] = useState<Beat>("done");
  const [typed, setTyped] = useState(EXCHANGES[0].question.length);
  const [shown, setShown] = useState(EXCHANGES[0].answer.length);
  const [running, setRunning] = useState(false);
  const clock = useRef({ t: 0, last: 0, raf: 0, index: 0 });
  const { question, answer, links } = EXCHANGES[index];

  // One timeline per exchange in ms; the beat and the counts are pure
  // functions of t. At the end it moves to the next exchange.
  useEffect(() => {
    if (!running) return;
    const c = clock.current;
    const step = (now: number) => {
      c.t += c.last ? Math.min(now - c.last, 64) : 0;
      c.last = now;
      const t = c.t;
      const ex = EXCHANGES[c.index];
      const typeEnd = 150 + ex.question.length * TYPE_MS;
      const sentEnd = typeEnd + SENT_AT;
      const thinkEnd = sentEnd + THINK_MS;
      const writeEnd = thinkEnd + WRITE_MS;
      if (t < 150) {
        setBeat("rest");
        setTyped(0);
        setShown(0);
      } else if (t < typeEnd) {
        setBeat("typing");
        setTyped(Math.floor((t - 150) / TYPE_MS));
      } else if (t < sentEnd) {
        setBeat("sent");
        setTyped(ex.question.length);
      } else if (t < thinkEnd) {
        setBeat("thinking");
      } else if (t < writeEnd) {
        setBeat("answering");
        setShown(
          Math.floor(((t - thinkEnd) / WRITE_MS) * ex.answer.length),
        );
      } else if (t < writeEnd + HOLD_MS) {
        setBeat("done");
        setShown(ex.answer.length);
      } else {
        c.index = (c.index + 1) % EXCHANGES.length;
        c.t = 0;
        setIndex(c.index);
        setBeat("rest");
        setTyped(0);
        setShown(0);
      }
      c.raf = requestAnimationFrame(step);
    };
    c.last = 0;
    c.raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(c.raf);
  }, [running]);

  // Plays while at least a quarter of it is on screen. Reduced motion keeps
  // the first exchange, finished, and never plays.
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const io = new IntersectionObserver(
      ([entry]) => setRunning(entry.isIntersecting && entry.intersectionRatio >= 0.25),
      { threshold: [0, 0.25, 0.5] },
    );
    io.observe(root);
    return () => io.disconnect();
  }, []);

  const answerVisible = beat === "answering" || beat === "done";
  const questionSent = beat !== "rest" && beat !== "typing";

  const answerBlock = (
    text: string,
    showLinks: boolean,
    caret: boolean,
    items = links,
  ) => (
    <div className="flex max-w-[92%] flex-col gap-3">
      <p className="text-[15px] leading-relaxed">
        {text}
        {caret && (
          <span className="ml-0.5 inline-block h-[1em] w-[0.45em] translate-y-[0.15em] rounded-[1px] bg-[hsl(var(--accent-ink))]" />
        )}
      </p>
      <div
        className={cn(
          "flex flex-wrap gap-2 transition-opacity duration-300",
          showLinks ? "opacity-100" : "opacity-0",
        )}
      >
        {items.map((link) => (
          <span key={link.href} className="chip chip-accent">
            <MapPin className="size-3" aria-hidden />
            {link.label}
          </span>
        ))}
      </div>
    </div>
  );
  const questionBubble = (
    <p className="bg-foreground text-background ml-auto max-w-[80%] rounded-[16px] rounded-br-[6px] px-4 py-2.5 text-sm">
      {question}
    </p>
  );

  return (
    <div
      ref={rootRef}
      className="grid gap-6 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] lg:items-end lg:gap-12"
    >
      {/* Pointer shortcut only; the "Ask Kasi yourself" button is the
          keyboard and screen-reader path. */}
      <div
        onClick={() => setIsOpen(true)}
        aria-hidden
        className="kasi-stage group relative block w-full cursor-pointer overflow-hidden rounded-[28px] bg-[hsl(var(--accent-ink)/0.08)] px-4 pt-8 text-left sm:px-10 sm:pt-12"
      >
        {/* The window fills the stage and runs off its bottom edge. */}
        <div className="bg-card relative -mb-px overflow-hidden rounded-t-[20px] shadow-[0_0_0_0.5px_hsl(var(--foreground)/0.12),var(--e-3)] transition-transform duration-300 ease-[var(--ease)] group-hover:-translate-y-1">
          <div className="flex items-center gap-3 px-5 py-3.5 shadow-[inset_0_-0.5px_0_hsl(var(--foreground)/0.12)]">
            <KasiMark size="sm" />
            <div className="flex flex-col leading-tight">
              <span className="text-sm font-semibold">Kasi</span>
              <span className="text-muted-foreground text-xs">
                Akash&apos;s site guide
              </span>
            </div>
          </div>
          {/* Both layers share one cell; the invisible payoff sets the height. */}
          <div className="grid px-5 py-5" aria-hidden>
            {EXCHANGES.map((ex) => (
              <div
                key={ex.question}
                className="invisible col-start-1 row-start-1 flex flex-col gap-4"
              >
                <p className="ml-auto max-w-[80%] px-4 py-2.5 text-sm">
                  {ex.question}
                </p>
                {answerBlock(ex.answer, true, false, ex.links)}
              </div>
            ))}
            <div className="col-start-1 row-start-1 flex flex-col gap-4">
              {questionSent && questionBubble}
              {beat === "thinking" && (
                <p className="text-muted-foreground flex items-center gap-2.5 text-sm">
                  <ThinkingOrb
                    variant="sphere"
                    size={20}
                    className="text-foreground"
                  />
                  Looking through the site
                </p>
              )}
              {answerVisible &&
                answerBlock(
                  answer.slice(0, shown),
                  beat === "done",
                  beat === "answering",
                )}
            </div>
          </div>
          <div className="flex items-center gap-2 px-4 pb-4" aria-hidden>
            <div className="bg-muted text-foreground/80 flex h-11 min-w-0 flex-1 items-center rounded-[12px] px-3.5 text-sm">
              {beat === "typing" ? (
                <span className="truncate">
                  {question.slice(0, typed)}
                  <span className="bg-foreground/70 ml-px inline-block h-4 w-px translate-y-0.5" />
                </span>
              ) : (
                <span className="text-muted-foreground truncate">
                  Ask about Akash
                </span>
              )}
            </div>
            <span
              className={cn(
                "grid size-11 shrink-0 place-items-center rounded-[12px] transition-[background-color,transform] duration-150",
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

      <div className="flex flex-col items-start gap-5 lg:pb-2">
        <p className="text-muted-foreground max-w-[34ch] text-base leading-relaxed text-pretty">
          Ask about his papers, fieldwork or tools. Kasi answers from this site,
          in the language you write in.
        </p>
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => setIsOpen(true)}
            data-kasi-toggle
            className="press bg-primary text-primary-foreground inline-flex h-12 items-center gap-2 rounded-[12px] px-[22px] text-base font-medium shadow-[inset_0_1px_0_rgb(255_255_255/0.18),0_1px_2px_rgb(10_14_22/0.14)]"
          >
            Ask Kasi yourself
          </button>
        </div>
        <p className="sr-only" aria-live="polite">
          {beat === "done" ? `Demo answer: ${answer}` : ""}
        </p>
      </div>
      <ul className="sr-only">
        {EXCHANGES.flatMap((ex) => ex.links).map((link) => (
          <li key={link.href}>
            <a href={link.href}>{link.label}</a>
          </li>
        ))}
      </ul>
    </div>
  );
}
