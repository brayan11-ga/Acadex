const path = require('node:path');
const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);
const separator = '[/\\\\]';
const root = __dirname
  .split(path.sep)
  .map((part) => part.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
  .join(separator);

// Expo metadata and local exports can trigger HMR without changing any modules.
const generatedFiles = new RegExp(
  '^' + root + separator + '(?:\\.expo|dist)(?:' + separator + '|$)',
);

config.resolver.blockList = [].concat(config.resolver.blockList ?? [], generatedFiles);

module.exports = config;
