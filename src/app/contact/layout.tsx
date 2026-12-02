import { sectionMetadata } from "@/lib/seo";

export const metadata = sectionMetadata({
  title: "Contact",
  description:
    "Contact Dr. Akash Kumar at IIT Roorkee about research, remote sensing, UAV mapping, PhenoCams and precision agriculture, and see where the work has been.",
  path: "/contact",
});

export default function ContactLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return children;
}
