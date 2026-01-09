const {Chat} = require('../models/models');
class ChatFactory {
    constructor() {
        this.id = 0;
    }
    createChat(name, email, phone, work) {
        const chat = new Chat(this.id, name, email, phone, work);
        this.id++;
        return chat;
    }
}

module.exports = {ChatFactory}