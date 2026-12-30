let isLogin = true;
let token = localStorage.getItem("accessToken");

if (token) openApp();

function switchMode() {
  isLogin = !isLogin;
  document.getElementById("formTitle").innerText = isLogin ? "Login" : "Register";
  document.getElementById("submitBtn").innerText = isLogin ? "Login" : "Register";
  document.getElementById("switchBtn").innerText = isLogin ? "Go to Register" : "Go to Login";
  document.getElementById("userName").classList.toggle("hidden", isLogin);
}

async function submitAuth() {
  const userName = document.getElementById("userName").value;
  const email = document.getElementById("email").value;
  const password = document.getElementById("password").value;

  const url = isLogin ? "/api/user/login" : "/api/user/register";
  const body = isLogin ? { email, password } : { userName, email, password };

  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body)
  });

  const data = await res.json();
  if (!res.ok) return alert(data.message || "Error");

  if (isLogin) {
    token = data.accessToken;
    localStorage.setItem("accessToken", token);
    openApp();
  } else {
    alert("Registered! Now login.");
    switchMode();
  }
}

function openApp() {
  document.getElementById("authBox").classList.add("hidden");
  document.getElementById("appBox").classList.remove("hidden");
  loadContacts();
}

function logout() {
  localStorage.removeItem("accessToken");
  location.reload();
}

async function loadContacts() {
  const res = await fetch("/api/contacts", {
    headers: { Authorization: "Bearer " + token }
  });

  if (res.status === 401) return logout();

  const list = document.getElementById("list");
  list.innerHTML = "";
  if (!res.ok) return;

  const data = await res.json();
  data.contacts.forEach(c => {
    list.innerHTML += `
      <div class="contact">
        <p><strong>${c.isFavorite ? "★ " : ""}${c.name}</strong></p>
        <p>${c.email} | ${c.phone}</p>
        <button onclick="toggleFav('${c._id}', '${c.name}', '${c.email}', '${c.phone}', ${!c.isFavorite})">
          ${c.isFavorite ? "Unfavorite" : "Favorite"}
        </button>
        <button onclick="editContact('${c._id}', '${c.name}', '${c.email}', '${c.phone}', ${c.isFavorite})">Edit</button>
        <button onclick="deleteContact('${c._id}')">Delete</button>
      </div>
    `;
  });
}

async function addContact() {
  const name = document.getElementById("nameInput").value;
  const email = document.getElementById("emailInput").value;
  const phone = document.getElementById("phoneInput").value;
  const isFavorite = document.getElementById("favInput").checked;

  const res = await fetch("/api/contacts", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: "Bearer " + token
    },
    body: JSON.stringify({ name, email, phone, isFavorite })
  });

  const data = await res.json();
  if (!res.ok) return alert(data.message || "Error");

  document.getElementById("nameInput").value = "";
  document.getElementById("emailInput").value = "";
  document.getElementById("phoneInput").value = "";
  document.getElementById("favInput").checked = false;
  loadContacts();
}

async function toggleFav(id, name, email, phone, isFavorite) {
  await fetch("/api/contacts/" + id, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: "Bearer " + token
    },
    body: JSON.stringify({ name, email, phone, isFavorite })
  });
  loadContacts();
}

async function editContact(id, oldName, oldEmail, oldPhone, isFavorite) {
  const name = prompt("Name:", oldName);
  if (!name) return;
  const email = prompt("Email:", oldEmail);
  if (!email) return;
  const phone = prompt("Phone:", oldPhone);
  if (!phone) return;

  await fetch("/api/contacts/" + id, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: "Bearer " + token
    },
    body: JSON.stringify({ name, email, phone, isFavorite })
  });
  loadContacts();
}

async function deleteContact(id) {
  await fetch("/api/contacts/" + id, {
    method: "DELETE",
    headers: { Authorization: "Bearer " + token }
  });
  loadContacts();
}
