import http from 'node:http';
import { randomBytes } from 'node:crypto';
import { readFileSync, existsSync, realpathSync, statSync } from 'node:fs';
import { join, resolve, basename, relative, isAbsolute, extname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { spawn, execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { createInterface } from 'node:readline';
import { protocol, serialize } from './protocol.js';
import { BOT, GUILD, seedLobby, guildModel } from '../src/guild.js';
const run = promisify(execFile);
const root = fileURLToPath(new URL('../', import.meta.url));
const random = () => randomBytes(24).toString('hex');
const win = process.platform === 'win32';
const ui = readFileSync(join(root, 'docs/index.html'), 'utf8');

const ps =
  'Add-Type -AssemblyName System.Windows.Forms; [Console]::OutputEncoding=[Text.Encoding]::UTF8; $d=New-Object System.Windows.Forms.FolderBrowserDialog; $d.Description="Choose your trusted bot project"; if($d.ShowDialog() -eq "OK"){[Console]::Write($d.SelectedPath)}';
async function folder() {
  try {
    const cmd = win
      ? ['powershell.exe', '-NoProfile', '-STA', '-Command', ps]
      : process.platform === 'darwin'
        ? ['osascript', '-e', 'POSIX path of (choose folder with prompt "Choose your bot project")']
        : [
            'python3',
            '-c',
            'import tkinter as t; from tkinter import filedialog; t.Tk().withdraw(); print(filedialog.askdirectory())'
          ];
    return (await run(cmd[0], cmd.slice(1), { timeout: 120000, windowsHide: true })).stdout.trim();
  } catch {
    throw Error('Folder dialog unavailable. Paste the absolute project path instead.');
  }
}
export function project(dir, entry = '') {
  if (!dir || !isAbsolute(dir) || !statSync(dir).isDirectory())
    throw Error('Enter an absolute folder path');
  const cwd = realpathSync(dir);
  let pkg = {};
  if (existsSync(join(cwd, 'package.json')))
    pkg = JSON.parse(readFileSync(join(cwd, 'package.json'), 'utf8').replace(/^\uFEFF/, ''));
  const candidate = pkg.scripts?.start
    ?.match(
      /^(?:node|tsx|ts-node|nodemon)\s+(?:(?:--enable-source-maps|--no-warnings|--experimental-strip-types)\s+)*(?:"([^"]+)"|'([^']+)'|([^\s]+))$/
    )
    ?.slice(1)
    .find(Boolean);
  const names = entry
    ? [entry]
    : [
        candidate,
        pkg.main,
        ...['js', 'cjs', 'mjs', 'ts', 'cts', 'mts'].flatMap((ext) =>
          ['', 'src/', 'dist/', 'build/'].flatMap((dir) =>
            ['index', 'bot', 'main', 'app', 'client', 'start'].map((base) => dir + base + '.' + ext)
          )
        ),
        'bot.py',
        'main.py',
        'app.py',
        'run.py',
        'src/bot.py'
      ];
  const name = names.find(
    (f) =>
      typeof f === 'string' &&
      /\.(?:[cm]?[jt]s|py)$/i.test(f) &&
      existsSync(resolve(cwd, f)) &&
      statSync(resolve(cwd, f)).isFile()
  );
  if (!name)
    throw Error(
      'No supported entry file. Enter a .js, .cjs, .mjs, .ts or .py file relative to the folder.'
    );
  const file = realpathSync(resolve(cwd, name));
  if (relative(cwd, file).startsWith('..') || isAbsolute(relative(cwd, file)))
    throw Error('Entry must be inside the project');
  if (
    /\.[cm]?ts$/i.test(file) &&
    !process.features.typescript &&
    !process.allowedNodeEnvironmentFlags.has('--experimental-strip-types')
  )
    throw Error(
      'TypeScript entry needs Node.js 22.6+ or compiled JavaScript. Running ' + process.version
    );
  return { cwd, file, py: extname(file).toLowerCase() === '.py', name: basename(cwd) };
}
function launch(spec, api, model) {
  const { file, cwd, py } = spec;
  const token = Buffer.from(model.state.bot.id).toString('base64url') + '.local.simulated';
  const env = {};
  for (const k of [
    'PATH',
    'Path',
    'SystemRoot',
    'SYSTEMROOT',
    'WINDIR',
    'TEMP',
    'TMP',
    'TMPDIR',
    'HOME',
    'USERPROFILE',
    'LOCALAPPDATA',
    'APPDATA',
    'LANG',
    'LC_ALL'
  ])
    if (process.env[k]) env[k] = process.env[k];
  Object.assign(env, {
    GUILDREEL_ENDPOINT: api,
    DISCORD_TOKEN: token,
    BOT_TOKEN: token,
    TOKEN: token,
    DISCORD_BOT_TOKEN: token,
    GUILD_ID: model.state.id,
    CLIENT_ID: model.state.bot.id,
    DISCORD_CLIENT_ID: model.state.bot.id,
    DISCORD_GUILD_ID: model.state.id,
    CHANNEL_ID: model.state.channels.find((c) => c.type === 0)?.id || '',
    PYTHONIOENCODING: 'utf-8',
    PYTHONDONTWRITEBYTECODE: '1',
    NODE_ENV: 'test'
  });
  let executable = process.execPath,
    args = process.allowedNodeEnvironmentFlags.has('--import')
      ? ['--import', pathToFileURL(join(root, 'runtime/node-preload.mjs')).href, file]
      : ['--require', join(root, 'runtime/node-adapter.cjs'), file];
  if (/\.[cm]?ts$/i.test(file) && !process.features.typescript)
    args.unshift('--experimental-strip-types');
  if (py) {
    const venv = ['.venv', 'venv']
      .map((n) => join(cwd, n, win ? 'Scripts/python.exe' : 'bin/python'))
      .find(existsSync);
    executable = venv || (win ? 'python' : 'python3');
    args = ['-u', join(root, 'runtime/python_adapter.py'), file];
  }
  const child = spawn(executable, args, {
    cwd,
    env,
    stdio: ['ignore', 'pipe', 'pipe'],
    windowsHide: true
  });
  for (const out of [child.stdout, child.stderr])
    createInterface({ input: out, crlfDelay: Infinity }).on('line', (line) => {
      if (line.trim())
        model.log(
          line
            .replace(/\/sdk\/[0-9a-f]{48}/gi, '/sdk/[local]')
            .replace(/[A-Za-z0-9_-]{20,}\.[A-Za-z0-9_-]{4,}\.[A-Za-z0-9_-]{15,}/g, '[redacted]')
        );
    });
  return child;
}
// discord.py sends some snowflakes as JSON numbers. Keep their exact decimal digits.
export function decode(text) {
  // Node 18/20 do not pass source text to JSON revivers. Skip quoted strings,
  // decimals and exponents so message text and ordinary numbers stay intact.
  return JSON.parse(
    text.replace(/"(?:[^"\\]|\\.)*"|-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?/g, (part) =>
      /^-?\d{16,}$/.test(part) && !Number.isSafeInteger(Number(part)) ? '"' + part + '"' : part
    )
  );
}
const fileLimit = 8 * 1024 * 1024;
async function read(req, storeFile) {
  const chunks = [];
  let bytes = 0;
  for await (const c of req) {
    if ((bytes += c.length) > (storeFile ? fileLimit + 2 ** 20 : 2 ** 20))
      throw Error('Request too large');
    chunks.push(c);
  }
  if (!bytes) return {};
  const data = Buffer.concat(chunks);
  if (req.headers['content-type']?.includes('multipart/form-data')) {
    const fd = await new Response(data, {
      headers: { 'content-type': req.headers['content-type'] }
    }).formData();
    const body = decode(fd.get('payload_json') || '{}');
    const files = [...fd.values()].filter((f) => typeof f !== 'string');
    if (files.length) {
      if (!storeFile || files.length > 10) throw Error('Unexpected attachments');
      const payload = body.type && body.data ? body.data : body;
      payload.attachments = await Promise.all(files.map(storeFile));
    }
    return body;
  }
  return decode(data.toString());
}
export async function studio({ port = 0 } = {}) {
  let origin = '',
    key = random(),
    apiPath,
    channel,
    child,
    active = null,
    status = 'demo',
    epoch = 0;
  const server = http.createServer(handle);
  await new Promise((ok, fail) => {
    server.once('error', fail);
    server.listen(port, '127.0.0.1', ok);
  });
  origin = 'http://127.0.0.1:' + server.address().port;
  // Random, session-only attachment URLs allow SDK downloads without leaking
  // either the control key or the bot's private API path to message content.
  const files = new Map();
  let storedBytes = 0;
  function fileStore(scope) {
    return async (file) => {
      if (file.size > fileLimit) throw Error('Attachment exceeds 8 MiB');
      const bytes = Buffer.from(await file.arrayBuffer());
      if (scope !== channel) throw Error('Expired session');
      const path = '/files/' + random();
      const type = /^image\/(png|jpeg|webp|gif)$/.test(file.type)
        ? file.type
        : 'application/octet-stream';
      while (storedBytes + bytes.length > 32 * 1024 * 1024 || files.size >= 100) {
        const oldest = files.keys().next().value;
        storedBytes -= files.get(oldest).bytes.length;
        files.delete(oldest);
      }
      storedBytes += bytes.length;
      files.set(path, { bytes, type });
      return {
        id: scope.model.snow(),
        filename: file.name,
        size: bytes.length,
        content_type: type,
        url: origin + path,
        proxy_url: origin + path
      };
    };
  }
  const snapshot = () => ({
    data: channel.model.state,
    status,
    epoch,
    project: active?.name || null
  });
  function stop() {
    if (child) {
      const old = child;
      child = null;
      old.kill();
      setTimeout(() => {
        if (old.exitCode === null && !old.signalCode) old.kill('SIGKILL');
      }, 1200).unref();
    }
    if (channel) {
      channel.close();
      apiPath = null;
      status = 'stopped';
      channel.model.log('Bot stopped');
    }
  }
  function reset(config = {}, spec = null, keepLayout = false) {
    const previous = keepLayout ? channel?.model.state : null;
    const { count, name, botName, guildId, botId } = config;
    for (const id of [botId, guildId])
      if (id && !/^\d{17,19}$/.test(id)) throw Error('Use 17–19 digits for IDs');
    if ((botId || BOT) === (guildId || GUILD)) throw Error('IDs must differ');
    guildModel({ guildId, botId, count: 1 });
    stop();
    files.clear();
    storedBytes = 0;
    epoch++;
    active = spec;
    status = spec ? 'starting' : 'demo';
    const localEpoch = epoch;
    apiPath = '/sdk/' + random();
    channel = protocol(
      { name, count, botName, guildId: guildId || GUILD, botId: botId || BOT },
      origin.replace('http:', 'ws:') + apiPath + '/gateway',
      (online) => {
        if (localEpoch === epoch && child) {
          status = online ? 'online' : 'disconnected';
          channel.model.state.revision++;
        }
      }
    );
    const m = channel.model;
    // Only reuse a layout created inside this running studio, never a client payload.
    if (
      previous &&
      previous.id === m.state.id &&
      previous.bot.id === m.state.bot.id &&
      previous.members.length === m.state.members.length
    ) {
      const old = structuredClone({
        members: previous.members,
        owner_id: previous.owner_id,
        roles: previous.roles,
        profiles: previous.profiles,
        audit: previous.audit,
        bans: previous.bans,
        channels: previous.channels.filter((c) => c.guild_id)
      });
      for (const c of old.channels) c.last_message_id = null;
      old.members.find((x) => x.user.id === m.state.bot.id).user = m.state.bot;
      old.roles.find((r) => r.tags?.bot_id === m.state.bot.id).name = m.state.bot.username;
      Object.assign(m.state, old);
      m.log('Reused virtual members, bans, roles and channels.');
    }
    if (!spec) {
      seedLobby(m);
      return;
    }
    m.log('Starting ' + basename(spec.file));
    const proc = launch(spec, origin + apiPath + '/api', m);
    child = proc;
    proc.once('error', (err) => m.log(err.message));
    proc.once('close', (code) => {
      if (child === proc) {
        child = null;
        status = 'exited';
        m.log('Process exited (' + code + '). Check dependencies and your entry file.');
      }
    });
  }
  reset();
  server.on('upgrade', (req, socket, head) => {
    if (
      req.headers.host !== new URL(origin).host ||
      req.headers.origin ||
      !apiPath ||
      !child ||
      req.url.split('?')[0].replace(/\/$/, '') !== apiPath + '/gateway'
    )
      return socket.destroy();
    const ws = channel.server;
    ws.handleUpgrade(req, socket, head, (s) => ws.emit('connection', s, req));
  });
  async function handle(req, res) {
    const reply = (code, data, version) => {
      res.writeHead(code, {
        'Content-Type': code === 204 ? 'text/plain' : 'application/json',
        'Cache-Control': 'no-store',
        'X-Content-Type-Options': 'nosniff'
      });
      res.end(data === undefined ? '' : serialize(data, version));
    };
    let rest = false;
    try {
      if (
        req.headers.host !== new URL(origin).host ||
        (req.headers.origin && req.headers.origin !== origin)
      )
        return reply(403, { message: 'Forbidden' });
      const url = new URL(req.url, origin);
      if (req.method === 'GET' && files.has(url.pathname)) {
        const { bytes, type } = files.get(url.pathname);
        res.writeHead(200, {
          'Content-Type': type,
          'Cache-Control': 'no-store',
          'X-Content-Type-Options': 'nosniff',
          'Content-Security-Policy': "default-src 'none'; sandbox",
          'Content-Disposition': type.startsWith('image/') ? 'inline' : 'attachment'
        });
        return res.end(bytes);
      }
      if (req.method === 'GET' && ['/', '/index.html', '/reels.html'].includes(url.pathname)) {
        res.writeHead(200, {
          'Content-Type': 'text/html; charset=utf-8',
          'Cache-Control': 'no-store',
          'Referrer-Policy': 'no-referrer',
          'Content-Security-Policy':
            "default-src 'none'; script-src 'unsafe-inline'; img-src 'self' data:; style-src 'unsafe-inline'; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'"
        });
        return res.end(
          url.pathname === '/reels.html' ? readFileSync(join(root, 'docs/reels.html')) : ui
        );
      }
      if (apiPath && child && url.pathname.startsWith(apiPath + '/api/')) {
        rest = true;
        const scope = channel;
        const body = await read(req, fileStore(scope));
        if (scope !== channel) return reply(409, { message: 'Expired' });
        const raw = url.pathname.slice(apiPath.length + 5);
        const version = Number(raw.match(/^v(\d+)\//)?.[1]);
        const route = raw.replace(/^v\d+\//, '');
        const data = scope.rest(req.method, route, body, url.searchParams);
        return reply(data === undefined ? 204 : 200, data, version);
      }
      if (req.method !== 'POST' || req.headers['x-guildreel'] !== key)
        return reply(403, { message: 'Open the URL printed by GuildReel.' });
      const b = await read(req, url.pathname === '/input' ? fileStore(channel) : null);
      switch (url.pathname) {
        case '/snapshot':
          if (b.since === epoch + ':' + channel.model.state.revision) return reply(204);
          break;
        case '/folder':
          return reply(200, { folder: await folder() });
        case '/start':
          if (b.trusted !== true) throw Error('Confirm you trust this project');
          reset(b.config, project(b.dir, b.entry), b.keepLayout === true);
          break;
        case '/restart':
          if (!active) throw Error('No project selected');
          reset(b.config, active, b.keepLayout === true);
          break;
        case '/stop':
          stop();
          break;
        case '/demo':
          reset(b.config);
          break;
        case '/input':
          if (b.epoch !== epoch) throw Error('Session changed. Please retry.');
          channel.model.input({ ...b.action, attachments: b.attachments }, status === 'demo');
          break;
        default:
          return reply(404, { message: 'Unknown route' });
      }
      return reply(200, snapshot());
    } catch (err) {
      if (rest) channel.model.log(err.message);
      return reply(400, { message: err.message, code: 50035 });
    }
  }
  return {
    origin,
    key,
    url: origin + '/#' + key,
    close() {
      stop();
      server.closeAllConnections();
      server.close();
    }
  };
}
export async function main() {
  const host = await studio();
  console.log(
    'GuildReel • local only\n' + host.url + '\nKeep this URL private. Press Ctrl+C to stop.'
  );
  if (!process.argv.includes('--no-open')) {
    const [cmd, ...args] = win
      ? ['rundll32.exe', 'url.dll,FileProtocolHandler', host.url]
      : [process.platform === 'darwin' ? 'open' : 'xdg-open', host.url];
    spawn(cmd, args, { stdio: 'ignore' }).on('error', () =>
      console.log('Open the URL above in your browser.')
    );
  }
  for (const signal of ['SIGINT', 'SIGTERM']) process.once(signal, () => host.close());
}
