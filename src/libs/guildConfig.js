const fs = require('node:fs');
const path = require('node:path');

const guildDataDir = path.join(__dirname, '../guild-data');

const defaultConfig = {
    locale: 'en-US',
    settings: {
        djRole: null,
    }
};

const configCache = new Map();

function ensureDataDir() {
    if (!fs.existsSync(guildDataDir)) {
        fs.mkdirSync(guildDataDir, { recursive: true });
        console.log('[GuildConfig] Created guild-data directory');
    }
}

function getConfigPath(guildId) {
    return path.join(guildDataDir, `${guildId}.json`);
}

function loadConfig(guildId) {
    if (configCache.has(guildId)) {
        return configCache.get(guildId);
    }

    const configPath = getConfigPath(guildId);

    if (fs.existsSync(configPath)) {
        try {
            const data = fs.readFileSync(configPath, 'utf-8');
            const config = JSON.parse(data);
            configCache.set(guildId, config);
            return config;
        } catch (error) {
            console.error(`[GuildConfig] Error loading config for ${guildId}:`, error);
        }
    }

    return { ...defaultConfig };
}

function saveConfig(guildId, config) {
    ensureDataDir();
    const configPath = getConfigPath(guildId);

    try {
        fs.writeFileSync(configPath, JSON.stringify(config, null, 2), 'utf-8');
        configCache.set(guildId, config);
        return true;
    } catch (error) {
        console.error(`[GuildConfig] Error saving config for ${guildId}:`, error);
        return false;
    }
}

function get(guildId, key) {
    const config = loadConfig(guildId);
    const keys = key.split('.');
    let value = config;

    for (const k of keys) {
        value = value?.[k];
    }

    return value;
}

function set(guildId, key, value) {
    const config = loadConfig(guildId);
    const keys = key.split('.');
    let current = config;

    for (let i = 0; i < keys.length - 1; i++) {
        if (current[keys[i]] === undefined) {
            current[keys[i]] = {};
        }
        current = current[keys[i]];
    }

    current[keys[keys.length - 1]] = value;

    return saveConfig(guildId, config);
}

function initGuild(guildId) {
    ensureDataDir();
    const configPath = getConfigPath(guildId);

    if (!fs.existsSync(configPath)) {
        saveConfig(guildId, { ...defaultConfig });
        console.log(`[GuildConfig] Initialized config for guild ${guildId}`);
    }
}

function initAllGuilds(client) {
    ensureDataDir();
    
    for (const [guildId] of client.guilds.cache) {
        initGuild(guildId);
    }
    
    console.log(`[GuildConfig] Initialized ${client.guilds.cache.size} guild configs`);
}

module.exports = {
    loadConfig,
    saveConfig,
    get,
    set,
    initGuild,
    initAllGuilds,
    ensureDataDir,
    defaultConfig
};
