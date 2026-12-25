const { Client, GatewayIntentBits } = require('discord.js');
const { translate } = require('google-translate-api-x');

const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent
    ]
});

client.on('clientReady', (c) => {
    console.log(`Bot is online! Logged in as ${c.user.tag}`);
});

client.on('messageCreate', async (message) => {
    if (message.author.bot) return;
    if (!message.guild) return;

    const content = message.content.trim();
    if (!content) return;

    const hasJapanese = /[\u3000-\u9FFF\u30A0-\u30FF\u3040-\u309F]/.test(content);

    try {
        let result;
        if (hasJapanese) {
            result = await translate(content, { to: 'en' });
        } else {
            result = await translate(content, { to: 'ja' });
        }

        const webhooks = await message.channel.fetchWebhooks();
        let webhook = webhooks.find(w => w.name === `tr_${message.author.id}`);

        if (!webhook) {
            webhook = await message.channel.createWebhook({
                name: `tr_${message.author.id}`,
                avatar: message.author.displayAvatarURL()
            });
        }

        const transFlag = hasJapanese ? '🇺🇸' : '🇯🇵';
        const origFlag = hasJapanese ? '🇯🇵' : '🇺🇸';

        await webhook.send({
            username: message.author.username,
            avatarURL: message.author.displayAvatarURL(),
            content: `${transFlag} ${result.text}\n${origFlag} _${content}_`
        });
    } catch (err) {
        console.error('Translation error:', err);
    }
}); 

if (!process.env.DISCORD_TOKEN) {
    console.error('Missing DISCORD_TOKEN environment variable');
    process.exit(1);
}

client.login(process.env.DISCORD_TOKEN);