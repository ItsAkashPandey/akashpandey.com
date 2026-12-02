import { sectionMetadata } from "@/lib/seo";

export const metadata = sectionMetadata({
  title: "Skills",
  heading: "Remote Sensing, UAV and GIS Skills",
  description:
    "Technical skills, instruments, software, and field tools used by Dr. Akash Kumar across UAVs, surveying, GIS, remote sensing, and civil engineering.",
  path: "/skills",
});

export default function SkillsLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return children;
}
