import type { IconName } from "@/lib/icon-names";
import {
  Book,
  CircleUserRound,
  FileText,
  FlaskConical,
  Globe,
  GraduationCap,
  Mail,
  type LucideProps,
} from "lucide-react";
import type { ComponentType, SVGProps } from "react";
import { FaLinkedinIn } from "react-icons/fa6";
import { SiGithub, SiYoutube } from "react-icons/si";

/**
 * A fixed map instead of lucide's dynamic import table: the data only ever
 * uses these ten. Two families, by kind: services get their own solid brand
 * mark (the same set as the profile links), everything else a Lucide line
 * icon, as on every control.
 */
const ICONS = {
  book: Book,
  "circle-user-round": CircleUserRound,
  "file-text": FileText,
  "flask-conical": FlaskConical,
  github: SiGithub,
  globe: Globe,
  "graduation-cap": GraduationCap,
  linkedin: FaLinkedinIn,
  mail: Mail,
  youtube: SiYoutube,
} satisfies Record<IconName, ComponentType<SVGProps<SVGSVGElement>>>;

interface IconProps extends Omit<LucideProps, "ref"> {
  name: IconName;
}

export default function Icon({ name, ...props }: IconProps) {
  const Glyph = ICONS[name];
  return <Glyph aria-hidden {...(props as SVGProps<SVGSVGElement>)} />;
}
