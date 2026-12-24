// Avarok projects in content/career.json must agree with avarok-map, the single
// source of each project's identity (https://github.com/Avarok-Cybersecurity/avarok-map).
// career.json keeps its own url and repo because ATSGate renders the resume from
// it directly; this check makes a disagreement fail CI instead of drifting.
// cityProblems() is pure; fetchPinnedCity() is the one place that reads the network.
import { createHash } from 'node:crypto';

const norm = (u) => u.replace(/\/+$/, '').toLowerCase();

/** Projects matched by repository; a site avarok-map knows must be the entry's url. */
export function cityProblems(career, city) {
  const byRepo = new Map(city.projects.map((p) => [norm(p.repo), p]));
  const problems = [];
  for (const p of career.projects) {
    const c = p.repo ? byRepo.get(norm(p.repo)) : undefined;
    if (!c) continue;
    if (c.site !== null && (p.url === undefined || norm(p.url) !== norm(c.site))) {
      problems.push(`projects/${p.id}: url ${p.url ?? '(none)'} differs from avarok-map's site ${c.site} for ${c.repo}`);
    }
  }
  return problems;
}

/** The pinned avarok-map projects.json, refused unless its bytes hash to the pin. */
export async function fetchPinnedCity(pin, fetchImpl) {
  if (!/^[0-9a-f]{40}$/.test(pin.commit) || !/^[0-9a-f]{64}$/.test(pin.sha256)) throw new Error('content/city-pin.json needs a full commit and sha256');
  const url = `https://raw.githubusercontent.com/${pin.repo}/${pin.commit}/${pin.path}`;
  const res = await fetchImpl(url);
  if (!res.ok) throw new Error(`${url}: HTTP ${res.status}`);
  const bytes = Buffer.from(await res.arrayBuffer());
  const digest = createHash('sha256').update(bytes).digest('hex');
  if (digest !== pin.sha256) throw new Error(`${url}: sha256 ${digest} is not the pinned ${pin.sha256}`);
  return JSON.parse(bytes.toString('utf8'));
}
