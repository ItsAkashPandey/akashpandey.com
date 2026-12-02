import { sectionMetadata } from "@/lib/seo";

export const metadata = sectionMetadata({
  title: "Privacy Policy",
  description:
    "How this site handles Kasi chat messages, contact form messages, spam limits, page speed numbers and theme preferences.",
  path: "/privacy",
  images: ["/opengraph-image"],
});

export default function PrivacyLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return children;
}
