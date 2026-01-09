let currentTheme = window.themeAPI.getInitialTheme();
changeTheme();

// Подписка на динамические изменения темы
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

const toggle = document.getElementById('theme-toggle');

if (currentTheme === 'dark') {
    toggle.checked = true;
}

toggle.addEventListener('change', () => {
    const theme = toggle.checked ? 'dark' : 'light';
    console.log("Pressed toggle-button. Theme now: ", theme);
    window.settingsAPI.changeTheme(theme);
});