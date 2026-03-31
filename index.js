require('dotenv').config({ silent: true });
process.env.DOTENV_CONFIG_SILENT = 'true';
const { Client, GatewayIntentBits, AttachmentBuilder, EmbedBuilder } = require('discord.js');
const TelegramBot = require('node-telegram-bot-api');
const crypto = require('crypto');
const {
    DISCORD_TOKEN,
    DISCORD_GUILD_ID,
    DISCORD_CHANNEL_ID,
    TELEGRAM_TOKEN
} = process.env;
const TG_BOT_LIMIT = 20 * 1024 * 1024; // 20 MB
const TG_LOGO = 'https://upload.wikimedia.org/wikipedia/commons/thumb/8/82/Telegram_logo.svg/512px-Telegram_logo.svg.png';
const banner = `
========================================
  _____     _        ____              _ 
 |_   _|___| | ___  / ___|___  _ __ __| |
   | |/ _ \\ |/ _ \\| |   / _ \\| '__/ _\` |
   | |  __/ |  __/| |__| (_) | | | (_| |
   |_|\\___|_|\\___| \\____\\___/|_|  \\__,_|
                                         
          by unkn0wn1337
========================================
`;

const discordClient = new Client({
    intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMessages]
});
const tgBot = new TelegramBot(TELEGRAM_TOKEN, { polling: true });
function generateRandomName(extension) {
    const randomString = crypto.randomBytes(4).toString('hex');
    const now = new Date();
    const timestamp = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}`;
    return `FILE_${timestamp}_${randomString}.${extension}`;
}
async function sendToDiscord(fileUrl, caption, type, fileSize, senderInfo) {
    try {
        const guild = await discordClient.guilds.fetch(DISCORD_GUILD_ID);
        const channel = await guild.channels.fetch(DISCORD_CHANNEL_ID);
        if (!channel) return;
        const isVideo = type.includes('video');
        const extension = isVideo ? 'mp4' : 'jpg';
        const finalName = generateRandomName(extension);
        const embed = new EmbedBuilder()
            .setColor(0x0088cc)
            .setAuthor({ 
                name: `Telegram message from: ${senderInfo}`, 
                iconURL: TG_LOGO 
            })
            .setTitle(isVideo ? 'Video' : 'Image')
            .setDescription(caption || null)
            .addFields(
                { name: 'File', value: `\`${finalName}\``, inline: true },
                { name: 'Size', value: `\`${(fileSize / 1024 / 1024).toFixed(2)} MB\``, inline: true }
            )
            .setFooter({ text: senderInfo })
            .setTimestamp();

        const attachment = new AttachmentBuilder(fileUrl, { name: finalName });
        if (!isVideo) {
            embed.setImage(`attachment://${finalName}`);
        }
        await channel.send({
            embeds: [embed],
            files: [attachment]
        });
        
        console.log(`[SUCCESS] Transfer: ${finalName} | From: ${senderInfo}`);
    } catch (err) {
        console.error(`[ERROR] Discord Transfer: ${err.message}`);
    }
}
async function processTelegramUpdate(msg) {
    let senderName = "Anonymous";
    if (msg.from) {
        senderName = msg.from.username ? `@${msg.from.username}` : `${msg.from.first_name || ''} ${msg.from.last_name || ''}`.trim();
    } else if (msg.chat && msg.chat.type === 'channel') {
        senderName = msg.chat.title || "Channel Post";
    }
    const caption = msg.caption || '';
    let fileId = null;
    let type = null;
    if (msg.photo) {
        fileId = msg.photo[msg.photo.length - 1].file_id;
        type = 'photo';
    } else if (msg.video) {
        fileId = msg.video.file_id;
        type = 'video';
    } else if (msg.document) {
        const mime = msg.document.mime_type || '';
        if (mime.startsWith('image/') || mime.startsWith('video/')) {
            fileId = msg.document.file_id;
            type = mime.startsWith('image/') ? 'photo' : 'video';
        }
    }
    if (fileId) {
        try {
            const fileData = await tgBot.getFile(fileId);
            
            if (fileData.file_size > TG_BOT_LIMIT) {
                const sizeMB = (fileData.file_size / 1024 / 1024).toFixed(2);
                console.log(`[WARNING] File too large (${sizeMB} MB): ${senderName}`);
                const channel = await discordClient.channels.fetch(DISCORD_CHANNEL_ID);
                return channel.send(`[!] File too large (Limit: 20MB) | From: ${senderName} | Size: ${sizeMB} MB`);
            }
            const link = `https://api.telegram.org/file/bot${TELEGRAM_TOKEN}/${fileData.file_path}`;
            await sendToDiscord(link, caption, type, fileData.file_size, senderName);

        } catch (e) {
            console.error(`[ERROR] Telegram API: ${e.message}`);
        }
    }
}

tgBot.on('message', (msg) => processTelegramUpdate(msg));
tgBot.on('channel_post', (msg) => processTelegramUpdate(msg));
discordClient.once('clientReady', (c) => {
    console.log(`[SYSTEM] Discord Client connected: ${c.user.tag}`);
    console.log('----------------------------------------');
});
tgBot.on('polling_error', (err) => {
    console.error(`[ERROR] Telegram Polling: ${err.message}`);
});
console.log(banner);
console.log('[SYSTEM] Starting bots...');
discordClient.login(DISCORD_TOKEN);