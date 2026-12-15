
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

client.on('messageCreate', async message => {
  if (message.author.bot) return;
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

  try {
    await message.channel.send(
      `Servidor encontrado! Entre pelo link:\n${joinUrl}`
    );
    console.log('LINK ENVIADO AO DISCORD!');
  } catch (error) {
    console.error('ERRO AO ENVIAR LINK:', error);
  }
});

client.on('error', error => {
  console.error('ERRO DO DISCORD:', error);
});

client.on('shardError', error => {
  console.error('ERRO NA CONEXÃO:', error);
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

async function iniciarBot() {
  if (!TOKEN) {
    console.error('TOKEN NÃO CONFIGURADO!');
    return;
  }

  try {
    console.log('TESTANDO CONEXÃO COM A API...');

    const resposta = await fetch(
      'https://discord.com/api/v10/gateway'
    );

    console.log('RESPOSTA DA API:', resposta.status);

  } catch (erro) {
    console.error('ERRO NA CONEXÃO:', erro.message);
  }

  console.log('INICIANDO LOGIN DO BOT...');

  client.login(TOKEN)
    .then(() => console.log('LOGIN ACEITO!'))
    .catch(erro => console.error('ERRO NO LOGIN:', erro));
}

iniciarBot();
