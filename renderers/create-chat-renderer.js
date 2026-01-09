let currentTheme = window.themeAPI.getInitialTheme();
changeTheme();

window.themeAPI.onThemeChange((theme) => {
    currentTheme = theme;
    changeTheme();
});

function changeTheme(){
    document.getElementById('theme-link').href =
        currentTheme === 'dark' ? '../cs/dark.css' : '../cs/light.css';
}

document.getElementById("btn-close").addEventListener("click", function() {
    close()
})
document.getElementById("btn-confirm-creation").addEventListener("click", function() {
    const name = document.getElementById('input-chat-name');
    const email = document.getElementById('input-chat-email');
    const phone = document.getElementById('input-chat-phone');
    const work = document.getElementById('input-chat-work');
    window.creationAPI.createChat(name.value.trim(), email.value.trim(), phone.value.trim(), work.checked);
    close();
})
