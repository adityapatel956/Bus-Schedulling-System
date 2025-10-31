const $ = (s) => document.querySelector(s);

const USERS_KEY = "users";
const CURRENT_USER = "currentUser";
const BUSES_KEY = "buses";
const ROUTES_KEY = "routes";
const SCHEDULES_KEY = "schedules";

function read(key) {
  return JSON.parse(localStorage.getItem(key) || "[]");
}

function write(key, data) {
  localStorage.setItem(key, JSON.stringify(data));
}

function uid() {
  return Date.now().toString(36);
}

// --- AUTH ---
function initAuth() {
  const loginForm = $("#login-form");
  const regForm = $("#register-form");

  $("#show-register").onclick = (e) => {
    e.preventDefault();
    loginForm.classList.add("hidden");
    regForm.classList.remove("hidden");
  };

  $("#show-login").onclick = (e) => {
    e.preventDefault();
    regForm.classList.add("hidden");
    loginForm.classList.remove("hidden");
  };

  loginForm.onsubmit = (e) => {
    e.preventDefault();
    const users = read(USERS_KEY);
    const u = $("#login-username").value.trim();
    const p = $("#login-password").value;
    const user = users.find((x) => x.username === u && x.password === p);
    if (user) {
      localStorage.setItem(CURRENT_USER, JSON.stringify(user));
      window.location.href = "dashboard.html";
    } else alert("Invalid credentials!");
  };

  regForm.onsubmit = (e) => {
    e.preventDefault();
    const users = read(USERS_KEY);
    const u = $("#reg-username").value.trim();
    const p = $("#reg-password").value;
    const name = $("#reg-name").value.trim() || u;
    if (users.find((x) => x.username === u)) return alert("Username exists!");
    users.push({ id: uid(), username: u, password: p, name });
    write(USERS_KEY, users);
    localStorage.setItem(CURRENT_USER, JSON.stringify({ username: u, name }));
    window.location.href = "dashboard.html";
  };
}

// --- DASHBOARD ---
function initDashboard() {
  const user = JSON.parse(localStorage.getItem(CURRENT_USER));
  if (!user) return (window.location.href = "index.html");
  $("#user-greet").textContent = `Hello, ${user.name}!`;
  $("#logout-btn").onclick = () => {
    localStorage.removeItem(CURRENT_USER);
    window.location.href = "index.html";
  };

  renderAll();

  $("#bus-form").onsubmit = (e) => {
    e.preventDefault();
    const number = $("#bus-number").value.trim();
    const capacity = $("#bus-capacity").value;
    if (!number) return;
    const buses = read(BUSES_KEY);
    const exist = buses.find((b) => b.number === number);
    if (exist) exist.capacity = capacity;
    else buses.push({ id: uid(), number, capacity });
    write(BUSES_KEY, buses);
    $("#bus-form").reset();
    renderBuses();
  };

  $("#route-form").onsubmit = (e) => {
    e.preventDefault();
    const name = $("#route-name").value.trim();
    const stops = $("#route-stops").value.split(",").map((s) => s.trim());
    const routes = read(ROUTES_KEY);
    const exist = routes.find((r) => r.name === name);
    if (exist) exist.stops = stops;
    else routes.push({ id: uid(), name, stops });
    write(ROUTES_KEY, routes);
    $("#route-form").reset();
    renderRoutes();
  };

  $("#sched-form").onsubmit = (e) => {
    e.preventDefault();
    const busId = $("#sched-bus").value;
    const routeId = $("#sched-route").value;
    const time = $("#sched-time").value;
    if (!busId || !routeId || !time) return alert("Please fill all fields!");
    const schedules = read(SCHEDULES_KEY);
    schedules.push({ id: uid(), busId, routeId, time });
    write(SCHEDULES_KEY, schedules);
    $("#sched-form").reset();
    renderSchedules();
  };
}

function renderAll() {
  renderBuses();
  renderRoutes();
  renderSchedules();
  populateSelects();
}

function renderBuses() {
  const buses = read(BUSES_KEY);
  $("#buses-table").innerHTML =
    "<tr><th>Bus No</th><th>Capacity</th><th>Action</th></tr>" +
    buses
      .map(
        (b) =>
          `<tr><td>${b.number}</td><td>${b.capacity}</td><td><button class='btn-inline' onclick='deleteBus(\"${b.id}\")'>Delete</button></td></tr>`
      )
      .join("");
  populateSelects();
}

function renderRoutes() {
  const routes = read(ROUTES_KEY);
  $("#routes-table").innerHTML =
    "<tr><th>Route</th><th>Stops</th><th>Action</th></tr>" +
    routes
      .map(
        (r) =>
          `<tr><td>${r.name}</td><td>${r.stops.join(" → ")}</td><td><button class='btn-inline' onclick='deleteRoute(\"${r.id}\")'>Delete</button></td></tr>`
      )
      .join("");
  populateSelects();
}

function renderSchedules() {
  const buses = read(BUSES_KEY);
  const routes = read(ROUTES_KEY);
  const schedules = read(SCHEDULES_KEY);
  $("#schedules-table").innerHTML =
    "<tr><th>Bus</th><th>Route</th><th>Time</th><th>Action</th></tr>" +
    schedules
      .map((s) => {
        const bus = buses.find((b) => b.id === s.busId);
        const route = routes.find((r) => r.id === s.routeId);
        return `<tr><td>${bus ? bus.number : "(Deleted)"}</td><td>${
          route ? route.name : "(Deleted)"
        }</td><td>${s.time}</td><td><button class='btn-inline' onclick='deleteSchedule(\"${s.id}\")'>Delete</button></td></tr>`;
      })
      .join("");
}

function populateSelects() {
  const buses = read(BUSES_KEY);
  const routes = read(ROUTES_KEY);
  $("#sched-bus").innerHTML =
    `<option value=\"\">Select Bus</option>` +
    buses.map((b) => `<option value=\"${b.id}\">${b.number}</option>`).join("");
  $("#sched-route").innerHTML =
    `<option value=\"\">Select Route</option>` +
    routes.map((r) => `<option value=\"${r.id}\">${r.name}</option>`).join("");
}

// Delete
function deleteBus(id) {
  write(BUSES_KEY, read(BUSES_KEY).filter((b) => b.id !== id));
  renderBuses();
  renderSchedules();
}

function deleteRoute(id) {
  write(ROUTES_KEY, read(ROUTES_KEY).filter((r) => r.id !== id));
  renderRoutes();
  renderSchedules();
}

function deleteSchedule(id) {
  write(SCHEDULES_KEY, read(SCHEDULES_KEY).filter((s) => s.id !== id));
  renderSchedules();
}

document.addEventListener("DOMContentLoaded", () => {
  if (document.querySelector("#login-form")) initAuth();
  if (document.querySelector(".topbar")) initDashboard();
});
