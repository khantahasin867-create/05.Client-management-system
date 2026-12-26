Storage.init();

let projFilter = "all";

const sidebar = document.getElementById("sidebar");
const pageTitle = document.getElementById("pageTitle");
document.getElementById("currentDate").textContent = new Date().toLocaleDateString("en-US", {
  weekday: "short", year: "numeric", month: "short", day: "numeric",
});

function showToast(msg) {
  const container = document.getElementById("toastContainer");
  const toast = document.createElement("div");
  toast.className = "toast";
  toast.textContent = msg;
  container.appendChild(toast);
  setTimeout(() => toast.remove(), 3000);
}

function openModal(id) { document.getElementById(id).classList.add("open"); }
function closeModal(id) { document.getElementById(id).classList.remove("open"); }
document.querySelectorAll("[data-close]").forEach((btn) => btn.addEventListener("click", () => closeModal(btn.dataset.close)));

document.querySelectorAll(".nav-item").forEach((item) => {
  item.addEventListener("click", () => {
    document.querySelectorAll(".nav-item").forEach((n) => n.classList.remove("active"));
    item.classList.add("active");
    const sec = item.dataset.section;
    document.querySelectorAll(".section").forEach((s) => s.classList.remove("active"));
    document.getElementById(`section-${sec}`).classList.add("active");
    pageTitle.textContent = item.querySelector("span").textContent;
    sidebar.classList.remove("open");
  });
});

document.getElementById("menuToggle").addEventListener("click", () => sidebar.classList.add("open"));
document.getElementById("closeSidebar").addEventListener("click", () => sidebar.classList.remove("open"));

function renderAll() {
  renderDashboard();
  renderClients();
  renderProjects();
  renderInvoices();
  renderInteractions();
}

function renderDashboard() {
  const clients = Storage.getClients();
  const projects = Storage.getProjects();
  const invoices = Storage.getInvoices();

  const activeProjects = projects.filter((p) => p.status === "In Progress").length;
  const paidRev = invoices.filter((i) => i.status === "Paid").reduce((s, i) => s + Number(i.amount), 0);
  const pendingDues = invoices.filter((i) => i.status === "Pending").reduce((s, i) => s + Number(i.amount), 0);

  document.getElementById("statTotalClients").textContent = clients.length;
  document.getElementById("statActiveProjects").textContent = activeProjects;
  document.getElementById("statPaidRevenue").textContent = `৳${paidRev.toLocaleString()}`;
  document.getElementById("statPendingDues").textContent = `৳${pendingDues.toLocaleString()}`;

  const tbody = document.getElementById("recentProjectsBody");
  tbody.innerHTML = "";
  projects.slice(0, 5).forEach((p) => {
    const c = clients.find((x) => x.id === p.clientId);
    const badgeClass = p.status === "Completed" ? "badge-success" : p.status === "On Hold" ? "badge-warning" : "badge-info";
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td><strong>${p.title}</strong></td>
      <td>${c ? c.company : "Unknown"}</td>
      <td>৳${Number(p.budget).toLocaleString()}</td>
      <td>${p.deadline}</td>
      <td><span class="badge ${badgeClass}">${p.status}</span></td>
    `;
    tbody.appendChild(tr);
  });
}

// Clients CRUD
function renderClients() {
  const clients = Storage.getClients();
  const q = document.getElementById("clientSearch").value.toLowerCase();
  const filtered = clients.filter(
    (c) => c.name.toLowerCase().includes(q) || c.company.toLowerCase().includes(q) || c.email.toLowerCase().includes(q)
  );
  const tbody = document.getElementById("clientsTableBody");
  tbody.innerHTML = "";
  filtered.forEach((c) => {
    const badgeClass = c.status === "Active" ? "badge-success" : c.status === "Lead" ? "badge-info" : "badge-danger";
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td><strong>${c.name}</strong></td>
      <td>${c.company}</td>
      <td>${c.email}<br><small>${c.phone}</small></td>
      <td><span class="badge badge-info">${c.tier}</span></td>
      <td><span class="badge ${badgeClass}">${c.status}</span></td>
      <td class="action-btns">
        <button class="btn btn-sm btn-secondary" onclick="editClient(${c.id})"><i class="fa-solid fa-pen"></i></button>
        <button class="btn btn-sm btn-danger" onclick="deleteClient(${c.id})"><i class="fa-solid fa-trash"></i></button>
      </td>
    `;
    tbody.appendChild(tr);
  });
}

