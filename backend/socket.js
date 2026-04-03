import { Server } from 'socket.io';
import jwt from 'jsonwebtoken';
import Message from './models/Message.js';
import User from './models/User.js';

let io;

export const initSocket = (server) => {
  io = new Server(server, {
    cors: {
      origin: process.env.NODE_ENV === 'production'
        ? 'https://yourdomain.com'
        : 'http://localhost:5173',
      credentials: true,
    },
  });

  // Authentication Middleware
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth.token;
      if (!token) return next(new Error('Authentication error'));

      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findById(decoded.id).select('-password');
      if (!user) return next(new Error('User not found'));

      socket.user = user;
      next();
    } catch (err) {
      next(new Error('Authentication error'));
    }
  });

  io.on('connection', (socket) => {
    console.log(`🔌 User connected: ${socket.id}`);

    // Join a specific chat room
    socket.on('join_room', (roomId) => {
      socket.join(roomId);
      console.log(`🏠 User ${socket.id} joined room: ${roomId}`);
    });

    // Handle sending message
    socket.on('send_message', async (data) => {
      const { senderId, receiverId, text, senderRole, roomId } = data;
      
      try {
        // Save to database
        const message = await Message.create({
          sender: senderId,
          receiver: receiverId,
          text,
          senderRole,
          roomId,
          createdAt: new Date()
        });

        // Broadcast to the room
        io.to(roomId).emit('receive_message', message);
        console.log(`✉️ Message sent in room ${roomId}`);
      } catch (err) {
        console.error('Socket send_message error:', err);
      }
    });

    // Handle typing indicator
    socket.on('typing', (data) => {
      const { roomId, isTyping, userName } = data;
      socket.to(roomId).emit('display_typing', { isTyping, userName });
    });

    // Handle presence
    socket.on('user_online', (userId) => {
      socket.broadcast.emit('user_status_change', { userId, status: 'online' });
    });

    socket.on('disconnect', () => {
      console.log(`🔌 User disconnected: ${socket.id}`);
    });
  });

  return io;
};

export const getIO = () => {
  if (!io) {
    throw new Error('Socket.io not initialized!');
  }
  return io;
};
