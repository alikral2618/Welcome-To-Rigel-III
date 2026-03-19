require("dotenv").config()

// Welcome to Rigel III
const { Client, GatewayIntentBits, PermissionsBitField } = require('discord.js');
const { joinVoiceChannel } = require('@discordjs/voice');

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
    GatewayIntentBits.GuildVoiceStates
  ]
});

client.once('ready', () => {
  console.log('Bot aktif!');
});

client.on('messageCreate', async message => {
  if (message.author.bot) return;

  if (message.content === '+ping') {
    return message.reply('Pong!');
  }

  if (message.content === '+join') {
    const { channel } = message.member.voice;
    if (!channel) return message.reply('Önce bir ses kanalına gir!');

    joinVoiceChannel({
      channelId: channel.id,
      guildId: channel.guild.id,
      adapterCreator: channel.guild.voiceAdapterCreator,
      selfDeaf: false
    });

    return message.reply(`Ses kanalına katıldım: ${channel.name}`);
  }

  // +temizle komutu
  if (message.content.startsWith('+temizle')) {
    const args = message.content.split(' ');
    const miktar = parseInt(args[1]);

    if (!miktar || miktar < 1 || miktar > 100) {
      return message.reply('Lütfen 1 ile 100 arasında bir sayı gir!');
    }

    // Kullanıcı ve bot yetki kontrolü
    if (!message.member.permissions.has(PermissionsBitField.Flags.ManageMessages)) {
      return message.reply('Mesajları silmek için yetkin yok!');
    }
    if (!message.guild.members.me.permissions.has(PermissionsBitField.Flags.ManageMessages)) {
      return message.reply('Botun mesajları silme yetkisi yok!');
    }

    try {
      const deleted = await message.channel.bulkDelete(miktar, true);
      message.channel.send(`${deleted.size} mesaj başarıyla silindi!`).then(msg => {
        setTimeout(() => msg.delete(), 5000); // 5 saniye sonra uyarıyı sil
      });
    } catch (err) {
      console.error(err);
      message.reply('Mesajlar silinemedi. 14 günden eski mesajlar silinemez.');
    }
  }
});

// Bot tokenini buraya yaz
console.log("TOKEN:", process.env.TOKEN);
client.login(process.env.TOKEN);