document.getElementById("clientSearch").addEventListener("input", renderClients);

document.getElementById("openAddClientModal").addEventListener("click", () => {
  document.getElementById("clientModalTitle").textContent = "Add Client";
  document.getElementById("clientForm").reset();
  document.getElementById("clientEditId").value = "";
  openModal("clientModal");
});

document.getElementById("clientForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const clients = Storage.getClients();
  const id = document.getElementById("clientEditId").value;
  const payload = {
    name: document.getElementById("clientName").value.trim(),
    company: document.getElementById("clientCompany").value.trim(),
    email: document.getElementById("clientEmail").value.trim(),
    phone: document.getElementById("clientPhone").value.trim(),
    tier: document.getElementById("clientTier").value,
    status: document.getElementById("clientStatus").value,
  };

  if (id) {
    const idx = clients.findIndex((c) => c.id === Number(id));
    if (idx !== -1) {
      clients[idx] = { ...clients[idx], ...payload };
      showToast("Client updated!");
    }
  } else {
    const newId = clients.length ? Math.max(...clients.map((c) => c.id)) + 1 : 1;
    clients.push({ id: newId, ...payload });
    showToast("Client added!");
  }
  Storage.saveClients(clients);
  closeModal("clientModal");
  renderAll();
});

window.editClient = function (id) {
  const c = Storage.getClients().find((x) => x.id === id);
  if (!c) return;
  document.getElementById("clientModalTitle").textContent = "Edit Client";
  document.getElementById("clientEditId").value = c.id;
  document.getElementById("clientName").value = c.name;
  document.getElementById("clientCompany").value = c.company;
  document.getElementById("clientEmail").value = c.email;
  document.getElementById("clientPhone").value = c.phone;
  document.getElementById("clientTier").value = c.tier;
  document.getElementById("clientStatus").value = c.status;
  openModal("clientModal");
};

window.deleteClient = function (id) {
  if (!confirm("Delete this client?")) return;
  Storage.saveClients(Storage.getClients().filter((c) => c.id !== id));
  showToast("Client deleted.");
  renderAll();
};

// Projects
function openProjectDialog() {
  const clients = Storage.getClients();
  document.getElementById("projectClientSelect").innerHTML = clients.map((c) => `<option value="${c.id}">${c.company} (${c.name})</option>`).join("");
  document.getElementById("projectForm").reset();
  document.getElementById("projectDeadline").value = new Date().toISOString().split("T")[0];
  openModal("projectModal");
}

document.getElementById("openAddProjectModal").addEventListener("click", openProjectDialog);
document.getElementById("quickAddProjectBtn").addEventListener("click", openProjectDialog);

document.getElementById("projectForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const projects = Storage.getProjects();
  const newId = projects.length ? Math.max(...projects.map((p) => p.id)) + 1 : 1;
  projects.unshift({
    id: newId,
    title: document.getElementById("projectTitle").value.trim(),
    clientId: Number(document.getElementById("projectClientSelect").value),
    budget: Number(document.getElementById("projectBudget").value),
    deadline: document.getElementById("projectDeadline").value,
    status: document.getElementById("projectStatus").value,
  });
  Storage.saveProjects(projects);
  closeModal("projectModal");
  showToast("Project created!");
  renderAll();
});

