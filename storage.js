const STORAGE_KEYS = {
  clients: "clientpulse_clients",
  projects: "clientpulse_projects",
  invoices: "clientpulse_invoices",
  interactions: "clientpulse_interactions",
};

const DEFAULT_DATA = {
  clients: [
    { id: 1, name: "Nadia Chowdhury", company: "Dhaka Retail Ltd.", email: "nadia@dhakaretail.com", phone: "01711-889900", tier: "Enterprise", status: "Active" },
    { id: 2, name: "Imran Hossain", company: "Padma FinTech", email: "imran@padmafintech.io", phone: "01812-776655", tier: "Growth", status: "Active" },
    { id: 3, name: "Tasnim Akter", company: "Sylhet Agro Co.", email: "tasnim@sylhetagro.com", phone: "01913-665544", tier: "Starter", status: "Lead" },
  ],
  projects: [
    { id: 1, title: "Omnichannel Web Portal", clientId: 1, budget: 180000, deadline: "2027-02-15", status: "In Progress" },
    { id: 2, title: "KYC Onboarding Flow", clientId: 2, budget: 120000, deadline: "2027-01-20", status: "In Progress" },
    { id: 3, title: "Brand Identity & Landing Page", clientId: 3, budget: 45000, deadline: "2026-12-18", status: "Completed" },
  ],
  invoices: [
    { id: 501, clientId: 1, title: "Phase 1 Development", amount: 90000, status: "Paid" },
    { id: 502, clientId: 2, title: "UX Audit & Wireframes", amount: 60000, status: "Pending" },
    { id: 503, clientId: 3, title: "Final Brand Package", amount: 45000, status: "Paid" },
  ],
  interactions: [
    { id: 1, clientId: 1, channel: "Meeting", summary: "Sprint 3 demo and API integration review", date: "2026-12-24" },
    { id: 2, clientId: 2, channel: "Phone Call", summary: "Confirmed compliance checklist for KYC launch", date: "2026-12-21" },
  ],
};

const Storage = {
  init() {
    if (!localStorage.getItem(STORAGE_KEYS.clients)) localStorage.setItem(STORAGE_KEYS.clients, JSON.stringify(DEFAULT_DATA.clients));
    if (!localStorage.getItem(STORAGE_KEYS.projects)) localStorage.setItem(STORAGE_KEYS.projects, JSON.stringify(DEFAULT_DATA.projects));
    if (!localStorage.getItem(STORAGE_KEYS.invoices)) localStorage.setItem(STORAGE_KEYS.invoices, JSON.stringify(DEFAULT_DATA.invoices));
    if (!localStorage.getItem(STORAGE_KEYS.interactions)) localStorage.setItem(STORAGE_KEYS.interactions, JSON.stringify(DEFAULT_DATA.interactions));
  },
  getClients() { return JSON.parse(localStorage.getItem(STORAGE_KEYS.clients) || "[]"); },
  saveClients(d) { localStorage.setItem(STORAGE_KEYS.clients, JSON.stringify(d)); },
  getProjects() { return JSON.parse(localStorage.getItem(STORAGE_KEYS.projects) || "[]"); },
  saveProjects(d) { localStorage.setItem(STORAGE_KEYS.projects, JSON.stringify(d)); },
  getInvoices() { return JSON.parse(localStorage.getItem(STORAGE_KEYS.invoices) || "[]"); },
  saveInvoices(d) { localStorage.setItem(STORAGE_KEYS.invoices, JSON.stringify(d)); },
  getInteractions() { return JSON.parse(localStorage.getItem(STORAGE_KEYS.interactions) || "[]"); },
  saveInteractions(d) { localStorage.setItem(STORAGE_KEYS.interactions, JSON.stringify(d)); },
  resetAll() {
    localStorage.setItem(STORAGE_KEYS.clients, JSON.stringify(DEFAULT_DATA.clients));
    localStorage.setItem(STORAGE_KEYS.projects, JSON.stringify(DEFAULT_DATA.projects));
    localStorage.setItem(STORAGE_KEYS.invoices, JSON.stringify(DEFAULT_DATA.invoices));
    localStorage.setItem(STORAGE_KEYS.interactions, JSON.stringify(DEFAULT_DATA.interactions));
  },
};
