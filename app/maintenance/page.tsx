
"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";

type MaintenanceType =
  | "service"
  | "revenue_license"
  | "insurance"
  | "emission_test";

type MaintenanceRecord = {
  _id: string;
  vehicle: string;
  type: MaintenanceType;
  title: string;
  lastDate?: string;
  dueDate: string;
  notes?: string;
};

const typeLabels: Record<MaintenanceType, string> = {
  service: "Vehicle Service",
  revenue_license: "Revenue Licence",
  insurance: "Insurance",
  emission_test: "Emission Test",
};

const initialForm = {
  vehicle: "",
  type: "service" as MaintenanceType,
  title: "Oil Change",
  lastDate: "",
  dueDate: "",
  notes: "",
};

function formatDate(value?: string) {
  if (!value) return "Not specified";

  return new Date(value).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function dateForInput(value?: string) {
  if (!value) return "";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "";

  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join("-");
}

function getStatus(dueDate: string) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const due = new Date(dueDate);
  due.setHours(0, 0, 0, 0);

  const days = Math.ceil(
    (due.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)
  );

  if (days < 0) {
    return {
      label: "Overdue",
      color: "text-red-400",
      bg: "bg-red-500/10 border-red-500/20",
    };
  }

  if (days === 0) {
    return {
      label: "Due Today",
      color: "text-red-400",
      bg: "bg-red-500/10 border-red-500/20",
    };
  }

  if (days <= 7) {
    return {
      label: `Due in ${days} days`,
      color: "text-amber-400",
      bg: "bg-amber-500/10 border-amber-500/20",
    };
  }

  return {
    label: "Upcoming",
    color: "text-emerald-400",
    bg: "bg-emerald-500/10 border-emerald-500/20",
  };
}

