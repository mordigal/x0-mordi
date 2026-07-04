const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');
const { addToQueue, handleDisconnect, activeGames, socketRooms } = require('./matchmaking');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.use(express.static(path.join(__dirname, 'public')));

io.on('connection', (socket) => {
  console.log(`Player connected: ${socket.id}`);

  socket.on('find-game', () => {
    addToQueue(socket, io);
  });

  socket.on('make-move', (data) => {
    if (!data || typeof data !== 'object') return;
    const { index } = data;

    const roomId = socketRooms.get(socket.id);
    if (!roomId) return;

    const room = activeGames.get(roomId);
    if (!room) return;

    const { game, players } = room;
    const symbol = players.X.id === socket.id ? 'X' : 'O';

    if (game.turn !== symbol) return;

    const result = game.makeMove(index);
    if (!result.valid) return;

    io.to(roomId).emit('move-made', { index, symbol: result.symbol, board: result.board });

    if (result.winner || result.isDraw) {
      io.to(roomId).emit('game-over', { winner: result.winner, isDraw: result.isDraw, board: result.board });
      activeGames.delete(roomId);
      socketRooms.delete(players.X.id);
      socketRooms.delete(players.O.id);
      players.X.leave(roomId);
      players.O.leave(roomId);
    }
  });

  socket.on('disconnect', () => {
    console.log(`Player disconnected: ${socket.id}`);
    handleDisconnect(socket, io);
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
