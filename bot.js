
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

client.once('ready', () => {
  console.log(`Bot conectado como ${client.user.tag}`);
});

client.on('messageCreate', (message) => {
  if (message.author.bot && message.channelId === CHANNEL_ID) {
    const content = message.content;
    const place = content.match(/TeleportToPlaceInstance\((\d+)/);

    if (place) {
      servers.unshift({
        placeId: place[1],
        receivedAt: new Date().toISOString()
      });

      servers = servers.slice(0, 20);
      console.log('Nova notificação recebida!');
    }
  }
});

client.on('error', error => {
  console.error('Erro do cliente Discord:', error);
});

app.get('/servers', (req, res) => {
  res.json(servers);
});

app.get('/', (req, res) => {
  res.send('Roblox Server Bot online!');
});

app.listen(process.env.PORT || 3000, () => {
  console.log('Servidor web iniciado!');
});

console.log('Token configurado:', Boolean(TOKEN));
console.log('Tentando conectar ao Discord...');

client.login(TOKEN)
  .then(() => console.log('Login aceito pelo Discord!'))
  .catch(error => console.error('ERRO LOGIN:', error));
