// Joins the site's copy (content/profile.mjs) with the career data (content/career.json) into the one object
// the page, README and structured data render from. Pure.

import { reverseChronological } from './dates.mjs';

/** city: avarok-map's projects.json at the pinned commit (build/city.mjs). */
export function compose(copy, career, city) {
  // avarok-map publishes live_stats only once the site answers; until then, no link.
  if (city?.live_stats !== null && !(typeof city?.live_stats === 'string' && city.live_stats.startsWith('https://'))) throw new Error('avarok-map projects.json: live_stats must be an https URL or null');
  const { person } = career;
  return {
    site: copy.site,
    person: {
      name: person.name,
      fullName: person.fullName,
      email: person.email,
      headline: copy.hero.headline,
      eyebrow: copy.hero.eyebrow,
      lede: copy.hero.lede,
      footerTagline: copy.hero.footerTagline,
    },
    links: person.profiles.map(({ label, url, icon }) => ({ label, href: url, icon })),
    identityLinks: person.profiles.filter((p) => p.kind === 'identity').map((p) => p.url),
    experience: { ...copy.sections.experience, roles: reverseChronological(career.experience), patent: career.patent },
    education: { ...copy.sections.education, entries: career.education },
    skills: { ...copy.sections.skills, groups: career.skills.groups, areas: career.skills.areas },
    projects: { ...copy.sections.projects, items: career.projects, liveStats: city.live_stats === null ? null : { label: copy.sections.projects.liveStatsLabel, href: city.live_stats } },
    contact: copy.contact,
  };
}
