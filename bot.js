const { Client, GatewayIntentBits } = require('discord.js');
const express = require('express');

const app = express();
app.use(express.json());

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent
  ]
});

const TOKEN = process.env.DISCORD_TOKEN;
const CHANNEL_ID = process.env.CHANNEL_ID;

let servers = [];

client.on('messageCreate', (message) => {
  if (message.author.bot && message.channelId === CHANNEL_ID) {
    const content = message.content;

    const place = content.match(/TeleportToPlaceInstance\((\d+)/);
    const job = content.match(/,\s*"([a-f0-9-]{36})"/i);

    if (place && job) {
      servers.unshift({
        placeId: place[1],
        jobId: job[1],
        receivedAt: new Date().toISOString()
      });

      servers = servers.slice(0, 20);
      console.log('Nova notificação recebida!');
    }
  }
});

app.get('/servers', (req, res) => {
  res.json(servers.map(({ placeId, receivedAt }) => ({
    placeId,
    receivedAt
  })));
});

app.get('/', (req, res) => {
  res.send('Roblox Server Bot online!');
});

app.listen(process.env.PORT || 3000);

client.login(TOKEN);
