#!/usr/bin/env node
// Adds Native Surface to the app build when capacitor.config sets plugins.AdMobPlus.nativeSurface to true.
const fs = require('node:fs');
const path = require('node:path');
const hook = require('@capgo/capacitor-native-surface/scripts/capacitor-hook.cjs');

const options = {
  pluginRoot: path.resolve(__dirname, '..'),
  pluginName: 'AdMobPlus',
  configKey: 'AdMobPlus',
};

function atLeast(version, minimum) {
  const a = version.split('.').map((part) => parseInt(part, 10) || 0);
  const b = minimum.split('.').map(Number);
  for (let i = 0; i < b.length; i++) {
    if ((a[i] || 0) !== b[i]) return (a[i] || 0) > b[i];
  }
  return true;
}

function installedVersion(id, rootDir) {
  try {
    return JSON.parse(fs.readFileSync(require.resolve(`${id}/package.json`, { paths: [rootDir] }), 'utf8')).version;
  } catch {
    return null;
  }
}

function dependsDirectly(id, rootDir) {
  try {
    const pkg = JSON.parse(fs.readFileSync(path.join(rootDir, 'package.json'), 'utf8'));
    return Boolean(pkg.dependencies?.[id] || pkg.devDependencies?.[id]);
  } catch {
    return false;
  }
}

/** Stops the sync with a clear message for setups that would otherwise fail later in the native build. */
function checkRequirements() {
  // Checked even when the option is off: the Capacitor CLI still wires a direct install into the Android build.
  const rootDir = process.env.CAPACITOR_ROOT_DIR || process.cwd();
  // A direct app install is what the Capacitor CLI wires in, and versions before 9.1.0 lack ensureRegistered.
  const surface = dependsDirectly('@capgo/capacitor-native-surface', rootDir)
    ? installedVersion('@capgo/capacitor-native-surface', rootDir)
    : null;
  if (surface && !atLeast(surface, '9.1.0')) {
    throw new Error(`The app installs @capgo/capacitor-native-surface ${surface}. Remove it (this plugin brings the version it needs), or upgrade it to 9.1.0 or later if your own code imports it.`);
  }
}

try {
  checkRequirements();
  hook.runCli(options);
} catch (error) {
  console.error(`[${options.pluginName}] ${error.message}`);
  process.exitCode = 1;
}
