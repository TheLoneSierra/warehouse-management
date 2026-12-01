
import type { WarehouseLocation } from "../types";

interface Props {
    location: WarehouseLocation;
    onClose: () => void;
    onUnload?: () => void;
    canManageStock: boolean;
    actionLoading: boolean;
}

export default function LocationDetailsModal({
    location,
    onClose,
    onUnload,
    canManageStock,
    actionLoading,
}: Props) {
    const pallet = location.pallet;

    return (
        <div
            className="location-modal fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4"
            onClick={onClose}
        >
            <div
                className="location-modal-card w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl"
                onClick={(event) => event.stopPropagation()}
            >
                <div className="flex items-start justify-between">
                    <div>
                        <p className="text-sm font-medium text-slate-500">
                            Warehouse location
                        </p>
                        <h2 className="mt-1 text-2xl font-bold text-slate-900">
                            {location.code}
                        </h2>
                    </div>

                    <button
                        onClick={onClose}
                        aria-label="Close modal"
                        className="rounded-lg px-3 py-1 text-xl text-slate-400 hover:bg-slate-100"
                    >
                        ×
                    </button>
                </div>

                <div className="mt-5">
                    <span
                        className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
                            location.is_transfer_point
                                ? "bg-blue-100 text-blue-700"
                                : location.occupied
                                ? "bg-red-100 text-red-700"
                                : "bg-emerald-100 text-emerald-700"
                        }`}
                    >
                        {location.is_transfer_point
                            ? "Transfer Point"
                            : location.occupied
                            ? "Occupied"
                            : "Available"}
                    </span>
                </div>

                {pallet ? (
                    <div className="mt-6 space-y-4 rounded-xl border border-violet-300/10 bg-slate-50 p-5">
                        <h3 className="font-semibold text-slate-800">
                            Pallet Details
                        </h3>

                        {[
                            ["Pallet Number", pallet.pallet_number],
                            ["Barcode", pallet.barcode],
                            ["Product Name", pallet.product_name],
                            ["Quantity", String(pallet.quantity)],
                        ].map(([label, value]) => (
                            <div key={label}>
                                <p className="text-xs text-slate-500">{label}</p>
                                <p className="mt-1 font-medium text-slate-900">
                                    {value}
                                </p>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="mt-6 rounded-xl border border-violet-300/10 bg-slate-50 p-5 text-sm text-slate-500">
                        {location.is_transfer_point
                            ? "This is the warehouse transfer point."
                            : "No pallet is currently stored at this location."}
                    </div>
                )}

                {canManageStock &&
                    location.occupied &&
                    !location.is_transfer_point && (
                        <button
                            onClick={onUnload}
                            disabled={actionLoading}
                            className="mt-6 w-full rounded-lg bg-red-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-red-700 disabled:opacity-50"
                        >
                            {actionLoading ? "Unloading..." : "Unload Pallet"}
                        </button>
                    )}

                <button
                    onClick={onClose}
                    className="mt-3 w-full rounded-lg bg-slate-100 px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-200"
                >
                    Close
                </button>
            </div>
        </div>
    );
}
