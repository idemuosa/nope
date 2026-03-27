require('dotenv').config();
const express = require('express');
const http = require('http');
const cors = require('cors');
const { Server } = require('socket.io');
const { triggerPushNotification } = require('./services/notifications');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
    cors: {
        origin: "*",
        methods: ["GET", "POST"]
    }
});

app.use(cors());
app.use(express.json());

// Multi-tenant middleware
const tenantResolver = require('./middleware/tenant');
app.use(tenantResolver);

// Routes
const authRoutes = require('./routes/auth');
const analyticsRoutes = require('./routes/analytics');
const postRoutes = require('./routes/posts');
const socialRoutes = require('./routes/social');
app.use('/auth', authRoutes);
app.use('/analytics', analyticsRoutes);
app.use('/posts', postRoutes);
app.use('/social', socialRoutes);
app.use('/uploads', express.static('uploads'));

app.get('/', (req, res) => {
    res.send(`Dynamic Multi-Tenant Chat Server - Company: ${req.companyId || 'Global'}`);
});

// Socket.io for Real-time Chat & WebRTC Signaling
io.on('connection', (socket) => {
    const companyId = socket.handshake.query.companyId || 'global';
    const userId = socket.handshake.query.userId;
    
    console.log(`User ${userId} connected to company ${companyId}`);

    // Join company-specific room
    socket.join(`company_${companyId}`);
    
    // Join user-specific room for private messages
    if (userId) socket.join(`user_${userId}`);

    // Handle Messages
    socket.on('message', (data) => {
        // Broadcast to specific company or target user
        const targetRoom = `user_${data.to}`;
        io.to(targetRoom).emit('message', {
            from: userId,
            text: data.text,
            timestamp: new Date()
        });

        // Trigger Push Notification if user is not in the room (simulated logic)
        triggerPushNotification(data.to, `New message from ${userId}: ${data.text}`);
    });

    // WebRTC Signaling
    socket.on('webrtc-signal', (data) => {
        io.to(`user_${data.to}`).emit('webrtc-signal', {
            from: userId,
            signal: data.signal
        });
    });

    // Typing Indicator
    socket.on('typing', (data) => {
        io.to(`user_${data.to}`).emit('typing', {
            from: userId,
            isTyping: data.isTyping
        });
    });

    // Social Reactions & Message Actions
    socket.on('reaction', (data) => {
        const targetRoom = data.to ? `user_${data.to}` : `company_${companyId}`;
        io.to(targetRoom).emit('reaction', {
            messageId: data.messageId,
            emoji: data.emoji,
            from: userId
        });
    });

    socket.on('delete-message', (data) => {
        io.to(`user_${data.to}`).emit('delete-message', {
            messageId: data.messageId,
            from: userId
        });
    });

    socket.on('disconnect', () => {
        console.log(`User ${userId} disconnected`);
    });
});

const PORT = process.env.PORT || 4000;
server.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
