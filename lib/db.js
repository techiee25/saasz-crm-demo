// Simple in-memory "database" for demo purposes.
// Data resets when the server restarts. Good enough for a live demo;
// swap this out for Supabase/Postgres before going to production.

const globalStore = globalThis;

if (!globalStore.__leads) {
  globalStore.__leads = [
    {
      id: crypto.randomUUID(),
      name: "Ravi Kumar",
      phone: "+91 98765 43210",
      company: "Kumar Traders",
      status: "New",
      createdAt: new Date().toISOString(),
    },
    {
      id: crypto.randomUUID(),
      name: "Priya Shah",
      phone: "+91 90000 11122",
      company: "Shah Industrial Supplies",
      status: "Contacted",
      createdAt: new Date().toISOString(),
    },
  ];
}

if (!globalStore.__subscriptions) {
  globalStore.__subscriptions = [];
}

export const db = {
  getLeads() {
    return [...globalStore.__leads].sort(
      (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
    );
  },
  addLead({ name, phone, company, status }) {
    const lead = {
      id: crypto.randomUUID(),
      name,
      phone,
      company: company || "",
      status: status || "New",
      createdAt: new Date().toISOString(),
    };
    globalStore.__leads.push(lead);
    return lead;
  },
  updateLead(id, updates) {
    const lead = globalStore.__leads.find((l) => l.id === id);
    if (!lead) return null;
    Object.assign(lead, updates);
    return lead;
  },
  deleteLead(id) {
    const idx = globalStore.__leads.findIndex((l) => l.id === id);
    if (idx === -1) return false;
    globalStore.__leads.splice(idx, 1);
    return true;
  },
  addSubscription(sub) {
    // avoid duplicates
    const exists = globalStore.__subscriptions.some(
      (s) => s.endpoint === sub.endpoint
    );
    if (!exists) globalStore.__subscriptions.push(sub);
  },
  getSubscriptions() {
    return globalStore.__subscriptions;
  },
};
