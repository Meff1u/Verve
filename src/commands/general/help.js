const {
    SlashCommandBuilder,
    StringSelectMenuBuilder,
    StringSelectMenuOptionBuilder,
    ActionRowBuilder,
    ButtonBuilder,
    ButtonStyle,
    ModalBuilder,
    PermissionFlagsBits,
    TextDisplayBuilder,
    ThumbnailBuilder,
    ContainerBuilder,
    SectionBuilder,
    MessageFlags,
    LabelBuilder,
} = require("discord.js");
const { t, setLocale, getLocale, availableLocales, tForLocale } = require("../../libs/locale.js");

module.exports = {
    data: new SlashCommandBuilder()
        .setName("help")
        .setDescription("Shows help and information about the bot")
        .setDescriptionLocalizations({
            pl: "Wyświetla pomoc i informacje o bocie",
            "es-ES": "Muestra ayuda e información sobre el bot",
        }),

    async execute(interaction, client) {
        const guildId = interaction.guildId;
        await interaction.reply(buildHelpMessage(guildId, "main", client));
    },

    async handleSelectMenu(interaction, client) {
        const guildId = interaction.guildId;
        const selectedPage = interaction.values[0];

        await interaction.update(buildHelpMessage(guildId, selectedPage, client));
    },

    async handleButton(interaction, client) {
        const guildId = interaction.guildId;

        if (!interaction.member.permissions.has(PermissionFlagsBits.Administrator)) {
            return interaction.reply({
                content: t(guildId, "help.pages.language.error_permission"),
                flags: 64,
            });
        }

        const modal = new ModalBuilder()
            .setCustomId("help_language_modal")
            .setTitle(t(guildId, "help.pages.language.modal_title"));

        const languageSelect = new StringSelectMenuBuilder()
            .setCustomId("help_language_select")
            .setPlaceholder(t(guildId, "help.pages.language.modal_select_placeholder"))
            .setRequired(true);

        for (const localeCode of availableLocales) {
            languageSelect.addOptions(
                new StringSelectMenuOptionBuilder()
                    .setLabel(tForLocale(localeCode, "language.text"))
                    .setEmoji(tForLocale(localeCode, "language.emoji"))
                    .setValue(localeCode)
            );
        }

        const languageSelectLabel = new LabelBuilder()
            .setLabel(t(guildId, "help.pages.language.modal_select_label"))
            .setStringSelectMenuComponent(languageSelect);
        
        modal.addLabelComponents(languageSelectLabel);

        await interaction.showModal(modal);
    },

    async handleModal(interaction, client) {
        const guildId = interaction.guildId;
        
        const languageCode = interaction.fields.getStringSelectValues("help_language_select")[0];

        if (!interaction.member.permissions.has(PermissionFlagsBits.Administrator)) {
            return interaction.reply({
                content: t(guildId, "help.pages.language.error_permission"),
                flags: 64,
            });
        }

        if (setLocale(guildId, languageCode)) {
            await interaction.reply({
                content: t(guildId, "help.pages.language.success"),
                flags: 64,
            });

            try {
                const originalMessage = interaction.message;
                if (originalMessage) {
                    await originalMessage.edit(buildHelpMessage(guildId, "language", client));
                }
            } catch (error) {
                console.error("Failed to update help message:", error);
            }
        } else {
            await interaction.reply({
                content: t(guildId, "help.pages.language.error_invalid"),
                flags: 64,
            });
        }
    },
};

function buildHelpMessage(guildId, currentPage, client) {
    const pages = t(guildId, "help.pages");
    const pageData = pages[currentPage];

    let content;
    
    if (currentPage === "language") {
        const contentBefore = Array.isArray(pageData.content_before) 
            ? pageData.content_before.join("\n") 
            : pageData.content_before || "";
        
        const contentAfter = Array.isArray(pageData.content_after) 
            ? pageData.content_after.join("\n") 
            : pageData.content_after || "";
        
        const languageList = availableLocales
            .map(localeCode => `- ${tForLocale(localeCode, "language.emoji")} **${tForLocale(localeCode, "language.text")}**`)
            .join("\n");
        
        content = `${contentBefore}\n${languageList}\n${contentAfter}`;
    } else {
        content = Array.isArray(pageData.content)
            ? pageData.content.join("\n")
            : pageData.content;
    }

    const thumbnail = new ThumbnailBuilder().setURL(client.user.displayAvatarURL());
    const textSection = new TextDisplayBuilder().setContent(content);

    const selectMenu = new StringSelectMenuBuilder()
        .setCustomId("help_page_select")
        .setPlaceholder(t(guildId, "help.select_placeholder"))
        .addOptions([
            {
                label: pages.main.label,
                description: pages.main.description,
                value: "main",
                default: currentPage === "main",
            },
            {
                label: pages.tutorials.label,
                description: pages.tutorials.description,
                value: "tutorials",
                default: currentPage === "tutorials",
            },
            {
                label: pages.language.label,
                description: pages.language.description,
                value: "language",
                default: currentPage === "language",
            },
        ]);

    const container = new ContainerBuilder()
        .setAccentColor(parseInt(client.constants.colors.main.slice(1), 16))
        .addSectionComponents(
            new SectionBuilder()
                .setThumbnailAccessory(thumbnail)
                .addTextDisplayComponents(textSection),
        );

    if (currentPage === "language") {
        const languageButton = new ButtonBuilder()
            .setCustomId("help_change_language")
            .setLabel(pages.language.button_label)
            .setStyle(ButtonStyle.Primary);

        container.addActionRowComponents(
            new ActionRowBuilder().addComponents(languageButton)
        ).addTextDisplayComponents(new TextDisplayBuilder().setContent(t(guildId, "help.pages.language.permission_notice")));
    }

    const components = [
        container,
        new ActionRowBuilder().addComponents(selectMenu),
    ];

    return {
        components: components,
        flags: MessageFlags.IsComponentsV2,
    };
}
