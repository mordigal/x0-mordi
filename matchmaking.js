const { randomUUID } = require('crypto');
const TicTacToeGame = require('./game');

const waitingQueue = [];
const activeGames = new Map();   // roomId -> { game, players: { X: socket, O: socket } }
const socketRooms = new Map();   // socketId -> roomId

function addToQueue(socket, io) {
  if (socketRooms.has(socket.id)) return;
  if (waitingQueue.includes(socket)) return;

  if (waitingQueue.length > 0) {
    const opponent = waitingQueue.shift();

    const roomId = randomUUID();
    const game = new TicTacToeGame();

    const [xSocket, oSocket] = Math.random() < 0.5
      ? [socket, opponent]
      : [opponent, socket];

    activeGames.set(roomId, { game, players: { X: xSocket, O: oSocket } });
    socketRooms.set(xSocket.id, roomId);
    socketRooms.set(oSocket.id, roomId);

    xSocket.join(roomId);
    oSocket.join(roomId);

    xSocket.emit('game-start', { symbol: 'X', roomId });
    oSocket.emit('game-start', { symbol: 'O', roomId });
  } else {
    waitingQueue.push(socket);
    socket.emit('waiting');
  }
}

function removeFromQueue(socket) {
  const idx = waitingQueue.indexOf(socket);
  if (idx !== -1) {
    waitingQueue.splice(idx, 1);
  }
}

function handleDisconnect(socket, io) {
  removeFromQueue(socket);

  const roomId = socketRooms.get(socket.id);
  if (!roomId) return;

  socketRooms.delete(socket.id);

  const room = activeGames.get(roomId);
  if (!room) return;

  activeGames.delete(roomId);

  const { players } = room;
  const opponentSocket = players.X.id === socket.id ? players.O : players.X;

  socketRooms.delete(opponentSocket.id);
  opponentSocket.leave(roomId);
  opponentSocket.emit('opponent-left');
}

module.exports = { addToQueue, removeFromQueue, handleDisconnect, activeGames, socketRooms };
