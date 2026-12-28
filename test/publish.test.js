import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { basename } from 'node:path';
import { publish } from '../scripts/publish-github.mjs';

function github({
  admin = true,
  existing = false,
  conflict = false,
  version = '0.3.0',
  badArchive = false
} = {}) {
  const sha = 'a'.repeat(40);
  const target = 'repos/h7jb/GuildReel';
  const meta = {
    full_name: 'h7jb/GuildReel',
    private: false,
    permissions: { admin },
    topics: ['community']
  };
  const files = [],
    edits = [],
    releases = [];
  const run = (args) => {
    if (args[0] === 'repo') {
      assert.equal(args[1], 'edit');
      edits.push(args);
      meta.homepage = args[args.indexOf('--homepage') + 1];
      meta.description = args[args.indexOf('--description') + 1];
      args.forEach((arg, i) => {
        if (arg === '--add-topic') meta.topics.push(args[i + 1]);
      });
      return;
    }
    if (args[0] === 'release') {
      assert.equal(args[1], 'create');
      assert.equal(args[2], 'v0.3.0');
      assert.equal(args[args.indexOf('--target') + 1], sha);
      releases.push(args);
      for (const path of args.slice(3, 6))
        files.push({ name: basename(path), size: readFileSync(path).length, path });
      assert.deepEqual(
        files.map((f) => f.name),
        ['GuildReel.zip', 'GuildReel.html', 'SHA256SUMS']
      );
      assert.match(
        readFileSync(files[2].path, 'utf8'),
        /^[a-f0-9]{64}  GuildReel.zip\n[a-f0-9]{64}  GuildReel.html\n$/
      );
      existing = true;
      return;
    }
    assert.equal(args[0], 'api');
    assert.ok(args[1].startsWith(target));
    switch (args[1].slice(target.length)) {
      case '':
        return JSON.stringify(meta);
      case '/commits/main':
        return JSON.stringify({ sha });
      case '/contents/package.json?ref=' + sha:
        return JSON.stringify({ name: '@h7jb/guildreel', version });
      case '/releases?per_page=100':
        return existing ? 'v0.3.0\n' : '';
      case '/git/matching-refs/tags/v0.3.0':
        return conflict ? '[{"ref":"refs/tags/v0.3.0","object":{"sha":"other"}}]' : '[]';
      case '/zipball/' + sha:
        return Buffer.from(badArchive ? 'invalid' : 'PK\x03\x04demo');
      case '/contents/docs/index.html?ref=' + sha:
        return Buffer.from('GuildReel · Virtual server');
      case '/releases/tags/v0.3.0':
        return JSON.stringify({ assets: files, html_url: 'https://example.org/mock' });
      default:
        throw Error('Unexpected operation ' + args[1]);
    }
  };
  return { run, files, edits, releases, meta };
}
test('owner tool publishes only remote assets and preserves existing topics on rerun', () => {
  const api = github();
  publish('v0.3.0', api.run, () => {});
  publish('v0.3.0', api.run, () => {});
  assert.equal(api.releases.length, 1);
  assert.equal(api.edits.length, 1);
  assert.equal(api.meta.topics.length, 19);
  assert.equal(new Set(api.meta.topics).size, api.meta.topics.length);
  assert.ok(api.meta.topics.includes('integration-testing'));
  assert.ok(api.meta.topics.includes('community'));
  assert.ok(api.files.every((f) => !existsSync(f.path)));
});
test('metadata-only mode cannot create a release', () => {
  const api = github();
  publish(null, api.run, () => {});
  assert.equal(api.edits.length, 1);
  assert.equal(api.releases.length, 0);
});
test('owner tool fails before writes on wrong role, mismatched version, tag collision or invalid archive', () => {
  for (const options of [
    { admin: false },
    { version: '9.9.9' },
    { conflict: true },
    { badArchive: true }
  ]) {
    const api = github(options);
    assert.throws(() => publish('v0.3.0', api.run, () => {}));
    assert.equal(api.edits.length + api.releases.length, 0);
  }
});
