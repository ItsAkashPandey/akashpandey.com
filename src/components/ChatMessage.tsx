import { repairChatLinks } from "@/lib/chat-links";
import { cn, sitePath } from "@/lib/utils";
import type { ChatAction, ChatMessageShape } from "@/lib/chat-types";
import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import ThinkingOrb from "./fx/ThinkingOrb";
import KasiMark from "./KasiMark";

interface ChatMessageProps {
  message: ChatMessageShape;
  onPromptClick?: (prompt: string) => void;
}

function ActionLink({
  action,
  onPromptClick,
}: {
  action: ChatAction;
  onPromptClick?: (prompt: string) => void;
}) {
  const content = (
    <>
      <span>{action.label}</span>
      {action.href && <ArrowUpRight className="size-3.5" />}
    </>
  );

  if (action.prompt && !action.href) {
    return (
      <button
        type="button"
        onClick={() => onPromptClick?.(action.prompt!)}
        className="chip chip-accent press hover:bg-[hsl(var(--accent-ink)/0.14)]"
      >
        {action.label}
      </button>
    );
  }

  if (!action.href) return null;

  const className =
    "inline-flex items-center gap-1.5 rounded-full border bg-background/70 px-3 py-1 text-xs font-medium transition hover:bg-background";

  if (action.href.startsWith("/")) {
    return (
      <Link href={action.href} className={className}>
        {content}
      </Link>
    );
  }

  return (
    <a
      href={action.href}
      target="_blank"
      rel="noreferrer"
      className={className}
    >
      {content}
    </a>
  );
}

export default function ChatMessage({
  message,
  onPromptClick,
}: ChatMessageProps) {
  const { role, content, actions, cards, pending } = message;
  const isBot = role === "assistant";

  if (isBot && pending && !content) {
    return (
      // While Kasi thinks, the orb stands where Kasi's mark will be: one
      // thing moving, not a mark and an orb side by side.
      <div className="flex items-center justify-start gap-2.5" role="status">
        <span className="grid size-7 shrink-0 place-items-center">
          <ThinkingOrb
            variant="sphere"
            size={24}
            className="text-[hsl(var(--accent-ink))]"
          />
        </span>
        <p className="text-muted-foreground text-sm">Thinking</p>
      </div>
    );
  }

  return (
    <div
      className={cn(
        "flex items-start",
        isBot ? "justify-start" : "justify-end",
      )}
    >
      {isBot && (
        <KasiMark active size="sm" className="mt-0.5 mr-2 size-7 shrink-0" />
      )}
      <div
        className={cn(
          "max-w-[86%] min-w-0 px-3.5 py-2.5 text-sm leading-relaxed break-words sm:max-w-[330px]",
          isBot
            ? "bg-card rounded-[16px] rounded-tl-[6px] shadow-[0_0_0_0.5px_hsl(var(--foreground)/0.1),0_1px_2px_rgb(10_14_22/0.04)]"
            : "bg-foreground text-background rounded-[16px] rounded-br-[6px]",
          pending && "kasi-streaming",
        )}
      >
        <Markdown
          remarkPlugins={[remarkGfm]}
          components={{
            // Kasi's links to pages here open in place. "//host" starts
            // with a slash too, but leads off the site.
            a: ({ node, href = "", ...props }) =>
              href.startsWith("/") && sitePath(href) ? (
                <Link
                  href={href}
                  className="break-words underline underline-offset-2"
                  {...props}
                />
              ) : (
                <a
                  href={href}
                  target="_blank"
                  rel="noreferrer"
                  className="break-words underline underline-offset-2"
                  {...props}
                />
              ),
            p: ({ node, ...props }) => (
              <p className="mt-3 first:mt-0" {...props} />
            ),
            ul: ({ node, ...props }) => (
              <ul
                className="mt-3 list-inside list-disc first:mt-0"
                {...props}
              />
            ),
            ol: ({ node, ...props }) => (
              <ol
                className="mt-3 list-inside list-decimal first:mt-0"
                {...props}
              />
            ),
            table: ({ node, ...props }) => (
              <div className="mt-3 max-w-full overflow-x-auto overscroll-x-contain rounded-lg border [scrollbar-width:thin] first:mt-0">
                <table
                  className="w-max min-w-full border-collapse text-left text-xs"
                  {...props}
                />
              </div>
            ),
            th: ({ node, ...props }) => (
              <th
                className="bg-muted px-2 py-1.5 font-semibold whitespace-nowrap"
                {...props}
              />
            ),
            td: ({ node, ...props }) => (
              <td
                className="max-w-52 min-w-28 border-t px-2 py-1.5 align-top break-words whitespace-normal"
                {...props}
              />
            ),
          }}
        >
          {isBot ? repairChatLinks(content || "") : content || ""}
        </Markdown>

        {cards && cards.length > 0 && (
          <div className="mt-3 grid gap-2">
            {cards.slice(0, 3).map((card) => {
              const body = (
                <span className="bg-background hover:bg-accent block rounded-[12px] p-3 shadow-[0_0_0_0.5px_hsl(var(--foreground)/0.1)] transition-colors">
                  <span className="text-foreground block text-xs font-medium">
                    {card.title}
                  </span>
                  {card.meta && (
                    <span className="text-muted-foreground mt-1 block text-[11px]">
                      {card.meta}
                    </span>
                  )}
                  {card.subtitle && (
                    <span className="text-muted-foreground mt-1 line-clamp-2 block text-xs">
                      {card.subtitle}
                    </span>
                  )}
                </span>
              );

              return card.href?.startsWith("/") ? (
                <Link key={`${card.title}-${card.href}`} href={card.href}>
                  {body}
                </Link>
              ) : card.href ? (
                <a
                  key={`${card.title}-${card.href}`}
                  href={card.href}
                  target="_blank"
                  rel="noreferrer"
                >
                  {body}
                </a>
              ) : (
                <span key={card.title}>{body}</span>
              );
            })}
          </div>
        )}

        {isBot && actions && actions.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-2">
            {actions.slice(0, 4).map((action) => (
              <ActionLink
                key={action.href || action.prompt || action.label}
                action={action}
                onPromptClick={onPromptClick}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
