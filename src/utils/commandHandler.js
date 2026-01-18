const { Collection } = require('discord.js');
const { readdirSync } = require('node:fs');

module.exports = {
  execute: async (client) => {
    client.commands = new Collection();
    client.commandDatas = [];
    client.cooldown = new Collection();

    const commandDir = readdirSync('./src/commands');

    for (const category of commandDir) {
      const commandFiles = readdirSync(`./src/commands/${category}`);

      for (const file of commandFiles) {
        const cmd = require(`../commands/${category}/${file}`);

        if (cmd?.data) {
          client.commands.set(cmd.data.name, cmd);
          client.commandDatas.push(cmd.data.toJSON());
          console.log(`[Command] Loaded: ${cmd.data.name}`);
        }
      }
    }
  }
};
