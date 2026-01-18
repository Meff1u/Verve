const { Events } = require("discord.js");
const { t } = require("../libs/locale.js");

module.exports = {
    name: Events.InteractionCreate,
    once: false,
    execute: async (interaction) => {
        const client = interaction.client;
        const guildId = interaction.guildId;

        if (interaction.isChatInputCommand()) {
            const command = client.commands.get(interaction.commandName);

            if (!command) {
                console.error(`No command matching ${interaction.commandName} was found.`);
                return;
            }

            try {
                await command.execute(interaction, client);
            } catch (error) {
                console.error(`Error executing ${interaction.commandName}`);
                console.error(error);
                
                client.sendTrackback(error);

                const reply = {
                    content: t(guildId, 'errors.command_execution'),
                    ephemeral: true
                };

                if (interaction.replied || interaction.deferred) {
                    await interaction.followUp(reply);
                } else {
                    await interaction.reply(reply);
                }
            }
            return;
        }
        if (interaction.isStringSelectMenu()) {
            const [commandName] = interaction.customId.split('_');
            const command = client.commands.get(commandName);

            if (command?.handleSelectMenu) {
                try {
                    await command.handleSelectMenu(interaction, client);
                } catch (error) {
                    console.error(`Error handling select menu ${interaction.customId}`);
                    console.error(error);
                    client.sendTrackback(error);
                }
            }
            return;
        }

        if (interaction.isButton()) {
            const [commandName] = interaction.customId.split('_');
            const command = client.commands.get(commandName);

            if (command?.handleButton) {
                try {
                    await command.handleButton(interaction, client);
                } catch (error) {
                    console.error(`Error handling button ${interaction.customId}`);
                    console.error(error);
                    client.sendTrackback(error);
                }
            }
            return;
        }

        if (interaction.isModalSubmit()) {
            const [commandName] = interaction.customId.split('_');
            const command = client.commands.get(commandName);

            if (command?.handleModal) {
                try {
                    await command.handleModal(interaction, client);
                } catch (error) {
                    console.error(`Error handling modal ${interaction.customId}`);
                    console.error(error);
                    client.sendTrackback(error);
                }
            }
            return;
        }
    }
};
