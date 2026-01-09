console.log("Preload loaded!");

const { contextBridge, ipcRenderer} = require("electron");

const themeArg = process.argv.find(arg => arg.startsWith('--theme='));
const initialTheme = themeArg ? themeArg.split('=')[1] : 'light';

contextBridge.exposeInMainWorld('themeAPI', {
    getInitialTheme: () => initialTheme,
    onThemeChange: (callback) => ipcRenderer.on('theme-changed', (e, theme) => callback(theme))
})
contextBridge.exposeInMainWorld('chatAPI', {
    openChat: (chatId) => ipcRenderer.send('chat-open', chatId),
    getChats: () => ipcRenderer.send('get-chats'),
    addMessage: (text, type) => ipcRenderer.send('chat-add-message', { text, type }),
    onChatsGot: (callback) => ipcRenderer.on('chats-sended', (event, data) => callback(data)),
    onChatOpened: (callback) => ipcRenderer.on("chat-opened", (event, data) => callback(data)),
    onMessageAdded: (callback) => ipcRenderer.on('chat-message-added', (event, data) => callback(data))
});

contextBridge.exposeInMainWorld('mainAPI', {
    openCreationWindow: () => ipcRenderer.send('open-create-chat-window'),
    openSettingsWindow: () => ipcRenderer.send('open-settings-window'),
    openJsonWindow: () => ipcRenderer.send('open-json-window'),
})

contextBridge.exposeInMainWorld('creationAPI', {
    createChat: (name, email, phone, work) => ipcRenderer.send('chat-create', {name, email, phone, work}),
})
contextBridge.exposeInMainWorld('settingsAPI', {
    changeTheme: (theme) => ipcRenderer.send('change-theme', theme),
})
contextBridge.exposeInMainWorld('fileAPI', {
    loadJSON: () => ipcRenderer.invoke('load-json-file')
});