// Preloaded only in the bot. Keep the project's SDK, event handlers and caches.
const { createRequire, syncBuiltinESMExports } = require('node:module');
const { resolve, dirname } = require('node:path');
const { pathToFileURL } = require('node:url');
const net = require('node:net');
const http = require('node:http');
const https = require('node:https');
const { urlToHttpOptions } = require('node:url');
const api = process.env.GUILDREEL_ENDPOINT;
const target = new URL(api);
const fromBot = createRequire(resolve(process.argv[1]));
const token = process.env.DISCORD_TOKEN;
const connect = net.Socket.prototype.connect;
// Best effort only. A trusted project can always start native code.
net.Socket.prototype.connect = function (...args) {
  const opts = Array.isArray(args[0]) ? args[0][0] : args[0];
  if (opts?.host !== '127.0.0.1' || Number(opts.port) !== Number(target.port))
    throw new Error('GuildReel: external TCP connections are disabled');
  return connect.apply(this, args);
};

// Older discord.js and Eris use https.Agent even when their API base is changed.
// Translate only Discord REST requests, before the TLS agent opens a socket.
const discordAPI = (host, path) =>
  /^(?:(?:canary|ptb)\.)?discord(?:app)?\.com(?::443)?$/i.test(host) && /^\/api\//.test(path);
const request = https.request;
https.request = function (...args) {
  const [first, second] = args;
  const opts =
    typeof first === 'string' || first instanceof URL
      ? { ...urlToHttpOptions(new URL(first)), ...(typeof second === 'object' ? second : {}) }
      : first;
  if (!discordAPI(opts?.hostname || opts?.host, opts?.path)) return request.apply(this, args);
  const headers = { ...opts.headers };
  for (const name of Object.keys(headers)) {
    if (/^(host|authorization|cookie)$/i.test(name)) delete headers[name];
  }
  return http.request(
    {
      hostname: target.hostname,
      port: target.port,
      method: opts.method,
      path: target.pathname + opts.path.slice(4),
      headers: { ...headers, Authorization: 'Bot ' + token },
      signal: opts.signal,
      timeout: opts.timeout
    },
    args.find((a) => typeof a === 'function')
  );
};
syncBuiltinESMExports();

// Native fetch is used by Oceanic and by bots registering commands directly.
const fetch = globalThis.fetch;
if (fetch)
  globalThis.fetch = function (input, init) {
    const url = new URL(input instanceof Request ? input.url : input);
    if (!discordAPI(url.host, url.pathname)) return fetch(input, init);
    const req = new Request(input, init);
    const headers = new Headers(req.headers);
    for (const name of ['host', 'cookie']) headers.delete(name);
    headers.set('Authorization', 'Bot ' + token);
    return fetch(api + url.pathname.slice(4) + url.search, {
      method: req.method,
      headers,
      body: req.body,
      duplex: 'half',
      signal: req.signal
    });
  };

const patched = new Set();
const imports = new Set();
function configure(REST) {
  const proto = REST?.prototype;
  const method = proto?.queueRequest ? 'queueRequest' : 'raw';
  if (!proto?.[method] || patched.has(proto)) return;
  patched.add(proto);
  const queue = proto[method];
  const set = proto.setToken;
  if (set)
    proto.setToken = function () {
      return set.call(this, token);
    };
  proto[method] = function (...args) {
    (this.requestManager || this).options.api = api;
    return queue.apply(this, args);
  };
}
function locate(load, name) {
  try {
    return load.resolve(name);
  } catch (e) {
    if (e.code !== 'MODULE_NOT_FOUND') throw e;
  }
}
// Some releases ship independent classes for "require" and "import".
// Configure both before the bot can submit its first command registration.
function configureRest(load) {
  const path = locate(load, '@discordjs/rest');
  if (!path) return;
  configure(load('@discordjs/rest').REST);
  const root = resolve(dirname(path), '..');
  const pkg = resolve(root, 'package.json');
  if (!existsSync(pkg)) return;
  const entry = JSON.parse(readFileSync(pkg, 'utf8')).exports?.['.'];
  const condition = entry?.node?.import ?? entry?.import;
  const file = condition?.default || condition;
  if (typeof file === 'string' && file.startsWith('./') && resolve(root, file) !== path)
    imports.add(pathToFileURL(resolve(root, file)).href);
}
const { existsSync, readFileSync } = require('node:fs');
const manifest = existsSync('package.json')
  ? JSON.parse(readFileSync('package.json', 'utf8').replace(/^\uFEFF/, ''))
  : {};
const dependencies = { ...manifest.devDependencies, ...manifest.dependencies };
const alternative = ['eris', 'oceanic.js', '@discordjs/core', '@discordjs/rest'].find(
  (n) => dependencies[n]
);
const entry = (!alternative || dependencies['discord.js']) && locate(fromBot, 'discord.js');
console.log('Node ' + process.version + ' • local transport');
if (entry) {
  const sdk = fromBot('discord.js');
  const client = sdk.Client?.prototype;
  const login = client?.login;
  if (login)
    client.login = function () {
      const manager = this.rest?.requestManager || this.rest;
      if (manager?.options) manager.options.api = api;
      if (this.options?.ws && 'compress' in this.options.ws) this.options.ws.compress = false;
      return login.call(this, token);
    };
  configure(sdk.REST);
  const nested = createRequire(entry);
  if (sdk.REST || Number.parseInt(sdk.version, 10) >= 14) configureRest(nested);
  console.log('Using discord.js ' + (sdk.version || '(unversioned)'));
} else {
  console.log(
    'Using ' +
      (alternative ||
        'generic Discord REST transport. Check the bot folder and installed dependencies if login fails.')
  );
}
if (dependencies['@discordjs/rest'] || dependencies['@discordjs/core']) configureRest(fromBot);
module.exports = { configure, imports };
