const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

// .mjs ve .cjs uzantılarını desteklemesini sağlıyoruz
config.resolver.sourceExts.push('mjs', 'cjs');

module.exports = config;