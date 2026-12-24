// npm run check:city: content/career.json against avarok-map's projects.json at
// the commit pinned in content/city-pin.json.
import { readFile } from 'node:fs/promises';
import { loadCareer } from './career.mjs';
import { cityProblems, fetchPinnedCity } from './city.mjs';

const pin = JSON.parse(await readFile(new URL('../content/city-pin.json', import.meta.url), 'utf8'));
const city = await fetchPinnedCity(pin, fetch);
const problems = cityProblems(await loadCareer(), city);
if (problems.length > 0) {
  console.error(`content/career.json disagrees with avarok-map@${pin.commit.slice(0, 12)}:\n  - ${problems.join('\n  - ')}`);
  process.exit(1);
}
console.log(`career.json agrees with avarok-map@${pin.commit.slice(0, 12)} (${city.projects.length} projects)`);