export default function MaintenancePage() {
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [records, setRecords] = useState<MaintenanceRecord[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [error, setError] = useState("");

  const [form, setForm] = useState(initialForm);

  const loadRecords = useCallback(async () => {
    try {
      const response = await fetch("/api/maintenance", {
        cache: "no-store",
      });

      if (response.status === 401) {
        router.replace("/login");
        return;
      }

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to load records");
      }

      setRecords(data.records || []);
    } catch (err) {
      console.error(err);
      setError("Unable to load maintenance records.");
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    loadRecords();
  }, [loadRecords]);

  function resetForm() {
    setForm(initialForm);
    setEditingId(null);
    setShowForm(false);
    setError("");
  }

  function updateField(
    field: keyof typeof initialForm,
    value: string
  ) {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  }

  async function saveRecord(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");

    if (!form.vehicle.trim() || !form.title.trim() || !form.dueDate) {
      setError("Please complete all required fields.");
      return;
    }

    if (form.lastDate && form.dueDate < form.lastDate) {
      setError("Due date cannot be earlier than the last service date.");
      return;
    }

    setSaving(true);

    try {
      const payload = {
        ...form,
        vehicle: form.vehicle.trim(),
        title: form.title.trim(),
        notes: form.notes.trim(),
        lastDate: form.lastDate || undefined,
      };

      const response = await fetch("/api/maintenance", {
        method: editingId ? "PATCH" : "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(
          editingId ? { ...payload, id: editingId } : payload
        ),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Could not save record.");
      }

      await loadRecords();
      resetForm();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setSaving(false);
    }
  }

  function editRecord(record: MaintenanceRecord) {
    setForm({
      vehicle: record.vehicle,
      type: record.type,
      title: record.title,
      lastDate: dateForInput(record.lastDate),
      dueDate: dateForInput(record.dueDate),
      notes: record.notes || "",
    });

    setEditingId(record._id);
    setShowForm(true);
    setError("");

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function deleteRecord(id: string) {
    if (!window.confirm("Delete this maintenance record?")) return;

    setError("");

    try {
      const response = await fetch("/api/maintenance", {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ id }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Could not delete record.");
      }

      await loadRecords();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Delete failed."
      );
    }
  }

  const upcomingCount = records.filter((record) => {
    const due = new Date(record.dueDate);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return due >= today;
  }).length;

  const overdueCount = records.filter(
    (record) => getStatus(record.dueDate).label === "Overdue"
  ).length;

  const vehicleCount = new Set(
    records.map((record) => record.vehicle.toLowerCase())
  ).size;

  if (loading) {
    return (
      <main className="min-h-screen bg-[#07090d] flex items-center justify-center text-white">
        Loading Maintenance Tracker...
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#07090d] text-white px-6 py-10">
      <div className="max-w-6xl mx-auto">

        <button
          onClick={() => router.push("/dashboard")}
          className="text-white/50 hover:text-white mb-8"
        >
          ← Back to Dashboard
        </button>

        <div className="flex flex-wrap justify-between items-center gap-4 mb-10">
          <div>
            <p className="text-cyan-400 text-sm font-semibold tracking-widest">
              AUTOSPEC AI
            </p>

            <h1 className="text-4xl font-bold mt-2">
              Vehicle Care Center
            </h1>

            <p className="text-white/50 mt-2">
              Manage vehicle services, documents and expiry dates.
            </p>
          </div>

          <button
            onClick={() => {
              if (showForm) {
                resetForm();
              } else {
                setShowForm(true);
                setError("");
              }
            }}
            className="rounded-xl bg-cyan-500 hover:bg-cyan-400 text-black font-bold px-6 py-3"
          >
            + Add Record
          </button>
        </div>

        {error && (
          <div className="mb-6 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-red-400">
            {error}
          </div>
        )}

        <div className="grid sm:grid-cols-2 md:grid-cols-4 gap-5 mb-10">
          {[
            { title: "Total Records", value: records.length },
            { title: "Upcoming", value: upcomingCount },
            { title: "Overdue", value: overdueCount },
            { title: "Vehicles", value: vehicleCount },
          ].map((item) => (
            <div
              key={item.title}
              className="rounded-2xl border border-white/10 bg-white/[0.04] p-6"
            >
              <p className="text-white/50">{item.title}</p>
              <h2 className="text-3xl font-bold mt-3">{item.value}</h2>
            </div>
          ))}
        </div>

        {showForm && (
          <form
            onSubmit={saveRecord}
            className="rounded-2xl border border-white/10 bg-white/[0.04] p-6 mb-10 space-y-5"
          >
            <h2 className="text-xl font-bold">
              {editingId ? "Edit Record" : "Add New Record"}
            </h2>

            <div className="grid md:grid-cols-2 gap-5">
              <label className="text-sm text-white/60">
                Vehicle Name *
                <input
                  required
                  maxLength={100}
                  value={form.vehicle}
                  onChange={(e) => updateField("vehicle", e.target.value)}
                  placeholder="e.g. Toyota Prius"
                  className="block w-full mt-2 bg-black/30 border border-white/10 rounded-xl p-4 text-white"
                />
              </label>

              <label className="text-sm text-white/60">
                Record Category *
                <select
                  value={form.type}
                  onChange={(e) =>
                    updateField("type", e.target.value)
                  }
                  className="block w-full mt-2 bg-[#111827] border border-white/10 rounded-xl p-4 text-white"
                >
                  <option value="service">Vehicle Service</option>
                  <option value="revenue_license">Revenue Licence</option>
                  <option value="insurance">Insurance</option>
                  <option value="emission_test">Emission Test</option>
                </select>
              </label>

              <label className="text-sm text-white/60">
                Service / Document Name *
                <input
                  required
                  maxLength={100}
                  value={form.title}
                  onChange={(e) => updateField("title", e.target.value)}
                  placeholder="e.g. Oil Change / Full Insurance"
                  className="block w-full mt-2 bg-black/30 border border-white/10 rounded-xl p-4 text-white"
                />
              </label>

              <label className="text-sm text-white/60">
                Last Service / Issue Date
                <input
                  type="date"
                  value={form.lastDate}
                  onChange={(e) => updateField("lastDate", e.target.value)}
                  className="block w-full mt-2 bg-black/30 border border-white/10 rounded-xl p-4 text-white"
                />
              </label>

              <label className="text-sm text-white/60 md:col-span-2">
                Next Service / Expiry Date *
                <input
                  required
                  type="date"
                  value={form.dueDate}
                  onChange={(e) => updateField("dueDate", e.target.value)}
                  className="block w-full mt-2 bg-black/30 border border-white/10 rounded-xl p-4 text-white"
                />
              </label>
            </div>

            <label className="block text-sm text-white/60">
              Additional Notes
              <textarea
                maxLength={1000}
                value={form.notes}
                onChange={(e) => updateField("notes", e.target.value)}
                placeholder="Additional information..."
                className="w-full mt-2 bg-black/30 border border-white/10 rounded-xl p-4 min-h-24 text-white"
              />
            </label>

            <div className="flex flex-wrap gap-3">
              <button
                type="submit"
                disabled={saving}
                className="bg-cyan-500 hover:bg-cyan-400 disabled:opacity-50 text-black font-bold rounded-xl px-6 py-3"
              >
                {saving
                  ? "Saving..."
                  : editingId
                    ? "Update Record"
                    : "Save Record"}
              </button>

              <button
                type="button"
                onClick={resetForm}
                className="border border-white/20 rounded-xl px-6 py-3"
              >
                Cancel
              </button>
            </div>
          </form>
        )}

        <section>
          <h2 className="text-2xl font-bold mb-5">
            Vehicle Records
          </h2>

          {records.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-white/20 p-12 text-center">
              <p className="text-4xl mb-4">🚗</p>
              <h3 className="text-xl font-semibold">
                No Records Yet
              </h3>
              <p className="text-white/50 mt-2">
                Add your first service or vehicle document record.
              </p>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 gap-5">
              {records.map((record) => {
                const status = getStatus(record.dueDate);

                return (
                  <div
                    key={record._id}
                    className="rounded-2xl border border-white/10 bg-white/[0.04] p-6"
                  >
                    <div className="flex justify-between items-start gap-3">
                      <div>
                        <p className="text-cyan-400 text-sm">
                          {typeLabels[record.type]}
                        </p>

                        <h3 className="text-xl font-bold mt-2">
                          {record.vehicle}
                        </h3>

                        <p className="text-white/70 mt-1">
                          {record.title}
                        </p>
                      </div>

                      <span
                        className={`text-xs border rounded-full px-3 py-1 whitespace-nowrap ${status.bg} ${status.color}`}
                      >
                        {status.label}
                      </span>
                    </div>

                    <div className="mt-5 space-y-2 text-sm text-white/50">
                      <p>
                        Last Date: {formatDate(record.lastDate)}
                      </p>

                      <p>
                        Due / Expiry Date: {formatDate(record.dueDate)}
                      </p>
                    </div>

                    {record.notes && (
                      <p className="text-white/60 text-sm mt-4 border-t border-white/10 pt-4">
                        {record.notes}
                      </p>
                    )}

                    <div className="flex gap-3 mt-6 pt-4 border-t border-white/10">
                      <button
                        onClick={() => editRecord(record)}
                        className="text-cyan-400 hover:text-cyan-300 text-sm font-semibold"
                      >
                        Edit
                      </button>

                      <button
                        onClick={() => deleteRecord(record._id)}
                        className="text-red-400 hover:text-red-300 text-sm font-semibold"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
