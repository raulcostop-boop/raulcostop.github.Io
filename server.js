const express = require("express");
const http = require("http");
const path = require("path");
const socketIO = require("socket.io");

const app = express();
const server = http.createServer(app);
const io = socketIO(server);

app.use(express.static(path.join(__dirname, "public")));

let players = {};
let currentPlayerTurn = 0;
let totalPlayers = 6;
let scores = new Array(totalPlayers).fill(0);

io.on("connection", (socket) => {
  const playerId = Object.keys(players).length;
  if (playerId >= totalPlayers) {
    socket.emit("roomFull");
    return;
  }

  players[socket.id] = playerId;
  console.log(`Jugador ${playerId + 1} conectado`);

  socket.emit("assignedPlayer", playerId);

  socket.on("answer", (isCorrect) => {
    if (isCorrect) {
      scores[players[socket.id]]++;
    }
    currentPlayerTurn = (currentPlayerTurn + 1) % totalPlayers;
    io.emit("update", { scores, currentPlayerTurn });
  });

  socket.on("disconnect", () => {
    console.log(`Jugador ${players[socket.id] + 1} desconectado`);
    delete players[socket.id];
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`Servidor activo en el puerto ${PORT}`);
});
