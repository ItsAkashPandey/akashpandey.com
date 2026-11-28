# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Visitors to Dr. Akash Kumar's personal website: research peers, collaborators,
hiring and fellowship committees, students, and agri-tech partners who met him
at an event or found a paper. Confirmed by Akash: "it's my personal website",
so the site presents him as a person first and the work through him.

## Product Purpose

A personal site for a geospatial researcher (PhD, IIT Roorkee, defended 16 July
2026) working on crop and vegetation phenology with PhenoCams, UAVs and
satellite data, and co-directing the Bhoomicam startup. It shows his fieldwork,
publications, tools and the places the work has taken him, and lets visitors
ask Kasi (a chatbot built on the site's data) or write to him.

## Positioning

His own material: PhenoCam frames in visible, near-infrared and index bands,
fieldwork photos from Almora, Kashmir, Jaisalmer, Solapur and KVK Dhanauri, a
globe and map of 29 places, and papers with graphical abstracts. No other site
can show these.

## Operating Context

Read on laptops in offices and labs, and on phones after a conference or field
visit. Content is edited by Akash in `src/data/*.json` and `.md` files.

## Capabilities and Constraints

- Next.js App Router, Tailwind 4, framer-motion, three.js (globe), MapLibre
  (contact map). Deployed on Vercel from `main`.
- Pages: home, activities (+ detail), publications (+ detail), skills,
  contact, privacy, 404; header search palette (Ctrl K) and Kasi chat panel.
- The home h1 stays the greeting "hi, akash here" (Akash's decision).
- Never show "Akash Kumar Pandey". Name is "Dr. Akash Kumar" / "Akash Kumar".

## Brand Commitments

- Lowercase, personal voice in page titles ("my activities.", "my
  publications.") and the greeting.
- Asked for: modern glassmorphism, 3D spatial layouts, thinking orbs in
  several styles, rich animated photo sections, paper-collage explainers,
  following the `premium-web-design` house guide. Not tied to the old warm
  paper look.

## Evidence on Hand

- Photos: `public/<ActivityFolder>/*.webp` (33 activities); portraits in
  `public/img/akash-*.webp`; Almora PhenoCam frames (visible, NIR, index) in
  `public/Almora_Phenocam_Installation/3.webp`, `4.webp`, `5.webp`.
- Papers and their graphical abstracts: `src/data/publications.json`,
  `public/publications/`.
- No testimonials, metrics or citation counts are on hand; do not invent them.

## Product Principles

1. His own photos and data carry the page; decoration never stands in for them.
2. Every motion explains something or answers the visitor.
3. Personal before institutional.
