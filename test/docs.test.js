import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';

const root = new URL('../', import.meta.url);
const read = (path) => readFileSync(new URL(path, root), 'utf8');
const pkg = JSON.parse(read('package.json'));

test('both guides link to shipped files, the same server and the same downloads', () => {
  const invite = read('README.md').match(/https:\/\/discord\.gg\/[\w-]+/)[0];
  for (const name of ['README.md', 'README.ar.md']) {
    const guide = read(name);
    assert.ok(guide.includes('releases/latest/download/GuildReel.zip'));
    for (const [, url] of guide.matchAll(/(?:\]\(|href="|src=")([^")\s]+)/g)) {
      if (url.startsWith('#') || url.startsWith('https://')) continue;
      assert.ok(existsSync(new URL(url.split('#')[0], root)), name + ' links to ' + url);
    }
  }
  for (const name of [
    'README.md',
    'README.ar.md',
    'SECURITY.md',
    'CODE_OF_CONDUCT.md',
    '.github/ISSUE_TEMPLATE/config.yml',
    'docs/index.html',
    'docs/reels.html'
  ]) {
    const links = read(name).match(/https:\/\/discord\.gg\/[\w-]+/g);
    assert.deepEqual([...new Set(links)], [invite], name);
  }
});

test('release version and public preview links match the shipped files', () => {
  assert.equal(JSON.parse(read('package-lock.json')).version, pkg.version);
  assert.ok(read('CITATION.cff').includes('version: "' + pkg.version + '"'));
  assert.ok(read('CHANGELOG.md').includes('/releases/tag/v' + pkg.version));
  assert.ok(read('docs/reels.html').includes('GuildReel v' + pkg.version));
  for (const name of ['index.html', 'reels.html']) {
    const page = read('docs/' + name);
    const url = pkg.homepage + (name === 'index.html' ? '' : name);
    assert.ok(page.includes('rel="canonical" href="' + url + '"'));
    assert.ok(read('docs/sitemap.xml').includes('<loc>' + url + '</loc>'));
    assert.ok(page.includes('property="og:image" content="' + pkg.homepage + 'social.png"'));
  }
  assert.ok(existsSync(new URL('docs/social.png', root)));
});
