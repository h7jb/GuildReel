// Owner-only utility. No local project files are read or uploaded.
import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

const repo = 'h7jb/GuildReel';
const home = 'https://h7jb.github.io/GuildReel/';
const description =
  'Test Discord bots locally with JavaScript or Python. Switch virtual members, check private tickets and permissions, and replay scenarios without a real bot token.';
const topics = [
  'discord',
  'discord-bot',
  'discordjs',
  'discord-py',
  'pycord',
  'nextcord',
  'disnake',
  'discord-simulator',
  'bot-testing',
  'mock-server',
  'developer-tools',
  'javascript',
  'python',
  'nodejs',
  'testing',
  'integration-testing',
  'discord-bot-development',
  'test-automation'
];
const repoUrl = 'https://github.com/' + repo;

function cli(args, interactive = false) {
  const result = spawnSync('gh', args, {
    env: { ...process.env, GH_HOST: 'github.com', GH_NO_UPDATE_NOTIFIER: '1' },
    stdio: interactive ? 'inherit' : ['ignore', 'pipe', 'pipe'],
    maxBuffer: 64 * 1024 * 1024
  });
  if (result.error?.code === 'ENOENT') {
    throw Error('Install GitHub CLI from https://cli.github.com/ and reopen the terminal.');
  }
  if (result.error) throw result.error;
  if (result.status !== 0) throw Error(result.stderr?.toString().trim() || 'GitHub CLI stopped.');
  return result.stdout;
}

export function publish(tag, run = cli, log = console.log) {
  const api = (path, ...args) => run(['api', 'repos/' + repo + path, ...args]);
  const read = (path) => JSON.parse(api(path).toString());
  const raw = (path, sha) =>
    api('/contents/' + path + '?ref=' + sha, '-H', 'Accept: application/vnd.github.raw+json');
  const metadata = read('');
  if (metadata.full_name !== repo || metadata.private || !metadata.permissions?.admin) {
    throw Error(
      'Expected administrator access to the public ' + repo + ' repository. Check gh auth status.'
    );
  }
  const missing = topics.filter((t) => !metadata.topics.includes(t));
  const edit = missing.length || metadata.homepage !== home || metadata.description !== description;
  if (new Set([...metadata.topics, ...topics]).size > 20)
    throw Error('Too many combined topics. Existing topics were kept.');
  if (tag) {
    if (!/^v\d+\.\d+\.\d+$/.test(tag)) throw Error('Expected a release tag such as v0.3.0.');
    const { sha } = read('/commits/main');
    if (!/^[a-f0-9]{40}$/.test(sha)) throw Error('Could not identify the main commit.');
    const pkg = JSON.parse(raw('package.json', sha).toString());
    if (pkg.name !== '@h7jb/guildreel' || 'v' + pkg.version !== tag)
      throw Error('Requested tag does not match package.json on main.');
    const releases = api('/releases?per_page=100', '--paginate', '--jq', '.[].tag_name')
      .toString()
      .split(/\r?\n/);
    if (releases.includes(tag)) {
      log('Release or draft already exists, leaving it unchanged: ' + tag);
    } else {
      const ref = read('/git/matching-refs/tags/' + tag).find((r) => r.ref === 'refs/tags/' + tag);
      if (ref && ref.object.sha !== sha)
        throw Error('The existing tag points elsewhere. It was not moved.');
      const files = {
        'GuildReel.zip': api('/zipball/' + sha),
        'GuildReel.html': raw('docs/index.html', sha)
      };
      if (
        files['GuildReel.zip'].readUInt32LE(0) !== 0x04034b50 ||
        !files['GuildReel.html'].toString().includes('GuildReel · Virtual server')
      )
        throw Error('Invalid GitHub release files.');
      const sums = Object.entries(files)
        .map(
          ([name, bytes]) => createHash('sha256').update(bytes).digest('hex') + '  ' + name + '\n'
        )
        .join('');
      files.SHA256SUMS = Buffer.from(sums);
      const temp = mkdtempSync(join(tmpdir(), 'guildreel-release-'));
      try {
        const paths = Object.entries(files).map(([name, bytes]) => {
          const file = join(temp, name);
          writeFileSync(file, bytes, { flag: 'wx' });
          return file;
        });
        const notes = [
          'Run one trusted Discord bot on your computer and test commands as different virtual members.',
          '**Windows** — Extract GuildReel.zip, install Node.js 24 and open Start-GuildReel.cmd. Use a trusted bot copy without real credentials.',
          '**Browser** — GuildReel.html runs the built-in demo. [Try it online](' + home + ').',
          'SDK support is partial. See [tested features](' +
            repoUrl +
            '/blob/' +
            tag +
            '/docs/compatibility.md) and the [Arabic guide](' +
            repoUrl +
            '/blob/' +
            tag +
            '/README.ar.md).'
        ].join('\n\n');
        run([
          'release',
          'create',
          tag,
          ...paths,
          '--repo',
          repo,
          '--target',
          sha,
          '--title',
          'GuildReel ' + tag,
          '--notes',
          notes
        ]);
        const release = read('/releases/tags/' + tag);
        if (
          release.draft ||
          !Object.keys(files).every((n) =>
            release.assets.some((a) => a.name === n && a.size === files[n].length)
          )
        ) {
          throw Error('Check the uploaded files on GitHub. The release was not replaced.');
        }
        log('Published ' + release.html_url);
      } finally {
        rmSync(temp, { recursive: true, force: true });
      }
    }
  }
  if (edit) {
    run([
      'repo',
      'edit',
      repo,
      '--homepage',
      home,
      '--description',
      description,
      ...missing.flatMap((t) => ['--add-topic', t])
    ]);
  }
  const updated = read('');
  if (
    updated.homepage !== home ||
    updated.description !== description ||
    !topics.every((t) => updated.topics.includes(t))
  ) {
    throw Error('Could not verify repository details. Check About on GitHub.');
  }
  log('Verified description, homepage and ' + topics.length + ' topics. ' + repoUrl);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    const arg = process.argv[2];
    if (arg !== '--metadata-only' && !/^v\d+\.\d+\.\d+$/.test(arg || '')) {
      throw Error('Owner usage: node scripts/publish-github.mjs v0.3.0 or --metadata-only');
    }
    cli(['--version']);
    try {
      cli(['auth', 'status', '--hostname', 'github.com']);
    } catch {
      cli(['auth', 'login', '--hostname', 'github.com', '--web'], true);
    }
    const login = cli(['api', 'user', '--jq', '.login']).toString().trim();
    if (login.toLowerCase() !== 'h7jb')
      throw Error('Use your h7jb account. Check gh auth status to select it.');
    publish(arg === '--metadata-only' ? null : arg);
  } catch (e) {
    console.error(e.message);
    process.exitCode = 1;
  }
}
