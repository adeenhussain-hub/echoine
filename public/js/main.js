const form = document.getElementById('chat-form')
const chatMsg = document.querySelector('.messages-container');
const roomName = document.querySelector('.room-badge');
const userList = document.querySelector('.users-list');

const { username, email, room } = Qs.parse(location.search, { ignoreQueryPrefix: true });
console.log('Emailll ==============================',email)
const socket = io();
socket.emit('joinRoom', ({ username,email, room }))
// console.log(room)
socket.on('msg', message => {
    console.log(message);
    outputMessage(message);
    chatMsg.scrollTop = chatMsg.scrollHeight;
})
socket.on('getInfo', ({ room, users}) => {
    getRoom(room)
    getUserList(users)
})
form.addEventListener('submit', e => {
    e.preventDefault();
    const value = e.target.elements.msg.value;

    socket.emit('chatMsg', value)
    // console.log(value)
    e.target.elements.msg.value = '';
})

function outputMessage(message) {
    console.log('Message:-------------------------------->>>',message)
    const div = document.createElement('div');
    div.classList.add('message');
    div.innerHTML = `<div class="message-avatar">${message.profileName}</div>
                        <div class="message-content">
                            <div class="message-header">
                                <span class="message-author">${message.username}</span>
                                <span class="message-time">${message.time}</span>
                            </div>
                            <div class="message-text">
                                ${message.msg}
                            </div>
                        </div>`;
    document.querySelector('.messages-container').appendChild(div);
}

function getRoom(room) {
    roomName.innerText = room;
}
function getUserList(users) {
    userList.innerHTML = '';
    users.forEach(u => {
        const li = document.createElement('li');
        li.classList.add('user-item');
        li.innerHTML = `
            <div class="user-avatar">${u.username.charAt(0).toUpperCase()}</div>
            <span class="user-name">${u.username}</span>
        `;
        userList.appendChild(li);
    });
}
