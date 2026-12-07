import published from "../data/legacy-section-headings-v3.65.0.json";
import { LEGACY_DOC_PAGES } from "./legacy-docs-map";

const deployment = "https://6a40eb67.dewee-docs.pages.dev";
const pages: Record<string, { title: string; headings: Record<string, string> }> = published;

export interface ArchiveLink {
  page: string;
  heading: string;
  /** Link text: the page and its section, or the title once when the section is the page's own title. */
  label: string;
  href: string;
}

export function archivedSections(path: string, existingIds: Iterable<string> = []) {
  const existing = new Set(existingIds);
  const byId = new Map<string, ArchiveLink[]>();
  for (const route of LEGACY_DOC_PAGES) {
    if (route.to !== path || !pages[route.from]) continue;
    const page = pages[route.from];
    for (const [id, heading] of Object.entries(page.headings)) {
      if (existing.has(id)) continue;
      const links = byId.get(id) ?? [];
      links.push({ page: page.title, heading, label: heading === page.title ? heading : page.title + " · " + heading, href: deployment + route.from.replace(/\/$/, "") + "/#" + encodeURIComponent(id) });
      byId.set(id, links);
    }
  }
  return byId;
}
