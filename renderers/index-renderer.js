const leftPanelChatsContainer = document.getElementById('left-panel-chats');
const leftPanel = document.getElementById('left-panel');
const chatArea = document.getElementById('chat-area');
const chatPlaceHolder = document.getElementById('chat-placeholder');
const messagesContainer = document.getElementById('div-messages');

const chatTitle = document.getElementById('chat-title');
const chatEmail = document.getElementById('chat-email');
const chatPhone = document.getElementById('chat-phone');
const chatWork = document.getElementById('chat-work');
const input = document.getElementById('input-message');

let currentTheme = window.themeAPI.getInitialTheme();
changeTheme(currentTheme);

// FUN FOR CHANGING THEME
function changeTheme(){
    document.getElementById('theme-link').href =
        currentTheme === 'dark' ? '../cs/dark.css' : '../cs/light.css';
}

// MAKING INVISIBLE CHAT AREA SO THAT WE CAN SEE PLACEHOLDER
chatArea.classList.toggle('hidden');

//THEME CHANGE
window.themeAPI.onThemeChange((theme) => {
    currentTheme = theme;
    changeTheme();
});
// LOAD CHATS
window.chatAPI.getChats();
window.chatAPI.onChatsGot((chats) => {
    while (leftPanelChatsContainer.firstChild) {
        leftPanelChatsContainer.removeChild(leftPanelChatsContainer.firstChild);
    }
    for (let i = 0; i < chats.length; i++) {
        const chat = document.createElement('li');
        chat.className = 'chat-item list-group-item';

        chat.addEventListener('click', (event) => {
            openChat(chats[i].id);
        })
        chat.textContent = chats[i].name;
        leftPanelChatsContainer.appendChild(chat);
    }
});

// FUNCTION OPEN CHAT
function openChat(chatId) {
    window.chatAPI.openChat(chatId);
}

// TOGGLE CHAT PLACEHOLDER
function toggleChatPlaceHolder(){
    chatArea.classList.toggle('hidden');
    chatPlaceHolder.classList.toggle('hidden');
}

// WHEN WE GET INFO FROM MAIN ON OPENING CHAT
window.chatAPI.onChatOpened((data) => {
    const { messages, name, email, phone, work } = data;

    if (chatArea.classList.contains('hidden')) {
        toggleChatPlaceHolder();
    }

    while (messagesContainer.firstChild) {
        messagesContainer.removeChild(messagesContainer.firstChild);
    }

    chatTitle.textContent = name;
    chatEmail.textContent = email;
    chatPhone.textContent = phone;
    chatWork.textContent = (work? "Work" : "Personal");

    for (let msg of messages) {
        const newMsg = document.createElement('div');
        newMsg.className = "message " + msg.type;
        newMsg.textContent = msg.text;

        messagesContainer.appendChild(newMsg);
    }

    messagesContainer.scrollTop = messagesContainer.scrollHeight;
});

//TOGGLE VISIBILITY OF LEFT PANEL
document.getElementById('toggleLeft').addEventListener('click', () => {
    leftPanel.classList.toggle('hidden')
})

//SEND MESSAGE
document.getElementById('btn-send').addEventListener('click', () => {
    if (!input.value.trim()) return;
    window.chatAPI.addMessage(input.value.trim(),"outgoing");
})
//GET MESSAGE (TEST)
document.getElementById('btn-get').addEventListener('click', () => {
    if (!input.value.trim()) return;
    window.chatAPI.addMessage(input.value.trim(),"incoming");
})
//WHEN MESSAGE ARRIVES (GET OR SEND)
window.chatAPI.onMessageAdded((data) => {
    const {text, type} = data;

    const newMsg = document.createElement("div");
    newMsg.textContent = text;
    newMsg.className = "message " + type;

    messagesContainer.appendChild(newMsg);
    messagesContainer.scrollTop = messagesContainer.scrollHeight;

    input.value = "";
})
//OPEN CREATION WINDOW
document.getElementById('btn-new-chat').addEventListener('click', () => {
    window.mainAPI.openCreationWindow();
})
//OPEN SETTINGS WINDOW
document.getElementById('btn-open-settings').addEventListener('click', () => {
    window.mainAPI.openSettingsWindow();
})
//LOAD JSON
document.getElementById('btn-load-json').addEventListener('click', async() => {
    const result = await window.fileAPI.loadJSON();

    if (!result.success) {
        alert("Failed to load JSON: " + (result.error || ""));
        return;
    }

    const chats = result.data;
    console.log("Loaded chats:", chats);

    // Преобразуем JSON в Chat объекты и обновляем главное окно
    window.chatAPI.setChats(chats);

    toggleChatPlaceHolder();
})