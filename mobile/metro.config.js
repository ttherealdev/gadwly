// Metro config: lets the app import the pure-TS modules shared with the web
// app (../src/shared — prayer engine, planner math) without duplicating them.
const path = require("path");
const { getDefaultConfig } = require("expo/metro-config");

const projectRoot = __dirname;
const sharedDir = path.resolve(projectRoot, "../src/shared");

const config = getDefaultConfig(projectRoot);

config.watchFolders = [...(config.watchFolders ?? []), sharedDir];
// Shared files import packages like `adhan`; resolve them from the app's own
// node_modules (the repo root has none on EAS build machines).
config.resolver.extraNodeModules = new Proxy(
  {},
  { get: (_t, name) => path.join(projectRoot, "node_modules", String(name)) },
);
config.resolver.nodeModulesPaths = [path.join(projectRoot, "node_modules")];

module.exports = config;
