// index.js

// Importa las librerías necesarias
import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

// Define rutas absolutas para los archivos
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Inicializa Express y el servidor HTTP
const app = express();
const server = createServer(app);

// Inicializa Socket.IO en el servidor HTTP
const io = new Server(server);

// Sirve archivos estáticos de la carpeta 'public'
app.use(express.static(join(__dirname, 'public')));

// Maneja la ruta principal, enviando el archivo HTML
app.get('/', (req, res) => {
  res.sendFile(join(__dirname, 'public', 'index.html'));
});

// Array para guardar los últimos 10 mensajes
const lastMessages = [];

// Escucha las conexiones de Socket.IO
io.on('connection', (socket) => {
  console.log('Un usuario se ha conectado');

  // Notifica a todos los usuarios que alguien se ha conectado
  io.emit('chat message', `Un nuevo usuario se ha unido al chat`);
  
  // Si hay mensajes guardados, envíalos al nuevo usuario
  socket.emit('load messages', lastMessages);

  // Escucha el evento 'chat message' del cliente
  socket.on('chat message', (msg) => {
    console.log('Mensaje recibido: ' + msg);

    // Guarda el mensaje y limita el array a 10
    lastMessages.push(msg);
    if (lastMessages.length > 10) {
      lastMessages.shift(); // Elimina el mensaje más antiguo
    }

    // Emite el mensaje a todos los clientes conectados
    io.emit('chat message', msg);
  });

  // Escucha el evento 'disconnect'
  socket.on('disconnect', () => {
    console.log('Un usuario se ha desconectado');
    // Notifica a todos los demás usuarios que alguien se ha desconectado
    io.emit('chat message', `Un usuario ha dejado el chat`);
  });

});

// Define el puerto y arranca el servidor
const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`Servidor escuchando en http://localhost:${PORT}`);
});