function renderProjects() {
  const clients = Storage.getClients();
  const list = Storage.getProjects().filter((p) => projFilter === "all" || p.status === projFilter);
  const tbody = document.getElementById("projectsTableBody");
  tbody.innerHTML = "";
  list.forEach((p) => {
    const c = clients.find((x) => x.id === p.clientId);
    const badgeClass = p.status === "Completed" ? "badge-success" : p.status === "On Hold" ? "badge-warning" : "badge-info";
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td><strong>${p.title}</strong></td>
      <td>${c ? c.company : "Unknown"}</td>
      <td>৳${Number(p.budget).toLocaleString()}</td>
      <td>${p.deadline}</td>
      <td><span class="badge ${badgeClass}">${p.status}</span></td>
      <td class="action-btns">
        ${p.status !== "Completed"
          ? `<button class="btn btn-sm btn-success" onclick="completeProject(${p.id})">Complete</button>`
          : `<span class="badge badge-success">Done</span>`}
      </td>
    `;
    tbody.appendChild(tr);
  });
}

window.completeProject = function (id) {
  const projects = Storage.getProjects();
  const p = projects.find((x) => x.id === id);
  if (p) p.status = "Completed";
  Storage.saveProjects(projects);
  showToast("Project marked as Completed!");
  renderAll();
};

document.querySelectorAll("[data-proj-filter]").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll("[data-proj-filter]").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    projFilter = btn.dataset.projFilter;
    renderProjects();
  });
});

// Invoices
document.getElementById("openAddInvoiceModal").addEventListener("click", () => {
  const clients = Storage.getClients();
  document.getElementById("invoiceClientSelect").innerHTML = clients.map((c) => `<option value="${c.id}">${c.company}</option>`).join("");
  document.getElementById("invoiceForm").reset();
  openModal("invoiceModal");
});

document.getElementById("invoiceForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const invoices = Storage.getInvoices();
  const newId = invoices.length ? Math.max(...invoices.map((i) => i.id)) + 1 : 501;
  invoices.unshift({
    id: newId,
    clientId: Number(document.getElementById("invoiceClientSelect").value),
    title: document.getElementById("invoiceTitle").value.trim(),
    amount: Number(document.getElementById("invoiceAmount").value),
    status: document.getElementById("invoiceStatus").value,
  });
  Storage.saveInvoices(invoices);
  closeModal("invoiceModal");
  showToast("Invoice created!");
  renderAll();
});

function renderInvoices() {
  const clients = Storage.getClients();
  const invoices = Storage.getInvoices();
  const tbody = document.getElementById("invoicesTableBody");
  tbody.innerHTML = "";
  invoices.forEach((i) => {
    const c = clients.find((x) => x.id === i.clientId);
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td><strong>INV-${i.id}</strong></td>
      <td>${c ? c.company : "Unknown"}</td>
      <td>${i.title}</td>
      <td>৳${Number(i.amount).toLocaleString()}</td>
      <td><span class="badge ${i.status === "Paid" ? "badge-success" : "badge-warning"}">${i.status}</span></td>
      <td>
        ${i.status === "Pending"
          ? `<button class="btn btn-sm btn-success" onclick="markInvoicePaid(${i.id})">Mark Paid</button>`
          : `<span class="badge badge-success">Paid</span>`}
      </td>
    `;
    tbody.appendChild(tr);
  });
}

window.markInvoicePaid = function (id) {
  const invoices = Storage.getInvoices();
  const inv = invoices.find((i) => i.id === id);
  if (inv) inv.status = "Paid";
  Storage.saveInvoices(invoices);
  showToast("Invoice marked as Paid!");
  renderAll();
};

// Interactions
document.getElementById("openAddInteractionModal").addEventListener("click", () => {
  const clients = Storage.getClients();
  document.getElementById("interactionClientSelect").innerHTML = clients.map((c) => `<option value="${c.id}">${c.company}</option>`).join("");
  document.getElementById("interactionForm").reset();
  openModal("interactionModal");
});

document.getElementById("interactionForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const interactions = Storage.getInteractions();
  const newId = interactions.length ? Math.max(...interactions.map((x) => x.id)) + 1 : 1;
  interactions.unshift({
    id: newId,
    clientId: Number(document.getElementById("interactionClientSelect").value),
    channel: document.getElementById("interactionChannel").value,
    summary: document.getElementById("interactionSummary").value.trim(),
    date: new Date().toISOString().split("T")[0],
  });
  Storage.saveInteractions(interactions);
  closeModal("interactionModal");
  showToast("Interaction logged!");
  renderInteractions();
});

function renderInteractions() {
  const clients = Storage.getClients();
  const interactions = Storage.getInteractions();
  const tbody = document.getElementById("interactionsTableBody");
  tbody.innerHTML = "";
  interactions.forEach((x) => {
    const c = clients.find((k) => k.id === x.clientId);
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td><strong>${c ? c.company : "Unknown"}</strong></td>
      <td><span class="badge badge-info">${x.channel}</span></td>
      <td>${x.summary}</td>
      <td>${x.date}</td>
    `;
    tbody.appendChild(tr);
  });
}

document.getElementById("resetDataBtn").addEventListener("click", () => {
  if (!confirm("Reset all client data to defaults?")) return;
  Storage.resetAll();
  showToast("Sample data restored!");
  renderAll();
});

renderAll();
