const { Client, GatewayIntentBits } = require("discord.js");
const config = require("./config");

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
    GatewayIntentBits.GuildMembers
  ]
});

client.once("ready", () => {
  console.log(`BOT AKTYWNY: ${client.user.tag}`);
});

client.on("messageCreate", async (message) => {
  if (message.author.bot) return;

  const content = message.content.toLowerCase();
  if (!config.blockedCommands.some(cmd => content.startsWith(cmd))) return;

  if (config.allowedChannels.includes(message.channel.id)) return;

  const member = message.member;
  if (!member) return;

  const allowedRoles = [
    config.roles.criminal,
    config.roles.hustler
  ];

  const forbiddenRoles = [
    config.roles.bankWorker,
    config.roles.biuro1Owner,
    config.roles.biuro1Worker,
    config.roles.biuro2Owner,
    config.roles.biuro2Worker
  ];

  const hasForbidden = member.roles.cache.some(r =>
  forbiddenRoles.includes(r.id)
);

// JEŚLI MA ROLĘ BANK / BIURO → KARA
if (!hasForbidden) return;


  try {
    await message.delete();

    await member.send(
      "🚨 ZATRZYMANIE\n" +
      "Użycie niedozwolonej komendy ekonomicznej.\n" +
      "Twoje role zostały odebrane. Skontaktuj się z administracją."
    );

    const rolesToRemove = member.roles.cache
      .filter(r => r.id !== message.guild.id)
      .map(r => r.id);

    await member.roles.remove(rolesToRemove);
    await member.roles.add(config.roles.jailed);

    const logChannel = message.guild.channels.cache.get(config.logChannel);
    if (logChannel) {
      logChannel.send(
        `🚨 JAIL\n` +
        `👤 ${member.user.tag}\n` +
        `📌 Komenda: ${message.content}\n` +
        `📍 Kanał: ${message.channel.name}`
      );
    }

  } catch (err) {
    console.error("BŁĄD JAIL:", err);
  }
});

client.login(config.token);
