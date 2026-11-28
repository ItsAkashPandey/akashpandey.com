import data from "@/data/socials.json";
import { socialSchema } from "@/lib/schemas";
import { cn } from "@/lib/utils";
import type { IconType } from "react-icons";
import { FaLinkedinIn } from "react-icons/fa6";
import { HiOutlineEnvelope } from "react-icons/hi2";
import {
  SiGithub,
  SiGooglescholar,
  SiOrcid,
  SiResearchgate,
} from "react-icons/si";

const iconMap: Record<string, IconType> = {
  LinkedIn: FaLinkedinIn,
  GitHub: SiGithub,
  ORCID: SiOrcid,
  ResearchGate: SiResearchgate,
  "Google Scholar": SiGooglescholar,
  Email: HiOutlineEnvelope,
};

/**
 * Icons sit in ink and take their service's (muted) brand colour only on
 * hover, so a row of six logos does not turn into six accents.
 */
const brandStyles: Record<string, string> = {
  LinkedIn: "hover:text-[#2f6a99] dark:hover:text-[#7aa8cb]",
  GitHub: "hover:text-[#24292f] dark:hover:text-[#e6e8eb]",
  ORCID: "hover:text-[#5f8a1f] dark:hover:text-[#a6c86c]",
  ResearchGate: "hover:text-[#1f7f72] dark:hover:text-[#75b8ad]",
  "Google Scholar": "hover:text-[#3f65a8] dark:hover:text-[#8da7cf]",
  Email: "hover:text-[hsl(var(--accent-ink))]",
};

const socialClass =
  "press hit text-foreground/75 bg-card relative flex size-10 items-center justify-center rounded-[10px] shadow-[0_0_0_0.5px_hsl(var(--foreground)/0.14),0_1px_2px_rgb(10_14_22/0.05)] hover:shadow-[0_0_0_0.5px_hsl(var(--foreground)/0.22),var(--e-1)]";

export default function Socials({ className }: { className?: string }) {
  const { socials } = socialSchema.parse(data);

  return (
    <ul className={cn("flex flex-wrap gap-2", className)} aria-label="Profiles">
      {socials.map((item) => {
        const Icon = iconMap[item.name];
        const isEmail = item.href.startsWith("mailto:");
        const label = isEmail
          ? `Email ${item.href.replace("mailto:", "")}`
          : item.name;

        return (
          <li key={item.name}>
            <a
              href={item.href}
              {...(isEmail
                ? {}
                : { target: "_blank", rel: "noopener noreferrer" })}
              aria-label={label}
              title={label}
              className={cn(
                socialClass,
                brandStyles[item.name],
              )}
            >
              {Icon && <Icon className="size-[17px]" aria-hidden />}
            </a>
          </li>
        );
      })}
    </ul>
  );
}
