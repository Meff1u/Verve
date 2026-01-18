const { Events } = require("discord.js");
const guildConfig = require("../libs/guildConfig.js");

module.exports = {
    name: Events.ClientReady,
    once: true,
    execute: async (client) => {
        client.log(`${client.user.tag} wants to play some music!`);

        // Initialize guild configs
        guildConfig.initAllGuilds(client);

        // Register slash commands
        client.registerSlashCommands();
    }
}