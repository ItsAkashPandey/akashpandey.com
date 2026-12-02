"use client";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/AlertDialog";
import { cn } from "@/lib/utils";
import {
  Download,
  ExternalLink,
  Info,
  LogOut,
  RefreshCw,
  Search,
  Trash2,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

type ChatLogRow = {
  id?: number;
  timestamp: string;
  visitorId: string;
  visitorName: string | null;
  conversationId: string;
  role: "user" | "assistant";
  message: string;
  notes?: string | null;
};

type ApiResponse = {
  rows: ChatLogRow[];
  storage?: "postgres" | "webhook" | "file" | "none";
  filePath?: string;
  count?: number;
  message?: string;
  viewUrl?: string;
};

type Notes = {
  model?: string;
  latencyMs?: number;
  intent?: string;
  [key: string]: unknown;
};

/* ------------------------------------------------------------------ topics */

const TOPICS = [
  {
    id: "publications",
    label: "Publications",
    dot: "bg-sky-500",
    test: /paper|publication|journal|doi|research|phenolog|cite|citation|preprint|published/i,
  },
  {
    id: "activities",
    label: "Activities",
    dot: "bg-emerald-500",
    test: /activit|event|workshop|conference|visit|installation|talk|award|challenge|expo/i,
  },
  {
    id: "skills",
    label: "Skills and tools",
    dot: "bg-violet-500",
    test: /drone|tool|skill|software|\bgis\b|qgis|python|sensor|gps|gnss|camera|phenocam|satellite|sentinel|lidar|survey/i,
  },
  {
    id: "career",
    label: "Work and study",
    dot: "bg-amber-500",
    test: /work|job|experience|education|phd|iit|bhoomicam|degree|study|studied|career|position|role/i,
  },
  {
    id: "contact",
    label: "Contact",
    dot: "bg-rose-500",
    test: /contact|e-?mail|reach|hire|phone|number|meet|collaborat/i,
  },
  {
    id: "chat",
    label: "Small talk",
    dot: "bg-slate-400",
    test: /^(hi|hii|hello|hey|namaste|thanks|thank you|who are you|how are you|good (morning|evening))\b/i,
  },
] as const;

type TopicId = (typeof TOPICS)[number]["id"] | "other";

const OTHER = { id: "other", label: "Other", dot: "bg-zinc-300" } as const;

function topicOf(text: string) {
  const found = TOPICS.find((topic) => topic.test.test(text));
  return found ?? OTHER;
}

/* ------------------------------------------------------------------ helpers */

function parseNotes(notes: string | null | undefined): Notes | null {
  if (!notes) return null;
  try {
    const parsed = JSON.parse(notes);
    return parsed && typeof parsed === "object" ? (parsed as Notes) : null;
  } catch {
    return null;
  }
}

function compareRow(a: ChatLogRow, b: ChatLogRow) {
  const t = a.timestamp.localeCompare(b.timestamp);
  return t !== 0 ? t : (a.id ?? 0) - (b.id ?? 0);
}

const timeFormat = new Intl.DateTimeFormat(undefined, {
  hour: "2-digit",
  minute: "2-digit",
});

function dayKey(iso: string) {
  const date = new Date(iso);
  return Number.isNaN(date.getTime())
    ? "Unknown date"
    : date.toDateString();
}

function dayLabel(key: string) {
  if (key === "Unknown date") return key;
  const date = new Date(key);
  const today = new Date();
  const yesterday = new Date();
  yesterday.setDate(today.getDate() - 1);
  if (date.toDateString() === today.toDateString()) return "Today";
  if (date.toDateString() === yesterday.toDateString()) return "Yesterday";
  return new Intl.DateTimeFormat(undefined, {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: date.getFullYear() === today.getFullYear() ? undefined : "numeric",
  }).format(date);
}

function formatTime(iso: string) {
  const date = new Date(iso);
  return Number.isNaN(date.getTime()) ? "" : timeFormat.format(date);
}

function initials(name: string | null, id: string) {
  const source = (name || id).trim();
  const parts = source.split(/\s+/).filter(Boolean);
  if (parts.length > 1) return (parts[0][0] + parts[1][0]).toUpperCase();
  return source.slice(0, 2).toUpperCase();
}

const HUES = [210, 160, 28, 280, 340, 190, 100, 250];
function hueOf(id: string) {
  let hash = 0;
  for (const char of id) hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  return HUES[hash % HUES.length];
}

function Avatar({
  name,
  id,
  size = 36,
}: {
  name: string | null;
  id: string;
  size?: number;
}) {
  const hue = hueOf(id);
  return (
    <span
      aria-hidden
      className="grid shrink-0 place-items-center rounded-full text-[12px] font-semibold"
      style={{
        width: size,
        height: size,
        background: `hsl(${hue} 70% 92%)`,
        color: `hsl(${hue} 55% 30%)`,
      }}
    >
      {initials(name, id)}
    </span>
  );
}

function toCsv(rows: ChatLogRow[]) {
  const headers = [
    "timestamp",
    "visitorId",
    "visitorName",
    "conversationId",
    "role",
    "message",
    "notes",
  ] as const;
  // A cell that starts with = + - or @ runs as a formula in spreadsheets.
  const escape = (value: unknown) => {
    const text = String(value ?? "");
    const safe = /^[=+\-@\t\r]/.test(text) ? `'${text}` : text;
    return `"${safe.replace(/"/g, '""')}"`;
  };
  return [
    headers.join(","),
    ...rows.map((row) => headers.map((key) => escape(row[key])).join(",")),
  ].join("\n");
}

type Conversation = {
  id: string;
  visitorId: string;
  visitorName: string | null;
  rows: ChatLogRow[];
  first: ChatLogRow;
  last: ChatLogRow;
  topic: (typeof TOPICS)[number] | typeof OTHER;
  fallback: boolean;
};

type Visitor = {
  id: string;
  name: string | null;
  conversations: Conversation[];
  last: string;
  messages: number;
};

/* ---------------------------------------------------------------- component */

export default function ChatLogsClient({
  adminUsername,
}: {
  adminUsername: string | null;
}) {
  const router = useRouter();
  const [limit, setLimit] = useState(400);
  const [search, setSearch] = useState("");
  const [topic, setTopic] = useState<TopicId | "all">("all");
  const [view, setView] = useState<"conversations" | "visitors">(
    "conversations",
  );
  const [selected, setSelected] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<ApiResponse | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const [resetOpen, setResetOpen] = useState(false);
  const [resetText, setResetText] = useState("");
  const [isResetting, setIsResetting] = useState(false);
  const threadRef = useRef<HTMLDivElement>(null);

  const fetchLogs = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await fetch(
        `/api/chat-logs?limit=${limit}&_=${Date.now()}`,
        { cache: "no-store", headers: { "Cache-Control": "no-cache" } },
      );
      if (response.status === 401) {
        router.replace(`/admin/login?next=${encodeURIComponent("/admin")}`);
        return;
      }
      if (!response.ok) {
        const text = await response.text().catch(() => "");
        throw new Error(text || `Request failed (${response.status})`);
      }
      setData((await response.json()) as ApiResponse);
      setLastUpdated(new Date());
    } catch (err) {
      // One failed refresh keeps the last good rows on screen.
      setError(err instanceof Error ? err.message : "Unknown error");
    } finally {
      setIsLoading(false);
    }
  }, [limit, router]);

  useEffect(() => {
    fetchLogs();
    const timer = window.setInterval(() => {
      if (document.visibilityState === "visible") fetchLogs();
    }, 30_000);
    return () => window.clearInterval(timer);
  }, [fetchLogs]);

  const resetSheet = useCallback(async () => {
    setIsResetting(true);
    setError(null);
    try {
      const response = await fetch(`/api/chat-logs/reset?_=${Date.now()}`, {
        method: "POST",
        cache: "no-store",
      });
      if (response.status === 401) {
        router.replace(`/admin/login?next=${encodeURIComponent("/admin")}`);
        return;
      }
      if (!response.ok) {
        const text = await response.text().catch(() => "");
        throw new Error(text || `Reset failed (${response.status})`);
      }
      setSelected(null);
      setSearch("");
      setResetOpen(false);
      setResetText("");
      await fetchLogs();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Reset failed");
    } finally {
      setIsResetting(false);
    }
  }, [fetchLogs, router]);

  const logout = useCallback(async () => {
    await fetch("/api/admin/logout", { method: "POST" });
    router.replace("/");
    router.refresh();
  }, [router]);

  const downloadCsv = useCallback(() => {
    const blob = new Blob([toCsv(data?.rows ?? [])], {
      type: "text/csv;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `chat-logs-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  }, [data]);

  /* ----------------------------------------------------------- derived data */

  const allRows = useMemo(
    () => (data?.rows ?? []).slice().sort(compareRow),
    [data],
  );

  const conversations = useMemo(() => {
    const byId = new Map<string, Conversation>();
    for (const row of allRows) {
      const existing = byId.get(row.conversationId);
      if (existing) {
        existing.rows.push(row);
        existing.last = row;
        if (!existing.visitorName && row.visitorName) {
          existing.visitorName = row.visitorName;
        }
        continue;
      }
      byId.set(row.conversationId, {
        id: row.conversationId,
        visitorId: row.visitorId,
        visitorName: row.visitorName,
        rows: [row],
        first: row,
        last: row,
        topic: OTHER,
        fallback: false,
      });
    }
    const list = Array.from(byId.values());
    for (const conversation of list) {
      const firstQuestion =
        conversation.rows.find((row) => row.role === "user") ??
        conversation.first;
      conversation.topic = topicOf(firstQuestion.message);
      conversation.fallback = conversation.rows.some((row) =>
        String(parseNotes(row.notes)?.model ?? "").startsWith("fallback"),
      );
    }
    return list.sort((a, b) => b.last.timestamp.localeCompare(a.last.timestamp));
  }, [allRows]);

  const needle = search.trim().toLowerCase();
  const visibleConversations = useMemo(
    () =>
      conversations.filter((conversation) => {
        if (topic !== "all" && conversation.topic.id !== topic) return false;
        if (!needle) return true;
        return (
          `${conversation.visitorName ?? ""} ${conversation.visitorId} ${conversation.id}`
            .toLowerCase()
            .includes(needle) ||
          conversation.rows.some((row) =>
            row.message.toLowerCase().includes(needle),
          )
        );
      }),
    [conversations, topic, needle],
  );

  const visitors = useMemo(() => {
    const byId = new Map<string, Visitor>();
    for (const conversation of visibleConversations) {
      const existing = byId.get(conversation.visitorId);
      if (existing) {
        existing.conversations.push(conversation);
        existing.messages += conversation.rows.length;
        if (!existing.name && conversation.visitorName) {
          existing.name = conversation.visitorName;
        }
        if (conversation.last.timestamp > existing.last) {
          existing.last = conversation.last.timestamp;
        }
        continue;
      }
      byId.set(conversation.visitorId, {
        id: conversation.visitorId,
        name: conversation.visitorName,
        conversations: [conversation],
        last: conversation.last.timestamp,
        messages: conversation.rows.length,
      });
    }
    return Array.from(byId.values()).sort((a, b) =>
      b.last.localeCompare(a.last),
    );
  }, [visibleConversations]);

  const topicCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const conversation of conversations) {
      counts.set(
        conversation.topic.id,
        (counts.get(conversation.topic.id) ?? 0) + 1,
      );
    }
    return counts;
  }, [conversations]);

  // Day groups for the conversation list.
  const days = useMemo(() => {
    const groups: { key: string; items: Conversation[] }[] = [];
    for (const conversation of visibleConversations) {
      const key = dayKey(conversation.last.timestamp);
      const group = groups.at(-1);
      if (group?.key === key) group.items.push(conversation);
      else groups.push({ key, items: [conversation] });
    }
    return groups;
  }, [visibleConversations]);

  // Keep something selected while there is something to show.
  const listIds =
    view === "conversations"
      ? visibleConversations.map((c) => c.id)
      : visitors.map((v) => v.id);
  useEffect(() => {
    if (!listIds.length) {
      if (selected !== null) setSelected(null);
      return;
    }
    if (!selected || !listIds.includes(selected)) setSelected(listIds[0]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [view, visibleConversations, visitors]);

  const thread: Conversation[] = useMemo(() => {
    if (!selected) return [];
    if (view === "conversations") {
      const found = visibleConversations.find((c) => c.id === selected);
      return found ? [found] : [];
    }
    const found = visitors.find((v) => v.id === selected);
    return found
      ? found.conversations
          .slice()
          .sort((a, b) => a.first.timestamp.localeCompare(b.first.timestamp))
      : [];
  }, [selected, view, visibleConversations, visitors]);

  const totalVisitors = new Set(allRows.map((row) => row.visitorId)).size;
  const answers = allRows.filter((row) => row.role === "assistant");
  const latencies = answers
    .map((row) => Number(parseNotes(row.notes)?.latencyMs))
    .filter((value) => Number.isFinite(value) && value > 0);
  const averageLatency = latencies.length
    ? latencies.reduce((sum, value) => sum + value, 0) / latencies.length / 1000
    : null;
  const fallbackCount = conversations.filter((c) => c.fallback).length;

  const storageLabel =
    data?.storage === "postgres"
      ? "Postgres"
      : data?.storage === "webhook"
        ? "Google Sheets"
        : data?.storage === "file"
          ? "Local file"
          : "No storage";

  const choose = (id: string) => {
    setSelected(id);
    if (window.matchMedia("(max-width: 1023px)").matches) {
      threadRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const stats = [
    { label: "Conversations", value: String(conversations.length) },
    { label: "Visitors", value: String(totalVisitors) },
    { label: "Messages", value: String(data?.count ?? allRows.length) },
    {
      label: "Avg. reply",
      value: averageLatency === null ? "–" : `${averageLatency.toFixed(1)} s`,
    },
    {
      label: "Backup replies",
      value: String(fallbackCount),
      warn: fallbackCount > 0,
    },
  ];

  /* ------------------------------------------------------------------ render */

  return (
    <main className="bg-background min-h-svh">
      <div className="mx-auto flex w-full max-w-[1320px] flex-col gap-5 px-4 py-6 sm:px-6 lg:py-8">
        {/* ------------------------------------------------------- header */}
        <header className="flex flex-wrap items-end justify-between gap-4">
          <div className="flex flex-col gap-1">
            <p className="mono-label">
              {storageLabel}
              {lastUpdated ? `, updated ${formatTime(lastUpdated.toISOString())}` : ""}
            </p>
            <h1 className="headline text-3xl sm:text-4xl">Kasi chat log</h1>
            {adminUsername && (
              <p className="text-muted-foreground text-sm">
                Signed in as {adminUsername}
              </p>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {data?.storage === "webhook" && data.viewUrl && (
              <a
                href={data.viewUrl}
                target="_blank"
                rel="noreferrer"
                className="admin-btn"
              >
                Sheet
                <ExternalLink className="size-3.5" aria-hidden />
              </a>
            )}
            <button
              type="button"
              onClick={fetchLogs}
              disabled={isLoading}
              className="admin-btn"
            >
              <RefreshCw
                className={cn("size-3.5", isLoading && "animate-spin")}
                aria-hidden
              />
              Refresh
            </button>
            <button
              type="button"
              onClick={downloadCsv}
              disabled={!allRows.length}
              className="admin-btn"
            >
              <Download className="size-3.5" aria-hidden />
              CSV
            </button>
            <button
              type="button"
              onClick={() => setResetOpen(true)}
              disabled={isResetting || !allRows.length}
              className="admin-btn text-rose-600 dark:text-rose-400"
            >
              <Trash2 className="size-3.5" aria-hidden />
              Clear
            </button>
            <button type="button" onClick={logout} className="admin-btn">
              <LogOut className="size-3.5" aria-hidden />
              Sign out
            </button>
          </div>
        </header>

        {/* -------------------------------------------------------- stats */}
        <dl className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {stats.map((stat) => (
            <div
              key={stat.label}
              className="bg-card flex flex-col gap-1 rounded-[18px] px-4 py-3.5 shadow-[0_0_0_0.5px_hsl(var(--foreground)/0.1),var(--e-1)]"
            >
              <dt className="text-muted-foreground text-xs">{stat.label}</dt>
              <dd
                className={cn(
                  "text-2xl font-semibold tracking-[-0.02em] tabular-nums",
                  stat.warn && "text-amber-600 dark:text-amber-400",
                )}
              >
                {stat.value}
              </dd>
            </div>
          ))}
        </dl>

        {(error || data?.message) && (
          <p
            role="status"
            className="flex items-start gap-2 rounded-[14px] bg-amber-500/10 px-4 py-3 text-sm text-amber-800 dark:text-amber-200"
          >
            <Info className="mt-0.5 size-4 shrink-0" aria-hidden />
            {error ?? data?.message}
          </p>
        )}

        {data?.storage === "none" && (
          <p className="bg-card text-muted-foreground rounded-[18px] p-5 text-sm shadow-[0_0_0_0.5px_hsl(var(--foreground)/0.1)]">
            Chat logs have nowhere to live yet. Set{" "}
            <code className="bg-muted rounded px-1.5 py-0.5">
              CHAT_LOG_DATABASE_URL
            </code>{" "}
            in the production environment and the table is created on the first
            message.
          </p>
        )}

        {/* ------------------------------------------------------ toolbar */}
        <div className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center gap-3">
            <label className="relative min-w-[16rem] flex-1">
              <span className="sr-only">Search</span>
              <Search
                className="text-muted-foreground pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2"
                aria-hidden
              />
              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search names, questions, answers"
                className="bg-card focus-visible:ring-ring h-11 w-full rounded-[14px] pr-4 pl-10 text-sm shadow-[0_0_0_0.5px_hsl(var(--foreground)/0.14)] outline-none focus-visible:ring-2"
              />
            </label>
            <div
              role="group"
              aria-label="Group by"
              className="bg-foreground/[0.05] grid grid-cols-2 gap-1 rounded-[12px] p-1"
            >
              {(["conversations", "visitors"] as const).map((value) => (
                <button
                  key={value}
                  type="button"
                  aria-pressed={view === value}
                  onClick={() => setView(value)}
                  className={cn(
                    "press h-9 rounded-[9px] px-4 text-[13px] font-medium capitalize transition-[background-color,color,box-shadow]",
                    view === value
                      ? "bg-card text-foreground shadow-[0_0_0_0.5px_hsl(var(--foreground)/0.1),var(--e-1)]"
                      : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  {value}
                </button>
              ))}
            </div>
            <label className="flex items-center gap-2 text-sm">
              <span className="text-muted-foreground">Load</span>
              <select
                value={limit}
                onChange={(event) => setLimit(Number(event.target.value))}
                className="bg-card h-11 rounded-[12px] px-3 text-sm shadow-[0_0_0_0.5px_hsl(var(--foreground)/0.14)]"
              >
                {[200, 400, 800, 1500].map((value) => (
                  <option key={value} value={value}>
                    last {value}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="flex flex-wrap gap-2" role="group" aria-label="Topic">
            {[
              { id: "all", label: "All", dot: "bg-foreground/50" },
              ...TOPICS,
              OTHER,
            ].map((item) => {
              const count =
                item.id === "all"
                  ? conversations.length
                  : (topicCounts.get(item.id) ?? 0);
              if (item.id !== "all" && count === 0) return null;
              const on = topic === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={on}
                  onClick={() => setTopic(item.id as TopicId | "all")}
                  className={cn(
                    "press inline-flex h-9 items-center gap-2 rounded-full px-3.5 text-[13px] font-medium transition-colors",
                    on
                      ? "bg-foreground text-background"
                      : "bg-card text-foreground/80 hover:bg-foreground/[0.06] shadow-[0_0_0_0.5px_hsl(var(--foreground)/0.14)]",
                  )}
                >
                  <span
                    aria-hidden
                    className={cn("size-2 rounded-full", item.dot)}
                  />
                  {item.label}
                  <span
                    className={cn(
                      "font-mono text-[11px] tabular-nums",
                      on ? "text-background/70" : "text-muted-foreground",
                    )}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* --------------------------------------------------- inbox + thread */}
        <div className="grid items-start gap-4 lg:grid-cols-[minmax(320px,400px)_minmax(0,1fr)]">
          <section
            aria-label={view === "conversations" ? "Conversations" : "Visitors"}
            className="bg-card flex max-h-[min(72svh,820px)] flex-col overflow-hidden rounded-[22px] shadow-[0_0_0_0.5px_hsl(var(--foreground)/0.1),var(--e-1)]"
          >
            <div className="flex-1 overflow-y-auto overscroll-contain">
              {!data && isLoading && (
                <p className="text-muted-foreground p-6 text-sm">Loading…</p>
              )}
              {data && listIds.length === 0 && (
                <p className="text-muted-foreground p-6 text-sm">
                  {allRows.length
                    ? "Nothing matches these filters."
                    : "No chats yet. Ask Kasi something and it shows up here."}
                </p>
              )}

              {view === "conversations" &&
                days.map((day) => (
                  <div key={day.key}>
                    <h2 className="bg-card/95 text-muted-foreground sticky top-0 z-10 px-4 py-2 text-[11px] font-semibold tracking-[0.08em] uppercase backdrop-blur">
                      {dayLabel(day.key)}
                    </h2>
                    <ul>
                      {day.items.map((conversation) => (
                        <li key={conversation.id}>
                          <button
                            type="button"
                            onClick={() => choose(conversation.id)}
                            aria-current={selected === conversation.id}
                            className={cn(
                              "flex w-full items-start gap-3 px-4 py-3 text-left transition-colors",
                              selected === conversation.id
                                ? "bg-[hsl(var(--accent-ink)/0.09)]"
                                : "hover:bg-foreground/[0.04]",
                            )}
                          >
                            <Avatar
                              name={conversation.visitorName}
                              id={conversation.visitorId}
                            />
                            <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                              <span className="flex items-baseline justify-between gap-2">
                                <span className="truncate text-sm font-semibold">
                                  {conversation.visitorName ||
                                    `Visitor ${conversation.visitorId.slice(0, 6)}`}
                                </span>
                                <span className="text-muted-foreground shrink-0 font-mono text-[11px]">
                                  {formatTime(conversation.last.timestamp)}
                                </span>
                              </span>
                              <span className="text-muted-foreground line-clamp-2 text-[13px] leading-snug">
                                {(
                                  conversation.rows.find(
                                    (row) => row.role === "user",
                                  ) ?? conversation.first
                                ).message}
                              </span>
                              <span className="mt-1 flex items-center gap-2 text-[11px]">
                                <span className="text-muted-foreground inline-flex items-center gap-1.5">
                                  <span
                                    aria-hidden
                                    className={cn(
                                      "size-1.5 rounded-full",
                                      conversation.topic.dot,
                                    )}
                                  />
                                  {conversation.topic.label}
                                </span>
                                <span className="text-muted-foreground">
                                  {conversation.rows.length} msgs
                                </span>
                                {conversation.fallback && (
                                  <span className="rounded-full bg-amber-500/15 px-1.5 py-px font-medium text-amber-700 dark:text-amber-300">
                                    backup reply
                                  </span>
                                )}
                              </span>
                            </span>
                          </button>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}

              {view === "visitors" && (
                <ul>
                  {visitors.map((visitor) => (
                    <li key={visitor.id}>
                      <button
                        type="button"
                        onClick={() => choose(visitor.id)}
                        aria-current={selected === visitor.id}
                        className={cn(
                          "flex w-full items-center gap-3 px-4 py-3 text-left transition-colors",
                          selected === visitor.id
                            ? "bg-[hsl(var(--accent-ink)/0.09)]"
                            : "hover:bg-foreground/[0.04]",
                        )}
                      >
                        <Avatar name={visitor.name} id={visitor.id} size={40} />
                        <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                          <span className="truncate text-sm font-semibold">
                            {visitor.name || `Visitor ${visitor.id.slice(0, 6)}`}
                          </span>
                          <span className="text-muted-foreground text-xs">
                            {visitor.conversations.length}{" "}
                            {visitor.conversations.length === 1
                              ? "conversation"
                              : "conversations"}
                            , {visitor.messages} messages
                          </span>
                        </span>
                        <span className="text-muted-foreground shrink-0 text-right font-mono text-[11px]">
                          {dayLabel(dayKey(visitor.last))}
                          <br />
                          {formatTime(visitor.last)}
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
            <p className="text-muted-foreground border-t-[0.5px] border-[hsl(var(--foreground)/0.1)] px-4 py-2.5 text-xs">
              {view === "conversations"
                ? `${visibleConversations.length} of ${conversations.length} conversations`
                : `${visitors.length} of ${totalVisitors} visitors`}
            </p>
          </section>

          {/* ---------------------------------------------------- thread */}
          <section
            ref={threadRef}
            aria-label="Conversation"
            className="bg-card scroll-mt-4 overflow-hidden rounded-[22px] shadow-[0_0_0_0.5px_hsl(var(--foreground)/0.1),var(--e-1)] lg:sticky lg:top-6"
          >
            {thread.length === 0 ? (
              <p className="text-muted-foreground grid min-h-[16rem] place-items-center p-8 text-sm">
                Pick a conversation to read it.
              </p>
            ) : (
              <div className="flex max-h-[min(78svh,880px)] flex-col">
                <div className="flex items-center gap-3 border-b-[0.5px] border-[hsl(var(--foreground)/0.1)] px-5 py-4">
                  <Avatar
                    name={thread[0].visitorName}
                    id={thread[0].visitorId}
                    size={40}
                  />
                  <div className="flex min-w-0 flex-col">
                    <h2 className="truncate text-base font-semibold">
                      {thread[0].visitorName ||
                        `Visitor ${thread[0].visitorId.slice(0, 6)}`}
                    </h2>
                    <p className="text-muted-foreground truncate font-mono text-[11px]">
                      {thread[0].visitorId}
                    </p>
                  </div>
                </div>
                <div className="flex flex-1 flex-col gap-8 overflow-y-auto px-5 py-5">
                  {thread.map((conversation) => (
                    <div key={conversation.id} className="flex flex-col gap-3">
                      <p className="text-muted-foreground flex items-center gap-3 text-[11px]">
                        <span className="bg-foreground/10 h-px flex-1" />
                        <span className="inline-flex items-center gap-1.5">
                          <span
                            aria-hidden
                            className={cn(
                              "size-1.5 rounded-full",
                              conversation.topic.dot,
                            )}
                          />
                          {conversation.topic.label},{" "}
                          {dayLabel(dayKey(conversation.first.timestamp))}
                        </span>
                        <span className="bg-foreground/10 h-px flex-1" />
                      </p>
                      {conversation.rows.map((row, index) => {
                        const notes = parseNotes(row.notes);
                        const mine = row.role === "user";
                        return (
                          <div
                            key={row.id ?? `${row.timestamp}-${index}`}
                            className={cn(
                              "flex max-w-[88%] flex-col gap-1",
                              mine ? "items-end self-end" : "items-start",
                            )}
                          >
                            <p
                              className={cn(
                                "rounded-[18px] px-4 py-2.5 text-[14.5px] leading-relaxed whitespace-pre-wrap",
                                mine
                                  ? "bg-foreground text-background rounded-br-[6px]"
                                  : "bg-foreground/[0.06] rounded-bl-[6px]",
                              )}
                            >
                              {row.message}
                            </p>
                            <p className="text-muted-foreground flex flex-wrap items-center gap-x-2 gap-y-0.5 px-1 font-mono text-[11px]">
                              <span>{formatTime(row.timestamp)}</span>
                              {!mine && notes?.model && (
                                <span>{String(notes.model)}</span>
                              )}
                              {!mine && notes?.latencyMs ? (
                                <span>
                                  {(Number(notes.latencyMs) / 1000).toFixed(1)} s
                                </span>
                              ) : null}
                            </p>
                          </div>
                        );
                      })}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </section>
        </div>
      </div>

      <AlertDialog open={resetOpen} onOpenChange={setResetOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Clear every chat log?</AlertDialogTitle>
            <AlertDialogDescription>
              This deletes all stored conversations and cannot be undone. Type
              RESET to confirm.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <input
            value={resetText}
            onChange={(event) => setResetText(event.target.value)}
            aria-label="Type RESET to confirm"
            className="bg-background h-11 rounded-[12px] px-3 text-sm shadow-[0_0_0_0.5px_hsl(var(--foreground)/0.2)]"
          />
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              disabled={isResetting || resetText.trim() !== "RESET"}
              onClick={(event) => {
                event.preventDefault();
                void resetSheet();
              }}
            >
              {isResetting ? "Clearing…" : "Clear logs"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </main>
  );
}
