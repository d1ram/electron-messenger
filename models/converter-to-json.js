const { Chat, Message } = require("./models");

// Преобразовать один объект Message в простой объект
function messageToPlain(message) {
    return {
        text: message.text,
        type: message.type,
        timestamp: message.timestamp
    };
}

// Преобразовать один объект Chat в простой объект
function chatToPlain(chat) {
    return {
        id: chat.id,
        name: chat.name,
        email: chat.email,
        phone: chat.phone,
        work: chat.work,
        messages: chat.messages.map(messageToPlain)
    };
}

// Преобразовать массив чатов в JSON строку
function chatsToJSON(chatsArray) {
    const plainChats = chatsArray.map(chatToPlain);
    return JSON.stringify(plainChats, null, 2);
}

module.exports = { chatsToJSON };
