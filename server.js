const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

let onlineUsers = {};
let messages = [];

// Serve static files (frontend)
app.use(express.static(path.join(__dirname, 'public')));

// Socket.io connection
io.on('connection', (socket) => {
  console.log('A user connected:', socket.id);

  socket.on('register', (username) => {
    onlineUsers[socket.id] = username;
    console.log(`${username} joined`);

    // Notify everyone
    io.emit('onlineUsers', Object.values(onlineUsers));
    io.emit('chatMessage', { user: 'Admin', message: `${username} joined the chat` });

    // Send chat history to the new user
    socket.emit('chatHistory', messages);
  });

  socket.on('chatMessage', (data) => {
    messages.push(data);
    io.emit('chatMessage', data);
  });

  socket.on('adminMessage', (message) => {
    io.emit('chatMessage', { user: '🛡 Admin', message });
  });

  socket.on('disconnect', () => {
    const username = onlineUsers[socket.id];
    delete onlineUsers[socket.id];
    io.emit('onlineUsers', Object.values(onlineUsers));
    if (username) {
      io.emit('chatMessage', { user: 'Admin', message: `${username} left the chat` });
    }
    console.log('A user disconnected:', socket.id);
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => console.log(`🚀 Server running on http://localhost:${PORT}`));
