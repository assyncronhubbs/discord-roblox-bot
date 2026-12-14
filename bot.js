
const { Client, GatewayIntentBits } = require('discord.js');
const express = require('express');

const app = express();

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
  console.log('================================');
  console.log('BOT ONLINE:', client.user.tag);
  console.log('CANAL:', CHANNEL_ID);
  console.log('================================');
});

client.on('messageCreate', message => {
  if (message.channelId !== CHANNEL_ID) return;

  console.log('Mensagem recebida no canal!');
  console.log('Autor é bot?', message.author.bot);

  const place = message.content.match(/TeleportToPlaceInstance\((\d+)/);

  if (place) {
    servers.unshift({
      placeId: place[1],
      receivedAt: new Date().toISOString()
    });

    servers = servers.slice(0, 20);
    console.log('NOVA NOTIFICAÇÃO:', place[1]);
  }
});

client.on('shardReady', id => {
  console.log('Gateway conectado. Shard:', id);
});

client.on('shardDisconnect', (event, id) => {
  console.log('DESCONECTADO:', event.code, event.reason, 'Shard:', id);
});

client.on('shardReconnecting', id => {
  console.log('TENTANDO RECONECTAR. Shard:', id);
});

client.on('shardError', error => {
  console.error('ERRO GATEWAY:', error);
});

client.on('error', error => {
  console.error('ERRO DISCORD:', error);
});

client.on('warn', warning => {
  console.warn('AVISO:', warning);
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
  console.error('DISCORD_TOKEN NÃO CONFIGURADO!');
} else {
  console.log('Token encontrado. Iniciando conexão...');

  client.login(TOKEN)
    .then(() => console.log('LOGIN INICIADO COM SUCESSO!'))
    .catch(error => console.error('FALHA NO LOGIN:', error));
}
