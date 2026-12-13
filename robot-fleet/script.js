const initialRobots = [
  { id: "R-01", name: "Alpha", battery: 92, speed: 1.5, status: "moving", x: 16, y: 52, direction: 1, distance: 0, temp: 32 },
  { id: "R-02", name: "Beta", battery: 78, speed: 1, status: "moving", x: 40, y: 35, direction: 1, distance: 0, temp: 29 },
  { id: "R-03", name: "Gamma", battery: 65, speed: 2, status: "moving", x: 65, y: 68, direction: -1, distance: 0, temp: 35 },
  { id: "R-04", name: "Delta", battery: 24, speed: 0.75, status: "idle", x: 84, y: 48, direction: -1, distance: 0, temp: 26 }
];

let robots = initialRobots.map(robot => ({ ...robot }));
let selectedId = "R-01";
let running = true;
const map = document.getElementById("map");
const select = document.getElementById("robot-select");
const filter = document.getElementById("filter");
const robotButtons = {};

for (const robot of robots) {
  const option = document.createElement("option");
  option.value = robot.id;
  option.textContent = robot.id + " · " + robot.name;
  select.appendChild(option);

  const button = document.createElement("button");
  button.textContent = robot.id;
  button.className = "robot";
  button.addEventListener("click", () => chooseRobot(robot.id));
  map.appendChild(button);
  robotButtons[robot.id] = button;
}

function chooseRobot(id) {
  selectedId = id;
  select.value = id;
  document.getElementById("action-message").textContent = "Controls affect the simulation only.";
  render();
}

function getSelectedRobot() {
  return robots.find(robot => robot.id === selectedId);
}

function render() {
  const active = robots.filter(robot => robot.status === "moving").length;
  const average = robots.reduce((sum, robot) => sum + robot.battery, 0) / robots.length;
  const distance = robots.reduce((sum, robot) => sum + robot.distance, 0);
  const alerts = robots.filter(robot => robot.battery < 25).length;

  document.getElementById("active-count").textContent = active + " / " + robots.length;
  document.getElementById("average-battery").textContent = Math.round(average) + "%";
  document.getElementById("distance").textContent = distance.toFixed(1) + " m";
  document.getElementById("alert-count").textContent = alerts;

  for (const robot of robots) {
    const button = robotButtons[robot.id];
    button.style.left = robot.x + "%";
    button.style.top = robot.y + "%";
    button.className = "robot " + robot.status;
    button.classList.toggle("selected-unit", robot.id === selectedId);
    button.setAttribute("aria-label", robot.id + ", " + robot.status);
    button.setAttribute("aria-pressed", String(robot.id === selectedId));
  }

  const robot = getSelectedRobot();
  document.getElementById("unit-name").textContent = robot.id + " · " + robot.name;
  document.getElementById("unit-status").textContent = robot.status;
  document.getElementById("unit-battery").textContent = Math.round(robot.battery) + "%";
  document.getElementById("battery-fill").style.width = robot.battery + "%";
  document.getElementById("battery-fill").style.background = robot.battery < 25 ? "#ff9d91" : "#62ddc5";
  document.getElementById("unit-temp").textContent = robot.temp.toFixed(1) + "°C";
  document.getElementById("unit-speed").textContent = (robot.status === "moving" ? robot.speed : 0) + " m/s";
  document.getElementById("speed").value = robot.speed;
  document.getElementById("toggle-unit").textContent = robot.status === "moving" ? "Stop robot" : "Start robot";
  renderTable();
}

function renderTable() {
  const table = document.getElementById("robot-table");
  table.replaceChildren();
  for (const robot of robots) {
    if (filter.value === "low" && robot.battery >= 25) continue;
    if (!["all", "low"].includes(filter.value) && filter.value !== robot.status) continue;

    const row = table.insertRow();
    const values = [robot.id + " · " + robot.name, robot.status, Math.round(robot.battery) + "%", (robot.status === "moving" ? robot.speed : 0) + " m/s", robot.temp.toFixed(1) + "°C", robot.distance.toFixed(1) + " m"];
    values.forEach((value, index) => {
      const cell = row.insertCell();
      cell.textContent = value;
      if (index === 1) cell.className = "state " + robot.status;
      if (index === 2 && robot.battery < 25) cell.className = "low";
    });
  }
  if (!table.rows.length) {
    const cell = table.insertRow().insertCell();
    cell.colSpan = 6;
    cell.textContent = "No units match this filter.";
  }
}

// A timer updates simulated object state once per second.
function tick() {
  if (!running) return;
  for (const robot of robots) {
    if (robot.status === "moving") {
      robot.x += robot.direction * robot.speed * 1.3;
      if (robot.x >= 90 || robot.x <= 10) {
        robot.x = Math.max(10, Math.min(90, robot.x));
        robot.direction *= -1;
      }
      robot.distance += robot.speed;
      robot.battery = Math.max(0, robot.battery - robot.speed * 0.055);
      robot.temp = Math.min(49, robot.temp + 0.025);
      if (robot.battery === 0) robot.status = "idle";
    } else if (robot.status === "charging") {
      robot.battery = Math.min(100, robot.battery + 1);
      if (robot.battery === 100) robot.status = "idle";
    }
    if (robot.status !== "moving") robot.temp = Math.max(25, robot.temp - 0.04);
  }
  render();
}

select.addEventListener("change", () => chooseRobot(select.value));
filter.addEventListener("change", renderTable);

document.getElementById("speed").addEventListener("input", event => {
  const robot = getSelectedRobot();
  robot.speed = Number(event.target.value);
  if (robot.speed === 0 && robot.status === "moving") robot.status = "idle";
  render();
});

document.getElementById("toggle-unit").addEventListener("click", () => {
  const robot = getSelectedRobot();
  if (robot.status === "moving") {
    robot.status = "idle";
  } else if (robot.battery > 0) {
    if (robot.speed === 0) robot.speed = 1;
    robot.status = "moving";
  } else {
    document.getElementById("action-message").textContent = "Battery empty. Charge the robot first.";
  }
  render();
});

document.getElementById("charge").addEventListener("click", () => {
  const robot = getSelectedRobot();
  robot.status = "charging";
  document.getElementById("action-message").textContent = "Charging at 1% per simulated second.";
  render();
});

document.getElementById("pause").addEventListener("click", event => {
  running = !running;
  event.target.textContent = running ? "Pause simulation" : "Resume simulation";
  document.getElementById("run-status").textContent = running ? "● Running" : "● Paused";
});

document.getElementById("reset").addEventListener("click", () => {
  robots = initialRobots.map(robot => ({ ...robot }));
  chooseRobot("R-01");
  filter.value = "all";
  render();
});

render();
setInterval(tick, 1000);
