
const { Client, GatewayIntentBits } = require('discord.js');
const express = require('express');

const app = express();

const TOKEN = process.env.DISCORD_TOKEN;
const CHANNEL_ID = process.env.CHANNEL_ID;

const SITE_URL = 'https://assyncronhubbs.github.io/discord-roblox-bot/joiner/';

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent
  ]
});

let servers = [];

client.once('ready', () => {
  console.log('BOT ONLINE:', client.user.tag);
  console.log('CANAL:', CHANNEL_ID);
});

client.on('messageCreate', message => {
  if (message.channelId !== CHANNEL_ID) return;

  const match = message.content.match(
    /TeleportToPlaceInstance\s*\(\s*(\d+)\s*,\s*["']([^"']+)["']/i
  );

  if (!match) return;

  const placeId = match[1];
  const gameInstanceId = match[2];

  const joinUrl = SITE_URL +
    '?placeId=' + encodeURIComponent(placeId) +
    '&gameInstanceId=' + encodeURIComponent(gameInstanceId);

  servers.unshift({
    placeId,
    gameInstanceId,
    joinUrl,
    receivedAt: new Date().toISOString()
  });

  servers = servers.slice(0, 20);

  console.log('NOVO SERVIDOR:', placeId);
  console.log('LINK:', joinUrl);
});

client.on('error', error => {
  console.error('ERRO DO DISCORD:', error);
});

client.on('shardError', error => {
  console.error('ERRO NA CONEXÃO:', error);
});

client.on('shardDisconnect', event => {
  console.log('DISCORD DESCONECTADO:', event.code);
});

client.on('shardReconnecting', () => {
  console.log('TENTANDO RECONECTAR AO DISCORD...');
});

app.get('/', (req, res) => {
  res.send('Roblox Server Bot online!');
});

app.get('/servers', (req, res) => {
  res.json(servers);
});

app.listen(process.env.PORT || 3000, () => {
  console.log('SERVIDOR WEB INICIADO!');
});

if (!TOKEN) {
  console.error('TOKEN NÃO CONFIGURADO!');
} else {
  console.log('TENTANDO LOGIN NO DISCORD...');

  client.login(TOKEN)
    .then(() => console.log('LOGIN SOLICITADO!'))
    .catch(error => console.error('ERRO NO LOGIN:', error));
}
