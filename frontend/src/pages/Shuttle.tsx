
import { useCallback, useEffect, useState } from "react";
import { RefreshCw, BatteryFull, Truck, Clock3, Activity } from "lucide-react";
import api from "../services/api";

interface ShuttleData {
    id: number;
    identifier: string;
    status: string;
    battery_percentage: number;
    last_updated: string;
}

interface ShuttleResponse {
    success: boolean;
    shuttle: ShuttleData;
}

export default function Shuttle() {
    const [shuttle, setShuttle] = useState<ShuttleData | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const fetchShuttle = useCallback(async () => {
        try {
            const response = await api.get<ShuttleResponse>(
                "/api/warehouse/shuttle/status/"
            );

            setShuttle(response.data.shuttle);
            setError("");
        } catch (err) {
            console.error("Failed to fetch shuttle status:", err);
            setError("Unable to load shuttle information.");
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchShuttle();

        const interval = setInterval(fetchShuttle, 5000);
        return () => clearInterval(interval);
    }, [fetchShuttle]);

    const battery = shuttle?.battery_percentage ?? 0;

    const formatDate = (date: string) => {
        return new Date(date).toLocaleString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit",
        });
    };

    if (loading) {
        return (
            <div className="flex min-h-80 items-center justify-center text-slate-500">
                Loading shuttle information...
            </div>
        );
    }

    if (!shuttle) {
        return (
            <div className="rounded-xl border border-red-200 bg-red-50 p-5 text-red-700">
                {error || "Shuttle information is unavailable."}
                <button onClick={fetchShuttle} className="ml-3 underline">
                    Retry
                </button>
            </div>
        );
    }

    return (
        <div className="page-shell shuttle-page space-y-7">
            <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900">
                        Shuttle Status
                    </h1>
                    <p className="mt-1 text-sm text-slate-500">
                        Monitor your warehouse shuttle information.
                    </p>
                </div>

                <button
                    onClick={fetchShuttle}
                    className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
                >
                    <RefreshCw size={16} />
                    Refresh
                </button>
            </div>

            {error && (
                <div className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-700">
                    {error} Showing the last available data.
                </div>
            )}

            <div className="shuttle-overview-grid grid gap-5 lg:grid-cols-2">
                <section className="shuttle-panel rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
                    <div className="flex items-center justify-between">
                        <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
                            <Truck size={28} />
                        </div>

                        <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-700">
                            {shuttle.status}
                        </span>
                    </div>

                    <p className="mt-7 text-sm font-medium text-slate-500">
                        Shuttle Identifier
                    </p>

                    <h2 className="mt-2 text-3xl font-bold text-slate-900">
                        {shuttle.identifier}
                    </h2>

                    <p className="mt-3 text-sm text-slate-500">
                        Shuttle ID: {shuttle.id}
                    </p>
                </section>

                <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm font-medium text-slate-500">
                                Battery Level
                            </p>
                            <h2 className="mt-2 text-4xl font-bold text-slate-900">
                                {battery}%
                            </h2>
                        </div>

                        <div className="rounded-xl bg-emerald-50 p-4 text-emerald-600">
                            <BatteryFull size={32} />
                        </div>
                    </div>

                    <div className="mt-7 h-3 overflow-hidden rounded-full bg-slate-100">
                        <div
                            className={`h-full rounded-full transition-all ${
                                battery <= 20
                                    ? "bg-red-500"
                                    : battery <= 50
                                    ? "bg-amber-500"
                                    : "bg-emerald-500"
                            }`}
                            style={{
                                width: `${Math.min(100, Math.max(0, battery))}%`,
                            }}
                        />
                    </div>

                    <p className="mt-3 text-xs text-slate-500">
                        {battery <= 20
                            ? "Low battery"
                            : battery <= 50
                            ? "Battery level moderate"
                            : "Battery level healthy"}
                    </p>
                </section>
            </div>

            <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
                <div className="flex items-center gap-3">
                    <div className="rounded-lg bg-violet-50 p-3 text-violet-600">
                        <Activity size={22} />
                    </div>
                    <div>
                        <h2 className="font-bold text-slate-900">
                            Operational Information
                        </h2>
                        <p className="text-sm text-slate-500">
                            Latest information received from the backend.
                        </p>
                    </div>
                </div>

                <div className="mt-6 flex items-start gap-3">
                    <Clock3 size={19} className="mt-1 text-slate-400" />
                    <div>
                        <p className="text-sm text-slate-500">Last Updated</p>
                        <p className="mt-1 font-semibold text-slate-800">
                            {formatDate(shuttle.last_updated)}
                        </p>
                    </div>
                </div>
            </section>

            <p className="text-xs text-slate-400">
                Shuttle information refreshes automatically every 5 seconds.
            </p>
        </div>
    );
}
