const db = require('../../config/db.js')
class User {
    addRooms(room) {
        return new Promise((resolve, reject) => {
            db.query('INSERT INTO rooms (room_name) VALUES (?)', [room], (err2, res2) => {
                if (err2) return reject(err2);
                resolve(res2)
            });
        })
    }
    insertMsg(userId, roomId, message) {
        return new Promise((resolve, reject) => {
            db.query('INSERT INTO messages (user_id,room_id,message) VALUES (?,?,?)', [userId, roomId, message], (err, res) => {
                if (err) return reject(err);
                resolve(res);
            })
        })
    }
    insertUser(id, username, email, roomId) {
        return new Promise((resolve, reject) => {
            db.query(
                'INSERT INTO users (socket_id, username,email, room_id) VALUES (?, ?,?, ?)',
                [id, username, email, roomId],
                (err, res) => {
                    if (err) return reject(err);
                    resolve({ id: res.insertId, username, room: roomId });
                }
            );
        })
    }
    getCurrentUser(id) {
        return new Promise((resolve, reject) => {
            db.query('SELECT * FROM users WHERE socket_id = ?', [id], (err, res) => {
                if (err) return reject(err);
                resolve(res[0]);
            });
        });
    }
    findByemail(email) {
        return new Promise((resolve, reject) => {
            db.query('SELECT * FROM users where email=?', [email], (err, res) => {
                if (err) return reject(err);
                resolve(res[0]);
            });
        })
    }
    UpdateUser(socket_id, room_id, email){
        return new Promise((resolve, reject) => {
            db.query('UPDATE users SET socket_id = ?, room_id = ?, is_online = 1 WHERE email = ?', 
                [socket_id, room_id, email], 
                (err, res) => {
                    if (err) return reject(err);
                    resolve(res);
                }
            );
        });
    }
    userLeave(id) {
        return new Promise((resolve, reject) => {
            db.query('SELECT * FROM users WHERE socket_id = ?', [id], (err, res) => {
                if (err) return reject(err);
                if (res.length === 0) return resolve(null);

                const user = res[0];
                db.query('UPDATE users SET is_online = 0 WHERE socket_id = ?', [id], err2 => {
                    if (err2) return reject(err2);
                    resolve(user);
                });
            });
        });
    }
    getUserRooms(roomId) {
        return new Promise((resolve, reject) => {
            db.query('SELECT * FROM users WHERE room_id = ? AND is_online=1', [roomId], (err, users) => {
                if (err) return reject(err);
                resolve(users);
            });
        });
    }
    getRoomName(roomId) {
        return new Promise((resolve, reject) => {
            db.query('SELECT room_name FROM rooms WHERE id = ?', [roomId], (err, res) => {
                if (err) reject(err);
                else resolve(res[0]);
            });
        })
    }
    getRoomIdByName(room) {
        return new Promise((resolve, reject) => {
            db.query('SELECT id FROM rooms WHERE room_name = ?', [room], (err, res) => {
                if (err) reject(err);
                else resolve(res[0]);
            });
        })
    }
}
module.exports = {
    User
};

