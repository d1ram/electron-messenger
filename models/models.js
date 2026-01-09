class Message {
    constructor(text, type) {
        this.text = text;
        this.type = type;
        this.timestamp = Date.now();
    }
}
class Chat {
    constructor(id, name, email, phone, work) {
        this.id = id;
        this.name = name;
        this.messages = [];
        this.email = email;
        this.phone = phone;
        this.work = work;
    }

    addMessage(message) {
        this.messages.push(new Message(message));
    }
}

module.exports = { Chat, Message };
