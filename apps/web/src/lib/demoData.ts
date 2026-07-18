import type { Photo, Project } from "./types";
import { bucketUrl } from "./storage";

const photo = (file: string) => bucketUrl("photos", `portfolio/${file}`);

/**
 * Demo portfolio shown when Supabase env vars are absent (local preview,
 * design review) or unreachable. Mirrors supabase/seed.sql.
 *
 * Presentation is finished-work only ("after" photos). The bathroom reveal
 * video in the Spa Bath project is real completed work.
 */

type ProjectWithPhotos = Project & { photos: Photo[] };

const ts = "2026-01-01T00:00:00Z";

function media(
  projectId: string,
  storagePath: string,
  room: string,
  altText: string,
  sortOrder: number,
): Photo {
  return {
    id: `${projectId}-${sortOrder}`,
    project_id: projectId,
    storage_path: storagePath,
    room,
    stage: "after",
    pair_group: null,
    alt_text: altText,
    published: true,
    sort_order: sortOrder,
    created_at: ts,
    updated_at: ts,
  };
}

export const DEMO_PROJECTS: ProjectWithPhotos[] = [
  {
    id: "demo-4",
    slug: "private-residence-spa-bath",
    title: "Private Residence · Spa Bath",
    city: "Palm Beach County",
    summary:
      "A completed bathroom transformation, filmed the day we handed back the keys.",
    scope: "Bathroom remodel: tile, glass, vanity, lighting, and fixtures.",
    status: "completed",
    property_id: null,
    published: true,
    sort_order: 0,
    created_at: ts,
    updated_at: ts,
    photos: [
      media(
        "demo-4",
        photo("bathroom-reveal.mp4"),
        "bathroom",
        "Video walkthrough of a completed bathroom renovation",
        1,
      ),
    ],
  },
  {
    id: "demo-1",
    slug: "flamingo-drive-revival",
    title: "Flamingo Drive Revival",
    city: "West Palm Beach",
    summary:
      "A 1958 mid-century ranch reimagined with a chef's kitchen, spa baths, and seamless indoor-outdoor living.",
    scope:
      "Full gut renovation: kitchen, two baths, impact windows and doors, white-oak flooring, landscape and pool deck.",
    status: "design_concept",
    property_id: null,
    published: true,
    sort_order: 1,
    created_at: ts,
    updated_at: ts,
    photos: [
      media(
        "demo-1",
        photo("kitchen-flamingo.jpg"),
        "kitchen",
        "White oak and marble chef's kitchen with brass accents",
        1,
      ),
      media(
        "demo-1",
        photo("bath-flamingo.jpg"),
        "primary bath",
        "Spa bath with freestanding tub and honed marble",
        2,
      ),
    ],
  },
  {
    id: "demo-2",
    slug: "seabrook-coastal-modern",
    title: "Seabrook Coastal Modern",
    city: "Jupiter",
    summary:
      "Coastal-modern transformation of a four-bedroom family home minutes from the Jupiter Inlet.",
    scope:
      "Design-build: reconfigured primary suite, custom millwork, wide-plank flooring, full exterior refresh.",
    status: "design_concept",
    property_id: null,
    published: true,
    sort_order: 2,
    created_at: ts,
    updated_at: ts,
    photos: [
      media(
        "demo-2",
        photo("exterior-seabrook.jpg"),
        "exterior",
        "Coastal modern exterior at golden hour with royal palms",
        1,
      ),
      media(
        "demo-2",
        photo("living-seabrook.jpg"),
        "living room",
        "Double-height living room opening to the pool",
        2,
      ),
    ],
  },
  {
    id: "demo-3",
    slug: "banyan-court-estate",
    title: "Banyan Court Estate",
    city: "Delray Beach",
    summary:
      "A tired 90s estate elevated with quiet-luxury finishes and a resort-caliber backyard.",
    scope:
      "Whole-home flip: kitchen and bath remodel, new roof, porcelain-tile living areas, outdoor kitchen.",
    status: "design_concept",
    property_id: null,
    published: true,
    sort_order: 3,
    created_at: ts,
    updated_at: ts,
    photos: [
      media(
        "demo-3",
        photo("pool-banyan.jpg"),
        "backyard",
        "Resort-style pool with sun shelf and outdoor kitchen loggia",
        1,
      ),
      media(
        "demo-3",
        photo("kitchen-banyan.jpg"),
        "kitchen",
        "White kitchen with navy island and brass lantern pendants",
        2,
      ),
    ],
  },
];
