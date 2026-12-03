"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";


type MaintenanceRecord = {
  id: number;
  vehicle: string;
  service: string;
  date: string;
  nextDate: string;
  notes: string;
};

export default function MaintenancePage() {
  const router = useRouter();
  

  const [loading, setLoading] = useState(true);
  const [records, setRecords] = useState<MaintenanceRecord[]>([]);
  const [showForm, setShowForm] = useState(false);

  const [vehicle, setVehicle] = useState("");
  const [service, setService] = useState("Oil Change");
  const [date, setDate] = useState("");
  const [nextDate, setNextDate] = useState("");
  const [notes, setNotes] = useState("");

  useEffect(() => {
  let mounted = true;

  async function checkUser() {
    try {
      const response = await fetch("/api/auth/me", {
        method: "GET",
        cache: "no-store",
      });

      if (!response.ok) {
        router.replace("/login");
        return;
      }

      const data = await response.json();

      if (!data.user) {
        router.replace("/login");
        return;
      }
    } catch (error) {
      console.error("Auth check failed:", error);
      router.replace("/login");
    } finally {
      if (mounted) {
        setLoading(false);
      }
    }
  }

  checkUser();

  return () => {
    mounted = false;
  };
}, [router]);


  function addRecord(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!vehicle.trim() || !date || !nextDate) return;

    const newRecord: MaintenanceRecord = {
      id: Date.now(),
      vehicle,
      service,
      date,
      nextDate,
      notes,
    };

    setRecords((previous) => [newRecord, ...previous]);

    setVehicle("");
    setService("Oil Change");
    setDate("");
    setNextDate("");
    setNotes("");
    setShowForm(false);
  }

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
              Car Maintenance Tracker
            </h1>
            <p className="text-white/50 mt-2">
              Keep your vehicle maintenance organized.
            </p>
          </div>

          <button
            onClick={() => setShowForm(!showForm)}
            className="rounded-xl bg-cyan-500 hover:bg-cyan-400 text-black font-bold px-6 py-3"
          >
            + Add Maintenance
          </button>
        </div>

        <div className="grid md:grid-cols-3 gap-5 mb-10">
          {[
            { title: "Total Records", value: records.length },
            {
              title: "Upcoming Services",
              value: records.filter(
                (record) => new Date(record.nextDate) >= new Date()
              ).length,
            },
            {
              title: "Vehicles",
              value: new Set(records.map((record) => record.vehicle)).size,
            },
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
            onSubmit={addRecord}
            className="rounded-2xl border border-white/10 bg-white/[0.04] p-6 mb-10 space-y-5"
          >
            <h2 className="text-xl font-bold">Add Maintenance Record</h2>

            <div className="grid md:grid-cols-2 gap-5">
              <input
                required
                value={vehicle}
                onChange={(e) => setVehicle(e.target.value)}
                placeholder="Vehicle name (e.g. Toyota Prius)"
                className="bg-black/30 border border-white/10 rounded-xl p-4 outline-none"
              />

              <select
                value={service}
                onChange={(e) => setService(e.target.value)}
                className="bg-[#111827] border border-white/10 rounded-xl p-4"
              >
                <option>Oil Change</option>
                <option>Tire Check</option>
                <option>Battery Check</option>
                <option>Brake Service</option>
                <option>Engine Service</option>
                <option>Other</option>
              </select>

              <label className="text-sm text-white/60">
                Last Service Date
                <input
                  required
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="block w-full mt-2 bg-black/30 border border-white/10 rounded-xl p-4 text-white"
                />
              </label>

              <label className="text-sm text-white/60">
                Next Service Date
                <input
                  required
                  type="date"
                  value={nextDate}
                  onChange={(e) => setNextDate(e.target.value)}
                  className="block w-full mt-2 bg-black/30 border border-white/10 rounded-xl p-4 text-white"
                />
              </label>
            </div>

            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Additional notes..."
              className="w-full bg-black/30 border border-white/10 rounded-xl p-4 min-h-24"
            />

            <div className="flex gap-3">
              <button
                type="submit"
                className="bg-cyan-500 text-black font-bold rounded-xl px-6 py-3"
              >
                Save Record
              </button>

              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="border border-white/20 rounded-xl px-6 py-3"
              >
                Cancel
              </button>
            </div>
          </form>
        )}

        <section>
          <h2 className="text-2xl font-bold mb-5">Maintenance History</h2>

          {records.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-white/20 p-12 text-center">
              <p className="text-4xl mb-4">🚗</p>
              <h3 className="text-xl font-semibold">No Maintenance Records</h3>
              <p className="text-white/50 mt-2">
                Add your first vehicle maintenance record.
              </p>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 gap-5">
              {records.map((record) => (
                <div
                  key={record.id}
                  className="rounded-2xl border border-white/10 bg-white/[0.04] p-6"
                >
                  <p className="text-cyan-400 text-sm">{record.service}</p>
                  <h3 className="text-xl font-bold mt-2">{record.vehicle}</h3>
                  <p className="text-white/50 text-sm mt-4">
                    Last Service: {record.date}
                  </p>
                  <p className="text-white/50 text-sm mt-2">
                    Next Service: {record.nextDate}
                  </p>
                  {record.notes && (
                    <p className="text-white/60 mt-4">{record.notes}</p>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}