const { app, BrowserWindow, ipcMain } = require('electron')
const path = require('path')
const {Chat, Message} = require("../models/models.js");
const {ChatFactory} = require("../factories/factories");
const { dialog } = require('electron');
const fs = require('fs');
const {chatsToJSON} = require('../models/converter-to-json')

const userDataPath = app.getPath('userData');
const chatsFile = path.join(userDataPath, 'chats.json');

const themeFile = path.join(userDataPath, 'theme.json');

let mainWindow
let openedChatId = null;
let chatFactory = new ChatFactory();
let currentTheme = "light";

let chats = [
    // chatFactory.createChat('Ivan', 'd1ram@mail.ru', 87760012345, true)
]

app.whenReady().then(() => {
    currentTheme = loadTheme();

    mainWindow = new BrowserWindow({
        width: 800,
        height: 600,
        minWidth: 600,
        minHeight: 400,
        webPreferences: {
            preload: path.join(__dirname, 'preload.js'),
            contextIsolation: true,
            nodeIntegration: false,
            additionalArguments: [`--theme=${currentTheme}`]
        }
    })
    mainWindow.loadFile(path.join(__dirname, "../html/index.html"));

    initialLoad();
})

function initialLoad() {
    loadChats(chatsFile);
}

ipcMain.on('open-create-chat-window', (event, args) => {
    const createChatWindow = new BrowserWindow({
        parent: mainWindow,
        width: 400,
        height: 400,
        minWidth: 300,
        minHeight: 300,
        modal: true,
        webPreferences: {
            preload: path.join(__dirname, 'preload.js'),
            contextIsolation: true,
            nodeIntegration: false,
            additionalArguments: [`--theme=${currentTheme}`]
        }
    })
    createChatWindow.loadFile(path.join(__dirname, "../html/create-chat.html"));
})
ipcMain.on('open-settings-window', (event, args) => {
    const settingsWindow = new BrowserWindow({
        parent: mainWindow,
        width: 400,
        height: 400,
        minWidth: 200,
        minHeight: 200,
        modal: true,
        webPreferences: {
            preload: path.join(__dirname, 'preload.js'),
            contextIsolation: true,
            nodeIntegration: false,
            additionalArguments: [`--theme=${currentTheme}`]
        }
    })
    settingsWindow.loadFile(path.join(__dirname, "../html/settings.html"));
})
ipcMain.handle('load-json-file', async () => {
    // Открываем диалог
    const { canceled, filePaths } = await dialog.showOpenDialog({
        title: "Select a JSON file",
        filters: [{ name: "JSON", extensions: ["json"] }],
        properties: ['openFile']
    });


    if (canceled || filePaths.length === 0) return { success: false };

    loadChats(filePaths[0]);
});

ipcMain.on("chat-open", (event, chatId) => {
    openedChatId = chatId;
    const chat = chats.find(c => c.id === chatId);
    event.sender.send("chat-opened", {
        messages: chat.messages,
        name: chat.name,
        email: chat.email,
        phone: chat.phone,
        work: chat.work
    });
});
ipcMain.on("get-chats", (event) => {
    event.sender.send("chats-sended", chats);
});

// Слушаем событие от окна и добавляем сообщение, после чего возвращаем его обратно
ipcMain.on('chat-add-message', (event, {text, type}) => {
    const chat = chats.find(c => c.id === openedChatId);
    const message = new Message(text, type);
    chat.messages.push(message);
    event.sender.send("chat-message-added", {
        text: text,
        type: type
    });
    saveChats();
})

ipcMain.on('chat-create', (event, {name, email, phone, work}) => {
    chats.push(chatFactory.createChat(name, email, phone, work));

    BrowserWindow.getAllWindows().forEach(win => {
        win.webContents.send('chats-sended', chats);
    });

    saveChats();
})

ipcMain.on('change-theme', (event, theme) => {
    currentTheme = theme;
    sendTheme();
    saveTheme();
})

function sendTheme(){
    BrowserWindow.getAllWindows().forEach(win => {
        win.webContents.send('theme-changed', currentTheme);
    });
}

function saveChats(){
    const jsonString = chatsToJSON(chats);
    fs.writeFileSync(chatsFile, jsonString);
}
function saveTheme(){
    fs.writeFileSync(themeFile, JSON.stringify({ theme: currentTheme }), 'utf8');
}
function loadTheme(){
    if(!fs.existsSync(themeFile)) return 'light';
    const data = fs.readFileSync(themeFile, 'utf8');
    const obj = JSON.parse(data);
    return obj.theme || 'light';
}
function loadChats(filePath){
    const file = filePath;
    try {
        const data = fs.readFileSync(file, 'utf8');
        const json = JSON.parse(data); // парсим JSON

        const chatsObjects = json.map(c => {
            if (!c.id || !c.name) throw new Error("Invalid chat structure");
            const chat = new Chat(c.id, c.name, c.email, c.phone, c.work);
            if (c.messages) {
                chat.messages = c.messages.map(m => new Message(m.text, m.type));
            }
            return chat;
        });

        chats = chatsObjects;

        mainWindow.webContents.send("chats-sended", chats);

        saveChats();
        return { success: true };
    } catch (err) {
        console.error("Failed to load JSON:", err);
        return { success: false, error: err.message };
    }
}