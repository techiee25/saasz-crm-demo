"use client";

import { useEffect, useState } from "react";

const STATUS_COLORS = {
  New: "bg-blue-100 text-blue-700",
  Contacted: "bg-amber-100 text-amber-700",
  Closed: "bg-green-100 text-green-700",
};

function urlBase64ToUint8Array(base64String) {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/");
  const rawData = atob(base64);
  return Uint8Array.from([...rawData].map((c) => c.charCodeAt(0)));
}

export default function Home() {
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ name: "", phone: "", company: "" });
  const [notifStatus, setNotifStatus] = useState("idle"); // idle | enabling | enabled | denied | unsupported
  const [toast, setToast] = useState("");

  const fetchLeads = async () => {
    const res = await fetch("/api/leads");
    const data = await res.json();
    setLeads(data);
    setLoading(false);
  };

  useEffect(() => {
    fetchLeads();

    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").then((reg) => {
        if (Notification.permission === "granted") {
          reg.pushManager.getSubscription().then((sub) => {
            if (sub) setNotifStatus("enabled");
          });
        }
      });
    } else {
      setNotifStatus("unsupported");
    }
  }, []);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(""), 2500);
  };

  const enableNotifications = async () => {
    setNotifStatus("enabling");
    try {
      const permission = await Notification.requestPermission();
      if (permission !== "granted") {
        setNotifStatus("denied");
        return;
      }

      const reg = await navigator.serviceWorker.ready;
      const keyRes = await fetch("/api/subscribe");
      const { publicKey } = await keyRes.json();

      const sub = await reg.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(publicKey),
      });

      await fetch("/api/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(sub),
      });

      setNotifStatus("enabled");
      showToast("Notifications enabled ✅");
    } catch (err) {
      console.error(err);
      setNotifStatus("idle");
      showToast("Could not enable notifications");
    }
  };

  const sendTestNotification = async () => {
    const res = await fetch("/api/notify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: "Sales CRM Demo",
        body: "This is a test push notification 🎉",
      }),
    });
    const data = await res.json();
    if (res.ok) {
      showToast(`Sent to ${data.sentTo} device(s)`);
    } else {
      showToast(data.error || "Failed to send");
    }
  };

  const addLead = async (e) => {
    e.preventDefault();
    if (!form.name || !form.phone) return;

    const res = await fetch("/api/leads", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });

    if (res.ok) {
      setForm({ name: "", phone: "", company: "" });
      fetchLeads();
      showToast("Lead added");
    }
  };

  const updateStatus = async (id, status) => {
    await fetch(`/api/leads/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    fetchLeads();
  };

  const deleteLead = async (id) => {
    await fetch(`/api/leads/${id}`, { method: "DELETE" });
    fetchLeads();
  };

  return (
    <main className="min-h-screen pb-10">
      {/* Header */}
      <div className="bg-blue-600 text-white px-5 pt-8 pb-6 rounded-b-3xl shadow-md">
        <h1 className="text-xl font-bold">Saasz Sales CRM</h1>
        <p className="text-blue-100 text-sm mt-1">
          {leads.length} lead{leads.length !== 1 ? "s" : ""} tracked
        </p>

        <div className="mt-4 flex gap-2">
          {notifStatus !== "enabled" ? (
            <button
              onClick={enableNotifications}
              disabled={notifStatus === "enabling" || notifStatus === "unsupported"}
              className="flex-1 bg-white text-blue-700 font-medium text-sm py-2.5 rounded-xl active:scale-95 transition disabled:opacity-50"
            >
              {notifStatus === "unsupported"
                ? "Notifications unsupported"
                : notifStatus === "denied"
                ? "Notifications blocked"
                : notifStatus === "enabling"
                ? "Enabling..."
                : "🔔 Enable Notifications"}
            </button>
          ) : (
            <button
              onClick={sendTestNotification}
              className="flex-1 bg-white text-blue-700 font-medium text-sm py-2.5 rounded-xl active:scale-95 transition"
            >
              📣 Send Test Notification
            </button>
          )}
        </div>
      </div>

      {/* Add lead form */}
      <form onSubmit={addLead} className="mx-4 -mt-4 bg-white rounded-2xl shadow p-4 space-y-3">
        <p className="text-sm font-semibold text-slate-500">Add New Lead</p>
        <input
          type="text"
          placeholder="Name *"
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          className="w-full border border-slate-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-blue-500"
          required
        />
        <input
          type="tel"
          placeholder="Phone *"
          value={form.phone}
          onChange={(e) => setForm({ ...form, phone: e.target.value })}
          className="w-full border border-slate-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-blue-500"
          required
        />
        <input
          type="text"
          placeholder="Company (optional)"
          value={form.company}
          onChange={(e) => setForm({ ...form, company: e.target.value })}
          className="w-full border border-slate-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-blue-500"
        />
        <button
          type="submit"
          className="w-full bg-blue-600 text-white font-medium py-2.5 rounded-xl active:scale-95 transition"
        >
          + Add Lead
        </button>
      </form>

      {/* Lead list */}
      <div className="mx-4 mt-5 space-y-3">
        {loading && <p className="text-center text-slate-400 text-sm py-8">Loading...</p>}

        {!loading && leads.length === 0 && (
          <p className="text-center text-slate-400 text-sm py-8">No leads yet. Add your first one above.</p>
        )}

        {leads.map((lead) => (
          <div key={lead.id} className="bg-white rounded-2xl shadow-sm p-4">
            <div className="flex items-start justify-between">
              <div>
                <p className="font-semibold text-slate-800">{lead.name}</p>
                <p className="text-sm text-slate-500">{lead.phone}</p>
                {lead.company && <p className="text-xs text-slate-400 mt-0.5">{lead.company}</p>}
              </div>
              <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${STATUS_COLORS[lead.status]}`}>
                {lead.status}
              </span>
            </div>

            <div className="flex gap-2 mt-3">
              {["New", "Contacted", "Closed"].map((s) => (
                <button
                  key={s}
                  onClick={() => updateStatus(lead.id, s)}
                  className={`text-xs px-2.5 py-1.5 rounded-lg border ${
                    lead.status === s
                      ? "border-blue-500 text-blue-600 bg-blue-50"
                      : "border-slate-200 text-slate-500"
                  }`}
                >
                  {s}
                </button>
              ))}
              <button
                onClick={() => deleteLead(lead.id)}
                className="ml-auto text-xs px-2.5 py-1.5 rounded-lg border border-red-200 text-red-500"
              >
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>

      {toast && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 bg-slate-900 text-white text-sm px-4 py-2.5 rounded-xl shadow-lg">
          {toast}
        </div>
      )}
    </main>
  );
}
