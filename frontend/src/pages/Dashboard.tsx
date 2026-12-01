
import { useEffect, useState } from "react";
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    Legend,
} from "recharts";
import {
    Warehouse,
    Package,
    PackageCheck,
    ChartNoAxesCombined,
    RefreshCw,
} from "lucide-react";
import api from "../services/api";

interface DashboardData {
    success: boolean;
    current_stats: {
        total_locations: number;
        occupied_count: number;
        free_count: number;
        occupancy_percentage: number;
    };
    seven_day_history: {
        date: string;
        occupied_count: number;
        free_count: number;
    }[];
}

export default function Dashboard() {
    const [data, setData] = useState<DashboardData | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const fetchDashboard = async () => {
        try {
            const response = await api.get("/api/warehouse/dashboard/auditor/");
            setData(response.data);
            setError("");
        } catch (err) {
            console.error("Dashboard fetch failed:", err);
            setError("Unable to load dashboard data. Please check your connection.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchDashboard();

        const interval = setInterval(fetchDashboard, 5000);
        return () => clearInterval(interval);
    }, []);

    const stats = data?.current_stats;

    const cards = [
        {
            title: "Total Locations",
            value: stats?.total_locations ?? 0,
            icon: Warehouse,
            color: "bg-blue-50 text-blue-600",
        },
        {
            title: "Occupied Locations",
            value: stats?.occupied_count ?? 0,
            icon: PackageCheck,
            color: "bg-red-50 text-red-600",
        },
        {
            title: "Available Locations",
            value: stats?.free_count ?? 0,
            icon: Package,
            color: "bg-emerald-50 text-emerald-600",
        },
        {
            title: "Occupancy Rate",
            value: `${stats?.occupancy_percentage ?? 0}%`,
            icon: ChartNoAxesCombined,
            color: "bg-violet-50 text-violet-600",
        },
    ];

    const chartData = data?.seven_day_history.map((item) => ({
        ...item,
        date: new Date(`${item.date}T00:00:00`).toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
        }),
    })) ?? [];

    if (loading) {
        return (
            <div className="flex min-h-80 items-center justify-center text-slate-500">
                Loading dashboard...
            </div>
        );
    }

    return (
        <div className="page-shell dashboard-page space-y-7">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900">
                        Warehouse Overview
                    </h1>
                    <p className="mt-1 text-sm text-slate-500">
                        Monitor your warehouse activity and storage capacity.
                    </p>
                </div>

                <button
                    onClick={fetchDashboard}
                    className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-50"
                >
                    <RefreshCw size={16} />
                    Refresh
                </button>
            </div>

            {error && (
                <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                    {error}
                </div>
            )}

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {cards.map((card) => {
                    const Icon = card.icon;

                    return (
                        <div
                            key={card.title}
                            className="dashboard-stat-card rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
                        >
                            <div className="flex items-center justify-between">
                                <p className="text-sm font-medium text-slate-500">
                                    {card.title}
                                </p>
                                <div className={`rounded-lg p-3 ${card.color}`}>
                                    <Icon size={21} />
                                </div>
                            </div>

                            <p className="mt-5 text-3xl font-bold text-slate-900">
                                {card.value}
                            </p>
                        </div>
                    );
                })}
            </div>

            <section className="dashboard-chart-panel rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
                <div className="mb-6">
                    <h2 className="text-lg font-bold text-slate-900">
                        Seven-Day Occupancy History
                    </h2>
                    <p className="mt-1 text-sm text-slate-500">
                        Daily occupied and available storage locations.
                    </p>
                </div>

                <div className="h-80 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart
                            data={chartData}
                            margin={{ top: 10, right: 10, left: -15, bottom: 5 }}
                        >
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#302541" />
                            <XAxis
                                dataKey="date"
                                tick={{ fill: "#64748b", fontSize: 12 }}
                            />
                            <YAxis
                                allowDecimals={false}
                                tick={{ fill: "#64748b", fontSize: 12 }}
                            />
                            <Tooltip />
                            <Legend />
                            <Bar
                                dataKey="occupied_count"
                                name="Occupied"
                                stackId="locations"
                                fill="#fb7185"
                                radius={[0, 0, 0, 0]}
                            />
                            <Bar
                                dataKey="free_count"
                                name="Available"
                                stackId="locations"
                                fill="#a78bfa"
                                radius={[5, 5, 0, 0]}
                            />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </section>

            <p className="text-xs text-slate-400">
                Dashboard refreshes automatically every 5 seconds.
            </p>
        </div>
    );
}
