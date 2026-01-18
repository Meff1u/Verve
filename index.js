const { Client, GatewayIntentBits, Partials } = require("discord.js");
const { Player } = require("discord-player");
const { DefaultExtractors } = require("@discord-player/extractor");
const { YoutubeiExtractor } = require("discord-player-youtubei");
const { readdirSync } = require("node:fs");
const constants = require("./src/libs/constants.js");
const packagejson = require("./package.json");

require("dotenv").config();

const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildVoiceStates,
        GatewayIntentBits.GuildMembers,
    ],
    partials: [Partials.Channel],
    shards: "auto",
});

client.constants = constants;
client.package = packagejson;
client.player = new Player(client, {
    skipFFmpeg: false
});

async function loadUtils() {
    const utilFiles = readdirSync("./src/utils");
    const utilPromises = utilFiles.map((file) => require(`./src/utils/${file}`).execute(client));
    return Promise.all(utilPromises);
}

async function loadExtractors() {
    await client.player.extractors.loadMulti(DefaultExtractors);
    await client.player.extractors.register(YoutubeiExtractor, {});
}

async function init() {
    try {
        await loadUtils();
        await loadExtractors();
        await client.login(process.env.DISCORD_TOKEN);
    } catch (error) {
        console.error("Error during initialization:", error);
    }
}

init();
