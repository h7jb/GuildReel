// Loaded only inside the selected bot process. No token is required.
const { createRequire } = require('node:module');
const { resolve } = require('node:path');
const net = require('node:net');
const api = process.env.GUILDREEL_ENDPOINT;
const target = new URL(api);
const fromBot = createRequire(resolve(process.argv[1]));
const token = process.env.DISCORD_TOKEN;
const connect = net.Socket.prototype.connect;
// Best effort only. A trusted project can always start native code.
net.Socket.prototype.connect = function (...args) {
  const opts = Array.isArray(args[0]) ? args[0][0] : args[0];
  if (
    typeof opts !== 'object' ||
    opts.host !== '127.0.0.1' ||
    Number(opts.port) !== Number(target.port)
  )
    throw new Error('GuildReel: external TCP connections are disabled');
  return connect.apply(this, args);
};
const sdk = fromBot('discord.js');
if (!sdk.version.startsWith('14.')) throw Error('Expected discord.js 14.x');
function configure(REST) {
  if (!REST || REST.prototype.__guildreel) return;
  const queue = REST.prototype.queueRequest;
  const set = REST.prototype.setToken;
  REST.prototype.setToken = function () {
    return set.call(this, token);
  };
  REST.prototype.queueRequest = function (req) {
    this.options.api = api;
    return queue.call(this, req);
  };
  Object.defineProperty(REST.prototype, '__guildreel', { value: true });
}
configure(sdk.REST);
configure(createRequire(fromBot.resolve('discord.js'))('@discordjs/rest').REST);
try {
  configure(fromBot('@discordjs/rest').REST);
} catch {}
const login = sdk.Client.prototype.login;
sdk.Client.prototype.login = function () {
  this.rest.options.api = api;
  return login.call(this, token);
};
console.log('Using discord.js ' + sdk.version + ' • local transport');
