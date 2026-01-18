const { Events } = require("discord.js");
const guildConfig = require("../libs/guildConfig.js");

module.exports = {
    name: Events.GuildCreate,
    once: false,
    execute: async (guild) => {
        const client = guild.client;
        client.log(`Joined new guild: ${guild.name} (${guild.id})`);
        guildConfig.initGuild(guild.id);
    }
};
