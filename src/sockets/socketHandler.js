const socketIO = require('socket.io');

let io;

const initSocket = (server) => {
  io = socketIO(server, {
    cors: {
      origin: ['http://localhost:3000', 'http://localhost:5173', 'http://localhost:5174'],
      methods: ['GET', 'POST'],
      credentials: true
    }
  });

  io.on('connection', (socket) => {
    console.log(`🔌 Client connected: ${socket.id}`);

    socket.on('disconnect', () => {
      console.log(`🔌 Client disconnected: ${socket.id}`);
    });
  });

  return io;
};

const emitTaskUpdate = (task, oldStatus = null) => {
  if (!io) {
    console.warn('Socket.IO not initialized');
    return;
  }

  const updateData = {
    task,
    type: oldStatus ? 'status_changed' : 'task_updated',
    timestamp: new Date().toISOString()
  };

  if (oldStatus) {
    updateData.oldStatus = oldStatus;
  }

  io.emit('task-update', updateData);
  console.log(`📡 Emitted task update for task: ${task.id}`);
};

const emitTaskDeleted = (taskId) => {
  if (!io) {
    console.warn('Socket.IO not initialized');
    return;
  }

  io.emit('task-deleted', {
    taskId,
    timestamp: new Date().toISOString()
  });
  console.log(`📡 Emitted task deletion for task: ${taskId}`);
};

module.exports = {
  initSocket,
  emitTaskUpdate,
  emitTaskDeleted
};