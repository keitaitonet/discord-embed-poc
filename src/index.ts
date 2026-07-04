import {
  Client,
  EmbedBuilder,
  Events,
  GatewayIntentBits,
  MessageFlags,
  REST,
  Routes,
  ButtonStyle,
  TextInputStyle,
  type ButtonInteraction,
  type ChatInputCommandInteraction,
  type ModalSubmitInteraction,
} from "discord.js";
import {
  ActionRowBuilder,
  ButtonBuilder,
  FileUploadBuilder,
  LabelBuilder,
  ModalBuilder,
  SlashCommandBuilder,
  TextInputBuilder,
} from "@discordjs/builders";

import {
  EMBED_COMMAND_NAME,
  EMBED_MODAL_ID,
  IMAGE_UPLOAD_ID,
  OPEN_MODAL_BUTTON_ID,
  TITLE_INPUT_ID,
} from "./constants.js";

const client = new Client({
  intents: [GatewayIntentBits.Guilds],
});

const commands = [
  new SlashCommandBuilder()
    .setName(EMBED_COMMAND_NAME)
    .setDescription("タイトルや画像を投稿します。")
    .toJSON(),
];

client.once(Events.ClientReady, (readyClient) => {
  console.log(`${readyClient.user.tag} でログインしました。`);
});

client.on(Events.InteractionCreate, async (interaction) => {
  try {
    if (
      interaction.isChatInputCommand() &&
      interaction.commandName === EMBED_COMMAND_NAME
    ) {
      await showEmbedModal(interaction);
      return;
    }

    if (interaction.isButton() && interaction.customId === OPEN_MODAL_BUTTON_ID) {
      await showEmbedModal(interaction);
      return;
    }

    if (
      interaction.isModalSubmit() &&
      interaction.customId === EMBED_MODAL_ID
    ) {
      await handleEmbedModalSubmit(interaction);
    }
  } catch (error) {
    console.error(error);

    if (!interaction.isRepliable()) {
      return;
    }

    if (interaction.deferred || interaction.replied) {
      await interaction.followUp({
        content: "エラーが発生しました。ログを確認してください。",
        flags: MessageFlags.Ephemeral,
      });
      return;
    }

    await interaction.reply({
      content: "エラーが発生しました。ログを確認してください。",
      flags: MessageFlags.Ephemeral,
    });
  }
});

await registerGuildCommands();
await client.login(process.env.DISCORD_TOKEN);

async function registerGuildCommands(): Promise<void> {
  const rest = new REST({ version: "10" }).setToken(process.env.DISCORD_TOKEN);

  await rest.put(
    Routes.applicationGuildCommands(
      process.env.DISCORD_CLIENT_ID,
      process.env.DISCORD_GUILD_ID,
    ),
    {
      body: commands,
    },
  );

  console.log(
    `${commands.length} 件の guild command を登録しました: ${process.env.DISCORD_GUILD_ID}`,
  );
}

async function showEmbedModal(
  interaction: ChatInputCommandInteraction | ButtonInteraction,
): Promise<void> {
  const modal = new ModalBuilder()
    .setCustomId(EMBED_MODAL_ID)
    .setTitle("投稿")
    .addLabelComponents(
      new LabelBuilder()
        .setLabel("タイトル")
        .setDescription("投稿に表示するタイトル")
        .setTextInputComponent(
          new TextInputBuilder()
            .setCustomId(TITLE_INPUT_ID)
            .setStyle(TextInputStyle.Short)
            .setRequired(false)
            .setMaxLength(256),
        ),
      new LabelBuilder()
        .setLabel("画像")
        .setDescription("画像を0から1枚アップロード")
        .setFileUploadComponent(
          new FileUploadBuilder()
            .setCustomId(IMAGE_UPLOAD_ID)
            .setRequired(false)
            .setMinValues(0)
            .setMaxValues(1),
        ),
    );

  await interaction.showModal(modal);
}

async function handleEmbedModalSubmit(
  interaction: ModalSubmitInteraction,
): Promise<void> {
  const title = interaction.fields.getTextInputValue(TITLE_INPUT_ID).trim();
  const image = interaction.fields.getUploadedFiles(IMAGE_UPLOAD_ID)?.first();

  if (image && !image.contentType?.startsWith("image/")) {
    await interaction.reply({
      content: "画像ファイルをアップロードしてください。",
      flags: MessageFlags.Ephemeral,
    });
    return;
  }

  if (!title && !image) {
    await interaction.reply({
      content: "タイトルまたは画像を入力してください。",
      flags: MessageFlags.Ephemeral,
    });
    return;
  }

  const author = interaction.inCachedGuild()
    ? {
        name: interaction.member.displayName,
        iconURL: interaction.member.displayAvatarURL(),
      }
    : {
        name: interaction.user.globalName ?? interaction.user.username,
        iconURL: interaction.user.displayAvatarURL(),
      };

  const embed = new EmbedBuilder()
    .setAuthor(author)
    .setColor(0xff8a00)
    .setTimestamp();

  if (title) {
    embed.setTitle(title);
  }

  if (image) {
    embed.setImage(image.url);
  }

  await interaction.reply({
    embeds: [embed],
    components: [createOpenModalButtonRow()],
  });
}

function createOpenModalButtonRow() {
  return new ActionRowBuilder<ButtonBuilder>().addComponents(
    new ButtonBuilder()
      .setCustomId(OPEN_MODAL_BUTTON_ID)
      .setLabel("私も投稿する")
      .setStyle(ButtonStyle.Primary),
  );
}
