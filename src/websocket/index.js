const { Server } = require('socket.io');
const http = require('http');

class WebSocketServer {
  constructor(port = 18789) {
    this.port = port;
    this.io = null;
    this.server = null;
  }

  start() {
    this.server = http.createServer();
    this.io = new Server(this.server, {
      cors: {
        origin: '*',
        methods: ['GET', 'POST'],
      },
    });

    this.io.on('connection', (socket) => {
      console.log('✅ Client connected:', socket.id);

      socket.on('disconnect', () => {
        console.log('❌ Client disconnected:', socket.id);
      });

      // Handlers
      this.setupHandlers(socket);
    });

    this.server.listen(this.port, () => {
      console.log(`✅ WebSocket server running on port ${this.port}`);
    });
  }

  setupHandlers(socket) {
    // System events
    socket.on('system:get_info', (callback) => {
      // TODO: Implémenter
      callback({ status: 'ok' });
    });

    // Model events
    socket.on('model:load', (data, callback) => {
      // TODO: Implémenter
      callback({ status: 'ok' });
    });

    // Mission events
    socket.on('mission:start', (data, callback) => {
      // TODO: Implémenter
      callback({ status: 'ok' });
    });
  }

  // Emit events to all clients
  broadcast(event, data) {
    if (this.io) {
      this.io.emit(event, data);
    }
  }

  // Emit to specific room
  emitToRoom(room, event, data) {
    if (this.io) {
      this.io.to(room).emit(event, data);
    }
  }

  stop() {
    if (this.server) {
      this.server.close();
      console.log('✅ WebSocket server stopped');
    }
  }
}

module.exports = WebSocketServer;
