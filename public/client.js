/*
Registro de usuario
*/
const registerForm = document.getElementById('registerForm');

if (registerForm) {

registerForm.addEventListener('submit', async (e) => {

e.preventDefault();

const username = document.getElementById('username').value;
const password = document.getElementById('password').value;

const res = await fetch('/register', {

method: 'POST',

headers: {
'Content-Type': 'application/json'
},

body: JSON.stringify({ username, password })

});

const data = await res.json();

document.getElementById('resultado').innerText = JSON.stringify(data);

});
}

/*
Login
*/
const loginForm = document.getElementById('loginForm');

if (loginForm) {

loginForm.addEventListener('submit', async (e) => {

e.preventDefault();

const username = document.getElementById('username').value;
const password = document.getElementById('password').value;

const res = await fetch('/login', {

method: 'POST',

headers: {
'Content-Type': 'application/json'
},

body: JSON.stringify({ username, password })

});

const data = await res.json();

/*
Guardamos el token en localStorage
*/
if (data.token) {

localStorage.setItem('token', data.token);

}

document.getElementById('resultado').innerText = JSON.stringify(data);

});
}

/*
Acceder a perfil protegido
*/
async function obtenerPerfil() {

const token = localStorage.getItem('token');

const res = await fetch('/perfil', {

headers: {
'Authorization': 'Bearer ' + token
}

});

const data = await res.json();

document.getElementById('perfil').innerText = JSON.stringify(data, null, 2);

}