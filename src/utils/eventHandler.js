const { readdirSync } = require('node:fs');

module.exports = {
  execute: async (client) => {
    const eventFiles = readdirSync('./src/events');

    for (const file of eventFiles) {
      const event = require(`../events/${file}`);

      if (event.once) {
        client.once(event.name, (...args) => event.execute(...args));
      } else {
        client.on(event.name, (...args) => event.execute(...args));
      }
      console.log(`[Event] Loaded: ${event.name}`);
    }

    process.on('unhandledRejection', (e) => {
      console.log(e);
      client.sendTrackback(e);
    });
    process.on('uncaughtException', (e) => {
      console.log(e);
      client.sendTrackback(e);
    });
    process.on('uncaughtExceptionMonitor', (e) => {
      console.log(e);
      client.sendTrackback(e);
    });
  }
};
