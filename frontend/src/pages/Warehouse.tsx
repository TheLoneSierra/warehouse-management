
import { useCallback, useEffect, useState, type FormEvent } from "react";
import { RefreshCw, Warehouse as WarehouseIcon, PackagePlus } from "lucide-react";
import api from "../services/api";
import type { WarehouseLocation } from "../types";
import LocationDetailsModal from "../components/LocationDetailsModal";
import { useAuth } from "../context/AuthContext";

interface LocationsResponse {
    success: boolean;
    count: number;
    locations: WarehouseLocation[];
}

interface LoadForm {
    pallet_number: string;
    barcode: string;
    product_name: string;
    quantity: string;
    destination_code: string;
}

const initialForm: LoadForm = {
    pallet_number: "",
    barcode: "",
    product_name: "",
    quantity: "1",
    destination_code: "",
};

export default function Warehouse() {
    const { user } = useAuth();

    const canManageStock =
        user?.role === "ADMIN" || user?.role === "TECHNICIAN";

    const [locations, setLocations] = useState<WarehouseLocation[]>([]);
    const [selectedLocation, setSelectedLocation] =
        useState<WarehouseLocation | null>(null);

    const [form, setForm] = useState<LoadForm>(initialForm);
    const [loading, setLoading] = useState(true);
    const [actionLoading, setActionLoading] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const fetchLocations = useCallback(async () => {
        try {
            const response = await api.get<LocationsResponse>(
                "/api/warehouse/locations/"
            );

            setLocations(response.data.locations);
            setError("");

            setSelectedLocation((current) => {
                if (!current) return null;

                return (
                    response.data.locations.find(
                        (location) => location.id === current.id
                    ) ?? null
                );
            });
        } catch (err) {
            console.error("Failed to fetch warehouse locations:", err);
            setError("Unable to load warehouse locations.");
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchLocations();

        const interval = setInterval(fetchLocations, 5000);
        return () => clearInterval(interval);
    }, [fetchLocations]);

    const storageLocations = locations.filter(
        (location) => !location.is_transfer_point
    );

    const availableLocations = storageLocations.filter(
        (location) => !location.occupied
    );

    const occupiedCount = storageLocations.filter(
        (location) => location.occupied
    ).length;

    const freeCount = storageLocations.length - occupiedCount;

    const updateForm = (field: keyof LoadForm, value: string) => {
        setForm((current) => ({ ...current, [field]: value }));
    };

    const handleLoad = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        setError("");
        setSuccess("");

        if (!canManageStock) {
            setError("You do not have permission to load pallets.");
            return;
        }

        if (!form.destination_code) {
            setError("Please select a destination location.");
            return;
        }

        setActionLoading(true);

        try {
            await api.post("/api/warehouse/pallets/load/", {
                pallet_number: form.pallet_number.trim(),
                barcode: form.barcode.trim(),
                product_name: form.product_name.trim(),
                quantity: Number(form.quantity),
                destination_code: form.destination_code,
            });

            setSuccess("Pallet loaded successfully.");
            setForm(initialForm);

            await fetchLocations();
        } catch (err: any) {
            console.error("Pallet load failed:", err);

            const responseData = err.response?.data;

            if (responseData?.errors) {
                const messages = Object.values(responseData.errors)
                    .flat()
                    .join(" ");

                setError(String(messages));
            } else {
                setError(
                    responseData?.message ||
                    "Unable to load pallet. Please check the details."
                );
            }
        } finally {
            setActionLoading(false);
        }
    };

    const handleUnload = async () => {
        if (!selectedLocation || !canManageStock) return;

        const confirmed = window.confirm(
            `Are you sure you want to unload the pallet at ${selectedLocation.code}?`
        );

        if (!confirmed) return;

        setError("");
        setSuccess("");
        setActionLoading(true);

        try {
            await api.post(
                `/api/warehouse/pallets/unload/${selectedLocation.code}/`
            );

            setSuccess(
                `Pallet unloaded successfully from ${selectedLocation.code}.`
            );

            setSelectedLocation(null);
            await fetchLocations();
        } catch (err: any) {
            console.error("Pallet unload failed:", err);

            setError(
                err.response?.data?.message ||
                "Unable to unload pallet. Please try again."
            );
        } finally {
            setActionLoading(false);
        }
    };

    const getLocationClasses = (location: WarehouseLocation) => {
        if (location.is_transfer_point) {
            return "border-blue-300 bg-blue-100 text-blue-800 hover:bg-blue-200";
        }

        if (location.occupied) {
            return "border-red-200 bg-red-100 text-red-800 hover:bg-red-200";
        }

        return "border-emerald-200 bg-emerald-100 text-emerald-800 hover:bg-emerald-200";
    };

    if (loading) {
        return (
            <div className="flex min-h-80 items-center justify-center text-slate-500">
                Loading warehouse floor...
            </div>
        );
    }

    return (
        <div className="page-shell warehouse-page space-y-7">
            <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900">
                        Warehouse Floor
                    </h1>
                    <p className="mt-1 text-sm text-slate-500">
                        Monitor storage locations and pallet placement.
                    </p>
                </div>

                <button
                    onClick={fetchLocations}
                    className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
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

            {success && (
                <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700">
                    {success}
                </div>
            )}

            <div className="warehouse-stats-grid grid gap-4 sm:grid-cols-3">
                <div className="warehouse-stat-card rounded-xl border border-slate-200 bg-white p-5">
                    <p className="text-sm text-slate-500">Total storage locations</p>
                    <p className="mt-2 text-2xl font-bold text-slate-900">
                        {storageLocations.length}
                    </p>
                </div>

                <div className="rounded-xl border border-slate-200 bg-white p-5">
                    <p className="text-sm text-slate-500">Occupied locations</p>
                    <p className="mt-2 text-2xl font-bold text-red-600">
                        {occupiedCount}
                    </p>
                </div>

                <div className="rounded-xl border border-slate-200 bg-white p-5">
                    <p className="text-sm text-slate-500">Available locations</p>
                    <p className="mt-2 text-2xl font-bold text-emerald-600">
                        {freeCount}
                    </p>
                </div>
            </div>

            {canManageStock && (
                <section className="warehouse-panel rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
                    <div className="mb-5 flex items-center gap-3">
                        <div className="rounded-lg bg-blue-50 p-3 text-blue-600">
                            <PackagePlus size={22} />
                        </div>
                        <div>
                            <h2 className="font-bold text-slate-900">
                                Load New Pallet
                            </h2>
                            <p className="text-sm text-slate-500">
                                Add a pallet to an available storage location.
                            </p>
                        </div>
                    </div>

                    <form onSubmit={handleLoad} className="grid gap-4 sm:grid-cols-2">
                        <div>
                            <label className="mb-2 block text-sm font-medium text-slate-700">
                                Pallet Number
                            </label>
                            <input
                                required
                                maxLength={50}
                                value={form.pallet_number}
                                onChange={(e) =>
                                    updateForm("pallet_number", e.target.value)
                                }
                                placeholder="e.g. PALLET-001"
                                className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                            />
                        </div>

                        <div>
                            <label className="mb-2 block text-sm font-medium text-slate-700">
                                Barcode
                            </label>
                            <input
                                required
                                maxLength={100}
                                value={form.barcode}
                                onChange={(e) =>
                                    updateForm("barcode", e.target.value)
                                }
                                placeholder="Enter barcode"
                                className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                            />
                        </div>

                        <div>
                            <label className="mb-2 block text-sm font-medium text-slate-700">
                                Product Name
                            </label>
                            <input
                                required
                                maxLength={200}
                                value={form.product_name}
                                onChange={(e) =>
                                    updateForm("product_name", e.target.value)
                                }
                                placeholder="e.g. Electronics"
                                className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                            />
                        </div>

                        <div>
                            <label className="mb-2 block text-sm font-medium text-slate-700">
                                Quantity
                            </label>
                            <input
                                required
                                type="number"
                                min="1"
                                step="1"
                                value={form.quantity}
                                onChange={(e) =>
                                    updateForm("quantity", e.target.value)
                                }
                                className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                            />
                        </div>

                        <div className="sm:col-span-2">
                            <label className="mb-2 block text-sm font-medium text-slate-700">
                                Destination Location
                            </label>
                            <select
                                required
                                value={form.destination_code}
                                onChange={(e) =>
                                    updateForm("destination_code", e.target.value)
                                }
                                className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                            >
                                <option value="">Select an available location</option>
                                {availableLocations.map((location) => (
                                    <option key={location.id} value={location.code}>
                                        {location.code}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="sm:col-span-2">
                            <button
                                type="submit"
                                disabled={actionLoading || availableLocations.length === 0}
                                className="w-full rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
                            >
                                {actionLoading ? "Processing..." : "Load Pallet"}
                            </button>

                            {availableLocations.length === 0 && (
                                <p className="mt-2 text-xs text-amber-600">
                                    No available storage locations.
                                </p>
                            )}
                        </div>
                    </form>
                </section>
            )}

            <section className="warehouse-map-panel rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
                <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <h2 className="text-lg font-bold text-slate-900">
                            Storage Layout
                        </h2>
                        <p className="mt-1 text-sm text-slate-500">
                            Select a location to inspect its details.
                        </p>
                    </div>

                    <div className="flex flex-wrap gap-3 text-xs font-medium">
                        <span className="flex items-center gap-2">
                            <span className="h-3 w-3 rounded bg-emerald-500" />
                            Available
                        </span>
                        <span className="flex items-center gap-2">
                            <span className="h-3 w-3 rounded bg-red-500" />
                            Occupied
                        </span>
                        <span className="flex items-center gap-2">
                            <span className="h-3 w-3 rounded bg-blue-500" />
                            Transfer
                        </span>
                    </div>
                </div>

                <div className="mx-auto grid max-w-2xl grid-cols-5 gap-2 sm:gap-4">
                    {Array.from({ length: 5 }, (_, rowIndex) =>
                        Array.from({ length: 5 }, (_, columnIndex) => {
                            const code = `${String.fromCharCode(65 + columnIndex)}${rowIndex + 1}`;

                            const location = locations.find(
                                (item) => item.code === code
                            );

                            if (!location) {
                                return (
                                    <div
                                        key={code}
                                        className="flex aspect-square items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50 text-xs text-slate-400"
                                    >
                                        {code}
                                    </div>
                                );
                            }

                            return (
                                <button
                                    key={location.id}
                                    onClick={() => setSelectedLocation(location)}
                                    className={`warehouse-cell flex aspect-square min-w-0 flex-col items-center justify-center rounded-xl border-2 transition hover:-translate-y-0.5 hover:shadow-md ${getLocationClasses(location)}`}
                                    aria-label={`${location.code}, ${
                                        location.is_transfer_point
                                            ? "Transfer point"
                                            : location.occupied
                                            ? "Occupied"
                                            : "Available"
                                    }`}
                                >
                                    <WarehouseIcon size={20} className="mb-1 sm:size-6" />
                                    <span className="text-xs font-bold sm:text-sm">
                                        {location.code}
                                    </span>
                                    <span className="mt-1 hidden text-[10px] sm:block">
                                        {location.is_transfer_point
                                            ? "Transfer"
                                            : location.occupied
                                            ? "Occupied"
                                            : "Free"}
                                    </span>
                                </button>
                            );
                        })
                    )}
                </div>

                <p className="mt-6 text-center text-xs text-slate-400">
                    A1 is the designated transfer point. The remaining 24
                    locations are for pallet storage.
                </p>
            </section>

            <p className="text-xs text-slate-400">
                Signed in as {user?.role}. Warehouse data refreshes every 5 seconds.
            </p>

            {selectedLocation && (
                <LocationDetailsModal
                    location={selectedLocation}
                    onClose={() => setSelectedLocation(null)}
                    onUnload={handleUnload}
                    canManageStock={canManageStock}
                    actionLoading={actionLoading}
                />
            )}
        </div>
    );
}
