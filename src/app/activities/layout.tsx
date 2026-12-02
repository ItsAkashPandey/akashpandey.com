import { sectionMetadata } from "@/lib/seo";

export const metadata = sectionMetadata({
  title: "Activities",
  heading: "Fieldwork, Talks and Activities",
  description:
    "Fieldwork, PhenoCam installations, UAV surveys, talks, conferences and farmer outreach by Dr. Akash Kumar, with photos and places, from 2022 to today.",
  path: "/activities",
});

export default function ActivitiesLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return children;
}
