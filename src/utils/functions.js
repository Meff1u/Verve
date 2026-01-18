const { EmbedBuilder, WebhookClient } = require("discord.js");
const moment = require("moment");

require('dotenv').config();

const trackbackWebhook = new WebhookClient({ url: process.env.TRACKBACK_WEBHOOK_URL });

module.exports = {
    execute: async (client) => {
        // Custom logging function with timestamp
        client.log = function (message) {
            console.log(`[${moment().format("DD-MM-YYYY HH:mm:ss")}] ${message}`);
        };

        // Trackback function to send error details via webhook
        client.sendTrackback = function (error) {
            return trackbackWebhook.send({
                username: client.user?.username || 'Verve Error',
                avatarURL: client.user?.displayAvatarURL() || null,
                embeds: [
                    new EmbedBuilder()
                        .setTitle(`${error.message.slice(0, 256)}`)
                        .setColor(client.constants.colors.error)
                        .setFooter({ text: `Error ID: ${client.genErrorId()}` })
                        .setDescription(`\`\`\`${error.stack.slice(0, 4096 - 6)}\`\`\``)
                        .setTimestamp(),
                ],
            });
        };

        // Function to generate a unique error ID
        client.genErrorId = function () {
            return Math.random().toString(36).substring(2, 10).toUpperCase();
        }

        // Function to register slash commands with Discord API
        client.registerSlashCommands = async function () {
            const { REST, Routes } = require('discord.js');
            const rest = new REST().setToken(process.env.DISCORD_TOKEN);

            (async () => {
                try {
                    client.log('Started refreshing application (/) commands.');
                    const data = await rest.put(
                        Routes.applicationCommands(client.user.id),
                        { body: client.commandDatas },
                    );

                    client.log(`Successfully reloaded ${data.length} application (/) commands.`);
                } catch (error) {
                    console.error(error);
                    client.sendTrackback(error);
                }
            })();
        }
    },
};
