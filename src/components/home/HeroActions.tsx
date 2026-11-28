"use client";

import KasiMark from "@/components/KasiMark";
import { Button, buttonVariants } from "@/components/ui/Button";
import { useChatbot } from "@/contexts/ChatContext";
import { cn } from "@/lib/utils";
import { FileDown } from "lucide-react";

/** The hero's two actions: talk to Kasi (primary) and the CV (secondary). */
export default function HeroActions() {
  const { setIsOpen } = useChatbot();
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Button
        size="lg"
        data-kasi-toggle
        onClick={() => setIsOpen(true)}
        className="pl-3.5"
      >
        <KasiMark size="sm" className="!text-primary-foreground size-6" />
        Ask Kasi
      </Button>
      <a
        href="/resume.pdf"
        target="_blank"
        rel="noopener"
        className={cn(buttonVariants({ variant: "outline", size: "lg" }))}
      >
        Résumé
        <FileDown aria-hidden />
      </a>
    </div>
  );
}
