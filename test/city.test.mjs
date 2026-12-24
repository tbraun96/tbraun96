import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { test } from 'node:test';
import { cityProblems, fetchPinnedCity } from '../build/city.mjs';

const city = { projects: [
  { repo: 'https://github.com/o/a', site: 'https://a.example/' },
  { repo: 'https://github.com/o/b', site: null },
] };

test('a matching url passes, ignoring case and a trailing slash', () => {
  assert.deepEqual(cityProblems({ projects: [{ id: 'a', repo: 'https://github.com/O/A', url: 'https://a.example' }] }, city), []);
});

test('a url that differs from the site avarok-map knows fails', () => {
  const problems = cityProblems({ projects: [{ id: 'a', repo: 'https://github.com/o/a', url: 'https://old.example' }] }, city);
  assert.match(problems[0], /projects\/a: url https:\/\/old\.example differs/);
  assert.equal(cityProblems({ projects: [{ id: 'a', repo: 'https://github.com/o/a' }] }, city).length, 1, 'a missing url fails too');
});

test('projects avarok-map does not list, or lists without a site, are not checked', () => {
  assert.deepEqual(cityProblems({ projects: [{ id: 'b', repo: 'https://github.com/o/b', url: 'https://x' }, { id: 'z', repo: 'https://github.com/o/z', url: 'https://y' }, { id: 'n' }] }, city), []);
});

test('the pinned file is refused unless its bytes hash to the pin', async () => {
  const body = JSON.stringify(city);
  const sha256 = createHash('sha256').update(body).digest('hex');
  const pin = { repo: 'o/m', commit: 'a'.repeat(40), path: 'data/projects.json', sha256 };
  const ok = async (url) => {
    assert.equal(url, `https://raw.githubusercontent.com/o/m/${'a'.repeat(40)}/data/projects.json`);
    return new Response(body);
  };
  assert.deepEqual(await fetchPinnedCity(pin, ok), city);
  await assert.rejects(fetchPinnedCity({ ...pin, sha256: 'b'.repeat(64) }, ok), /not the pinned/);
  await assert.rejects(fetchPinnedCity({ ...pin, commit: 'main' }, ok), /full commit/);
  await assert.rejects(fetchPinnedCity(pin, async () => new Response('', { status: 404 })), /HTTP 404/);
});
