
/* IYF JUJA WE CAN ACADEMY — SITE INTERACTIONS */

"use strict";

const STORAGE_KEY = "iyf_juja_demo_registrations";
const ADMIN_SESSION_KEY = "iyf_juja_demo_admin";
const DEMO_ADMIN_PASSWORD = "@IYF  JUJA";

// MOBILE NAVIGATION

const menuToggle = document.getElementById("menu-toggle");
const mainNav = document.getElementById("main-nav");

menuToggle.addEventListener("click", () => {
  const isOpen = mainNav.classList.toggle("open");

  menuToggle.setAttribute("aria-expanded", String(isOpen));
  menuToggle.setAttribute(
    "aria-label",
    isOpen ? "Close navigation" : "Open navigation"
  );
});

mainNav.querySelectorAll("a").forEach(link => {
  link.addEventListener("click", () => {
    mainNav.classList.remove("open");
    menuToggle.setAttribute("aria-expanded", "false");
  });
});

// FOOTER YEAR

document.getElementById("year").textContent =
  new Date().getFullYear();

// COURSE PRESELECTION

document.querySelectorAll("[data-course]").forEach(link => {
  link.addEventListener("click", () => {
    const courseSelect = document.getElementById("student-course");

    courseSelect.value = link.dataset.course;
  });
});

// GET REGISTRATIONS

function getRegistrations() {
  try {
    const parsed = JSON.parse(
      localStorage.getItem(STORAGE_KEY) || "[]"
    );

    return Array.isArray(parsed) ? parsed : [];

  } catch (error) {
    console.error("Could not read registrations:", error);
    return [];
  }
}

// SAVE REGISTRATIONS

function saveRegistrations(registrations) {
  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify(registrations)
  );
}

// STUDENT REGISTRATION

const registrationForm =
  document.getElementById("registration-form");

const registrationFeedback =
  document.getElementById("registration-feedback");

registrationForm.addEventListener("submit", event => {

  event.preventDefault();

  if (!registrationForm.reportValidity()) return;

  const formData = new FormData(registrationForm);

  const entry = {

    id: (window.crypto && crypto.randomUUID)
      ? crypto.randomUUID()
      : String(Date.now()),

    name: String(formData.get("name")).trim(),

    contact: String(formData.get("contact")).trim(),

    course: String(formData.get("course")).trim(),

    message: String(formData.get("message") || "").trim(),

    submittedAt: new Date().toISOString()

  };

  if (!entry.name || !entry.contact || !entry.course) {

    registrationFeedback.textContent =
      "Please complete all required fields.";

    return;
  }

  try {

    const registrations = getRegistrations();

    registrations.push(entry);

    saveRegistrations(registrations);

    registrationForm.reset();

    registrationFeedback.textContent =
      "Thank you. Your interest has been recorded on this device. The academy will share intake details through its official channels.";

  } catch (error) {

    registrationFeedback.textContent =
      "Your browser could not save this registration. Please contact the academy using WhatsApp.";

  }

});

// ADMINISTRATOR DASHBOARD

const adminLoginForm =
  document.getElementById("admin-login-form");

const adminPassword =
  document.getElementById("admin-password");

const loginFeedback =
  document.getElementById("login-feedback");

const adminDashboard =
  document.getElementById("admin-dashboard");

const exportButton =
  document.getElementById("export-registrations");

const clearButton =
  document.getElementById("clear-registrations");

// SHOW OR HIDE DASHBOARD

function setDashboardVisible(visible) {

  adminDashboard.hidden = !visible;

  adminLoginForm.hidden = visible;

  if (visible) {
    renderRegistrations();
  }

}

// DISPLAY REGISTERED STUDENTS

function renderRegistrations() {

  const registrations = getRegistrations();

  document.getElementById("registration-count").textContent =
    String(registrations.length);

  const tbody = document.getElementById("registration-table");

  tbody.replaceChildren();

  if (!registrations.length) {

    const row = document.createElement("tr");

    const cell = document.createElement("td");

    cell.colSpan = 4;

    cell.textContent =
      "No registrations saved in this browser.";

    row.appendChild(cell);

    tbody.appendChild(row);

    return;
  }

  registrations.slice().reverse().forEach(item => {

    const row = document.createElement("tr");

    [
      item.name,
      item.contact,
      item.course,
      new Date(item.submittedAt).toLocaleDateString()
    ].forEach(value => {

      const cell = document.createElement("td");

      cell.textContent = value || "";

      row.appendChild(cell);

    });

    tbody.appendChild(row);

  });

}

// ADMINISTRATOR LOGIN

adminLoginForm.addEventListener("submit", event => {

  event.preventDefault();

  if (adminPassword.value === DEMO_ADMIN_PASSWORD) {

    sessionStorage.setItem(ADMIN_SESSION_KEY, "1");

    loginFeedback.textContent = "";

    adminPassword.value = "";

    setDashboardVisible(true);

  } else {

    loginFeedback.textContent =
      "Incorrect password. Access denied.";

    adminPassword.value = "";

    adminPassword.focus();

  }

});

// ADMINISTRATOR LOGOUT

document.getElementById("admin-logout").addEventListener("click", () => {

  sessionStorage.removeItem(ADMIN_SESSION_KEY);

  setDashboardVisible(false);

  loginFeedback.textContent =
    "You have been logged out.";

});

// CHECK EXISTING ADMIN SESSION

if (sessionStorage.getItem(ADMIN_SESSION_KEY) === "1") {

  setDashboardVisible(true);

} else {

  setDashboardVisible(false);

}

// EXPORT STUDENT RECORDS TO CSV

exportButton.addEventListener("click", () => {

  const registrations = getRegistrations();

  if (!registrations.length) {

    alert("There are no registrations to export on this browser.");

    return;
  }

  const columns = [
    "Name",
    "Contact",
    "Course",
    "Additional information",
    "Submitted"
  ];

  const rows = registrations.map(item => [

    item.name,
    item.contact,
    item.course,
    item.message,
    item.submittedAt

  ]);

  const csvCell = value =>
    `"${String(value ?? "").replace(/"/g, '""')}"`;

  const csv = [columns, ...rows]
    .map(row => row.map(csvCell).join(","))
    .join("\r\n");

  const blob = new Blob(
    ["\uFEFF" + csv],
    { type: "text/csv;charset=utf-8;" }
  );

  const url = URL.createObjectURL(blob);

  const anchor = document.createElement("a");

  anchor.href = url;

  anchor.download = "IYF-Juja-registrations.csv";

  document.body.appendChild(anchor);

  anchor.click();

  anchor.remove();

  URL.revokeObjectURL(url);

});

// CLEAR REGISTRATION RECORDS

clearButton.addEventListener("click", () => {

  const confirmed = window.confirm(
    "Delete all registration records saved in this browser? This cannot be undone."
  );

  if (!confirmed) return;

  localStorage.removeItem(STORAGE_KEY);

  renderRegistrations();

});
