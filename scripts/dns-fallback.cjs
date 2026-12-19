/**
 * Dev-only DNS fallback, preloaded via NODE_OPTIONS for Amplify CLI commands.
 *
 * Some local routers intermittently fail to resolve regional AWS endpoints
 * (ENOTFOUND). This patches dns.lookup so that, only when the system resolver
 * fails, the hostname is retried against public resolvers. Nothing on the
 * machine is changed; it only affects processes started by the npm script.
 */
const dns = require("node:dns");

const FALLBACK_SERVERS = ["1.1.1.1", "8.8.8.8"];
const RETRYABLE = new Set(["ENOTFOUND", "EAI_AGAIN", "ESERVFAIL", "ETIMEOUT"]);

const originalLookup = dns.lookup;
const resolver = new dns.Resolver();
resolver.setServers(FALLBACK_SERVERS);

function fallbackLookup(hostname, options, callback) {
  const family = options.family === 6 ? 6 : 4;
  const resolve = family === 6 ? resolver.resolve6 : resolver.resolve4;

  resolve.call(resolver, hostname, (err, addresses) => {
    if (err || !addresses || addresses.length === 0) {
      return callback(err || Object.assign(new Error(`ENOTFOUND ${hostname}`), { code: "ENOTFOUND" }));
    }
    if (options.all) {
      return callback(null, addresses.map((address) => ({ address, family })));
    }
    callback(null, addresses[0], family);
  });
}

dns.lookup = function patchedLookup(hostname, options, callback) {
  if (typeof options === "function") {
    callback = options;
    options = {};
  } else if (typeof options === "number") {
    options = { family: options };
  } else {
    options = options || {};
  }

  originalLookup.call(dns, hostname, options, (err, address, family) => {
    if (err && RETRYABLE.has(err.code)) {
      return fallbackLookup(hostname, options, callback);
    }
    callback(err, address, family);
  });
};
