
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
  console.log(`BOT ONLINE: ${client.user.tag}`);
  console.log(`Monitorando o canal: ${CHANNEL_ID}`);
});

client.on('messageCreate', (message) => {
  if (message.channelId !== CHANNEL_ID) return;

  console.log('Mensagem recebida no canal!');
  console.log('Autor é bot?', message.author.bot);

  const content = message.content;
  const place = content.match(/TeleportToPlaceInstance\((\d+)/);

  if (place) {
    servers.unshift({
      placeId: place[1],
      receivedAt: new Date().toISOString()
    });

    servers = servers.slice(0, 20);

    console.log('NOVA NOTIFICAÇÃO RECEBIDA!');
    console.log('Place ID:', place[1]);
  }
});

client.on('shardDisconnect', () => {
  console.log('BOT DESCONECTADO DO DISCORD!');
});

client.on('shardReconnecting', () => {
  console.log('BOT TENTANDO RECONECTAR...');
});

client.on('shardError', error => {
  console.error('ERRO NA CONEXÃO:', error);
});

client.on('error', error => {
  console.error('ERRO DO DISCORD:', error);
});

app.get('/servers', (req, res) => {
  res.json(servers);
});

app.get('/', (req, res) => {
  res.send('Roblox Server Bot online!');
});

app.listen(process.env.PORT || 3000, () => {
  console.log('SERVIDOR WEB INICIADO!');
});

if (!TOKEN) {
  console.error('ERRO: DISCORD_TOKEN NÃO CONFIGURADO!');
} else {
  console.log('Token configurado!');
  console.log('Tentando conectar ao Discord...');

  client.login(TOKEN)
    .then(() => console.log('Login aceito pelo Discord!'))
    .catch(error => console.error('ERRO LOGIN:', error));
}
