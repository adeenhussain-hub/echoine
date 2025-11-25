const express = require('express');
const app = express();
const db = require('./config/db');
const formatMessage = require('./public/js/message.js');
const { User } = require('./public/js/user.js');
const http = require('http');
const path = require('path');
const socketio = require('socket.io');
const PORT = process.env.PORT || 4000;
const server = http.createServer(app);
const io = socketio(server);

app.use(express.static(path.join(__dirname, 'public')));

const bot = "EchoLine";
const userModel = new User();
io.on('connection', (socket) => {
    console.log('New WebSocket connection:', socket.id);

    socket.on('joinRoom', async ({ username, email, room }) => {
        try {
            let roomId;
            const roomResult = await userModel.getRoomIdByName(room);
            if (!roomResult) {
                const res = await userModel.addRooms(room);
                roomId = res.insertId;
            } else {
                roomId = roomResult.id;
            }

            const findUser = await userModel.findByemail(email);
            let user;
            if (findUser) {
                await userModel.UpdateUser(socket.id, roomId, email);
                user = await userModel.getCurrentUser(socket.id);
            } else {
                user = await userModel.insertUser(socket.id, username, email, roomId);
            }
            console.log('User joined:', user);

            socket.join(roomId);

            socket.emit('msg', formatMessage(bot, `Welcome ${username} to EchoLine`));

            socket.broadcast
                .to(roomId)
                .emit('msg', formatMessage(bot, `${username} has joined the room`));

            // FIX: Use roomId consistently instead of user.room
            const users = await userModel.getUserRooms(roomId);
            io.to(roomId).emit('getInfo', { room: room, users });
        } catch (err) {
            console.error('JoinRoom Error:', err);
        }
    });

    socket.on('chatMsg', async (msg) => {
        try {
            const user = await userModel.getCurrentUser(socket.id);
            if (!user) return console.log('User not found for socket:', socket.id);

            // const roomResult = await userModel.getRoomName(user.room_id);

            await userModel.insertMsg(user.id, user.room_id, msg);

            io.to(user.room_id).emit('msg', formatMessage(user.username, msg));
            console.log('Message from', user.username, ':', msg);
        } catch (err) {
            console.error('ChatMsg Error:', err);
        }
    });

    socket.on('disconnect', async () => {
        try {
            const user = await userModel.userLeave(socket.id);
            if (user) {
                const room = await userModel.getRoomName(user.room_id);
                io.to(user.room_id).emit('msg', formatMessage(bot, `${user.username} has left the chat`));
                const users = await userModel.getUserRooms(user.room_id);
                io.to(user.room_id).emit('getInfo', { room: room.room_name, users });
            }
        }
        catch (err) {
            console.error("Disconnect Error:", err);
        }
    });
});

server.listen(PORT, () => console.log(`Server running at http://localhost:${PORT}`));
