const { readdirSync } = require('node:fs');
const path = require('node:path');
const guildConfig = require('./guildConfig.js');

const locales = new Map();

const localeDir = path.join(__dirname, '../locale');
const localeFiles = readdirSync(localeDir).filter(file => file.endsWith('.json'));

for (const file of localeFiles) {
    const localeName = file.replace('.json', '');
    const localeData = require(`../locale/${file}`);
    locales.set(localeName, localeData);
}

const availableLocales = [...locales.keys()];

const defaultLocale = 'en-US';

function t(guildId, key) {
    const locale = guildConfig.get(guildId, 'locale') || defaultLocale;
    const localeData = locales.get(locale) || locales.get(defaultLocale);
    
    const keys = key.split('.');
    let value = localeData;
    
    for (const k of keys) {
        value = value?.[k];
    }
    
    if (value === undefined) {
        value = locales.get(defaultLocale);
        for (const k of keys) {
            value = value?.[k];
        }
    }
    
    return value ?? key;
}

function setLocale(guildId, locale) {
    if (!availableLocales.includes(locale)) {
        return false;
    }
    return guildConfig.set(guildId, 'locale', locale);
}

function getLocale(guildId) {
    return guildConfig.get(guildId, 'locale') || defaultLocale;
}

function tForLocale(localeCode, key) {
    const localeData = locales.get(localeCode) || locales.get(defaultLocale);
    
    const keys = key.split('.');
    let value = localeData;
    
    for (const k of keys) {
        value = value?.[k];
    }
    
    return value ?? key;
}

module.exports = {
    t,
    tForLocale,
    setLocale,
    getLocale,
    availableLocales,
    defaultLocale
};
