import { User } from './models.js';

document.addEventListener('DOMContentLoaded', () => {
    
    if (getCurrentUser()) {
        window.location.href = 'index.html';
        return;
    }

    const tabs = document.querySelectorAll('.auth-tab');
    const loginForm = document.getElementById('login-form');
    const registerForm = document.getElementById('register-form');

    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            tabs.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');

            if (tab.dataset.target === 'login') {
                loginForm.style.display = 'block';
                registerForm.style.display = 'none';
            } else {
                loginForm.style.display = 'none';
                registerForm.style.display = 'block';
            }
        });
    });

    loginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const email = document.getElementById('login-email').value.trim();
        const password = document.getElementById('login-password').value.trim();
        const errorEl = document.getElementById('login-error');

        if (!validateEmail(email) || !password) {
            showError(errorEl, 'Пожалуйста, заполните все поля корректно.');
            return;
        }

        const users = getUsers();
        const user = users.find(u => u.email === email && u.password === password);

        if (user) {
            setCurrentUser(user);
            window.location.href = 'index.html';
        } else {
            showError(errorEl, 'Неверный email или пароль.');
        }
    });

    registerForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const name = document.getElementById('reg-name').value.trim();
        const email = document.getElementById('reg-email').value.trim();
        const password = document.getElementById('reg-password').value.trim();
        const errorEl = document.getElementById('reg-error');

        if (!name || !validateEmail(email) || password.length < 6) {
            showError(errorEl, 'Проверьте правильность введенных данных (пароль мин. 6 символов).');
            return;
        }

        const users = getUsers();
        if (users.find(u => u.email === email)) {
            showError(errorEl, 'Пользователь с таким email уже существует.');
            return;
        }

        const newUser = new User(email, password, name);
        users.push(newUser);
        saveUsers(users);

        setCurrentUser(newUser);
        window.location.href = 'index.html';
    });
});

function validateEmail(email) {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
}

function showError(el, msg) {
    el.textContent = msg;
    el.style.display = 'block';
    setTimeout(() => {
        el.style.display = 'none';
    }, 5000);
}

function getUsers() {
    return JSON.parse(localStorage.getItem('users') || '[]');
}

function saveUsers(users) {
    localStorage.setItem('users', JSON.stringify(users));
}

export function getCurrentUser() {
    const userStr = localStorage.getItem('currentUser');
    return userStr ? JSON.parse(userStr) : null;
}

export function setCurrentUser(user) {
    localStorage.setItem('currentUser', JSON.stringify(user));
}

export function logout() {
    localStorage.removeItem('currentUser');
    window.location.reload();
}
