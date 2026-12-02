import { sectionMetadata } from "@/lib/seo";

export const metadata = sectionMetadata({
  title: "Publications",
  heading: "Publications on Phenology and Remote Sensing",
  description:
    "Journal papers, book chapters and conference work by Dr. Akash Kumar on crop and vegetation phenology, PhenoCams, UAVs and satellite remote sensing.",
  path: "/publications",
});

export default function PublicationsLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return children;
}
