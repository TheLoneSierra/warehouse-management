
import { useCallback, useEffect, useState, type FormEvent } from "react";
import {
    Users as UsersIcon,
    UserPlus,
    RefreshCw,
    ShieldCheck,
    Pencil,
    UserX,
    X,
} from "lucide-react";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";
import type { UserRole } from "../types";

interface ManagedUser {
    id: number;
    username: string;
    is_active: boolean;
    role: UserRole | null;
}

interface UsersResponse {
    success: boolean;
    users: ManagedUser[];
}

interface CreateForm {
    username: string;
    password: string;
    role: "AUDITOR" | "TECHNICIAN";
}

interface EditForm {
    role: "AUDITOR" | "TECHNICIAN";
    password: string;
}

const initialCreateForm: CreateForm = {
    username: "",
    password: "",
    role: "TECHNICIAN",
};

export default function Users() {
    const { user } = useAuth();

    const [users, setUsers] = useState<ManagedUser[]>([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const [showCreate, setShowCreate] = useState(false);
    const [editingUser, setEditingUser] = useState<ManagedUser | null>(null);

    const [createForm, setCreateForm] =
        useState<CreateForm>(initialCreateForm);

    const [editForm, setEditForm] = useState<EditForm>({
        role: "TECHNICIAN",
        password: "",
    });

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const fetchUsers = useCallback(async () => {
        try {
            const response = await api.get<UsersResponse>(
                "/api/warehouse/users/"
            );

            setUsers(response.data.users);
            setError("");
        } catch (err: any) {
            console.error("Failed to fetch users:", err);
            setError(
                err.response?.data?.detail ||
                "Unable to load users. Please try again."
            );
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchUsers();
    }, [fetchUsers]);

    const handleCreate = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        setError("");
        setSuccess("");

        setSaving(true);

        try {
            await api.post("/api/warehouse/users/", {
                username: createForm.username.trim(),
                password: createForm.password,
                role: createForm.role,
            });

            setSuccess("User created successfully.");
            setCreateForm(initialCreateForm);
            setShowCreate(false);

            await fetchUsers();
        } catch (err: any) {
            console.error("Create user failed:", err);

            const data = err.response?.data;

            if (data?.username || data?.password || data?.role) {
                const messages = Object.values(data)
                    .flat()
                    .filter((value) => typeof value === "string");

                setError(messages.join(" "));
            } else {
                setError(
                    data?.detail ||
                    data?.message ||
                    "Unable to create user. Check the entered details."
                );
            }
        } finally {
            setSaving(false);
        }
    };

    const openEdit = (managedUser: ManagedUser) => {
        setEditingUser(managedUser);

        setEditForm({
            role:
                managedUser.role === "AUDITOR"
                    ? "AUDITOR"
                    : "TECHNICIAN",
            password: "",
        });

        setError("");
        setSuccess("");
    };

    const handleUpdate = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        if (!editingUser) return;

        setError("");
        setSuccess("");

        const payload: {
            role: "AUDITOR" | "TECHNICIAN";
            password?: string;
        } = {
            role: editForm.role,
        };

        if (editForm.password.trim()) {
            payload.password = editForm.password;
        }

        setSaving(true);

        try {
            await api.patch(
                `/api/warehouse/users/${editingUser.id}/`,
                payload
            );

            setSuccess(`Updated ${editingUser.username} successfully.`);
            setEditingUser(null);

            await fetchUsers();
        } catch (err: any) {
            console.error("Update user failed:", err);

            const data = err.response?.data;

            if (data && typeof data === "object") {
                const messages = Object.values(data)
                    .flat()
                    .filter((value) => typeof value === "string");

                setError(
                    messages.join(" ") ||
                    "Unable to update user."
                );
            } else {
                setError("Unable to update user.");
            }
        } finally {
            setSaving(false);
        }
    };

    const handleDeactivate = async (managedUser: ManagedUser) => {
        if (managedUser.id === user?.id) return;

        const confirmed = window.confirm(
            `Are you sure you want to remove access for ${managedUser.username}?`
        );

        if (!confirmed) return;

        setError("");
        setSuccess("");

        try {
            await api.delete(
                `/api/warehouse/users/${managedUser.id}/`
            );

            setSuccess(`Access removed for ${managedUser.username}.`);

            await fetchUsers();
        } catch (err: any) {
            console.error("Deactivate user failed:", err);

            setError(
                err.response?.data?.message ||
                "Unable to deactivate this user."
            );
        }
    };

    const activeCount = users.filter((item) => item.is_active).length;
    const inactiveCount = users.length - activeCount;

    const getRoleBadge = (role: UserRole | null) => {
        const styles: Record<string, string> = {
            ADMIN: "bg-violet-100 text-violet-700",
            AUDITOR: "bg-blue-100 text-blue-700",
            TECHNICIAN: "bg-emerald-100 text-emerald-700",
        };

        return (
            <span
                className={`rounded-full px-3 py-1 text-xs font-semibold ${
                    styles[role || ""] || "bg-slate-100 text-slate-600"
                }`}
            >
                {role || "Unassigned"}
            </span>
        );
    };

    if (loading) {
        return (
            <div className="flex min-h-80 items-center justify-center text-slate-500">
                Loading users...
            </div>
        );
    }

    return (
        <div className="page-shell users-page space-y-7">
            <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900">
                        User Management
                    </h1>
                    <p className="mt-1 text-sm text-slate-500">
                        Create accounts, manage roles and control user access.
                    </p>
                </div>

                <div className="flex gap-2">
                    <button
                        onClick={fetchUsers}
                        className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
                    >
                        <RefreshCw size={16} />
                        Refresh
                    </button>

                    <button
                        onClick={() => {
                            setError("");
                            setSuccess("");
                            setShowCreate(true);
                        }}
                        className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
                    >
                        <UserPlus size={17} />
                        Add User
                    </button>
                </div>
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

            <div className="users-stats-grid grid gap-4 sm:grid-cols-3">
                <div className="users-stat-card rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                    <div className="flex items-center justify-between">
                        <p className="text-sm text-slate-500">Total Users</p>
                        <UsersIcon className="text-blue-600" size={22} />
                    </div>
                    <p className="mt-3 text-3xl font-bold text-slate-900">
                        {users.length}
                    </p>
                </div>

                <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                    <div className="flex items-center justify-between">
                        <p className="text-sm text-slate-500">Active Users</p>
                        <ShieldCheck className="text-emerald-600" size={22} />
                    </div>
                    <p className="mt-3 text-3xl font-bold text-emerald-600">
                        {activeCount}
                    </p>
                </div>

                <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                    <div className="flex items-center justify-between">
                        <p className="text-sm text-slate-500">Inactive Users</p>
                        <UserX className="text-red-600" size={22} />
                    </div>
                    <p className="mt-3 text-3xl font-bold text-red-600">
                        {inactiveCount}
                    </p>
                </div>
            </div>

            <section className="users-table-panel overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
                <div className="border-b border-slate-200 p-5">
                    <h2 className="font-bold text-slate-900">
                        All Users
                    </h2>
                    <p className="mt-1 text-sm text-slate-500">
                        Manage registered warehouse accounts.
                    </p>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full min-w-[650px] text-left text-sm">
                        <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                            <tr>
                                <th className="px-5 py-4">User</th>
                                <th className="px-5 py-4">Role</th>
                                <th className="px-5 py-4">Status</th>
                                <th className="px-5 py-4 text-right">Actions</th>
                            </tr>
                        </thead>

                        <tbody className="divide-y divide-slate-100">
                            {users.map((managedUser) => {
                                const isSelf = managedUser.id === user?.id;

                                return (
                                    <tr key={managedUser.id} className="hover:bg-slate-50">
                                        <td className="px-5 py-4">
                                            <div className="flex items-center gap-3">
                                                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-50 font-bold text-blue-700">
                                                    {managedUser.username.charAt(0).toUpperCase()}
                                                </div>

                                                <div>
                                                    <p className="font-semibold text-slate-800">
                                                        {managedUser.username}
                                                    </p>
                                                    <p className="text-xs text-slate-400">
                                                        ID: {managedUser.id}
                                                        {isSelf ? " · You" : ""}
                                                    </p>
                                                </div>
                                            </div>
                                        </td>

                                        <td className="px-5 py-4">
                                            {getRoleBadge(managedUser.role)}
                                        </td>

                                        <td className="px-5 py-4">
                                            <span
                                                className={`rounded-full px-3 py-1 text-xs font-semibold ${
                                                    managedUser.is_active
                                                        ? "bg-emerald-100 text-emerald-700"
                                                        : "bg-red-100 text-red-700"
                                                }`}
                                            >
                                                {managedUser.is_active ? "Active" : "Inactive"}
                                            </span>
                                        </td>

                                        <td className="px-5 py-4">
                                            <div className="flex justify-end gap-2">
                                                <button
                                                    disabled={!managedUser.is_active || isSelf}
                                                    onClick={() => openEdit(managedUser)}
                                                    title={isSelf ? "You cannot edit your own account here" : "Edit user"}
                                                    className="rounded-lg p-2 text-blue-600 hover:bg-blue-50 disabled:cursor-not-allowed disabled:opacity-30"
                                                >
                                                    <Pencil size={17} />
                                                </button>

                                                <button
                                                    disabled={!managedUser.is_active || isSelf}
                                                    onClick={() => handleDeactivate(managedUser)}
                                                    title={isSelf ? "You cannot deactivate yourself" : "Remove user access"}
                                                    className="rounded-lg p-2 text-red-600 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-30"
                                                >
                                                    <UserX size={17} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })}

                            {users.length === 0 && (
                                <tr>
                                    <td
                                        colSpan={4}
                                        className="px-5 py-12 text-center text-slate-500"
                                    >
                                        No users found.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </section>

            {/* Create user modal */}
            {showCreate && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4">
                    <form
                        onSubmit={handleCreate}
                        className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl"
                    >
                        <div className="mb-6 flex items-center justify-between">
                            <div>
                                <h2 className="text-xl font-bold text-slate-900">
                                    Create User
                                </h2>
                                <p className="mt-1 text-sm text-slate-500">
                                    Register a new warehouse account.
                                </p>
                            </div>

                            <button
                                type="button"
                                onClick={() => setShowCreate(false)}
                                className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        <div className="space-y-4">
                            <div>
                                <label className="mb-2 block text-sm font-medium text-slate-700">
                                    Username
                                </label>
                                <input
                                    required
                                    maxLength={150}
                                    value={createForm.username}
                                    onChange={(e) =>
                                        setCreateForm({
                                            ...createForm,
                                            username: e.target.value,
                                        })
                                    }
                                    placeholder="Enter username"
                                    className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                                />
                            </div>

                            <div>
                                <label className="mb-2 block text-sm font-medium text-slate-700">
                                    Password
                                </label>
                                <input
                                    required
                                    type="password"
                                    minLength={8}
                                    value={createForm.password}
                                    onChange={(e) =>
                                        setCreateForm({
                                            ...createForm,
                                            password: e.target.value,
                                        })
                                    }
                                    placeholder="Minimum 8 characters"
                                    className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                                />
                            </div>

                            <div>
                                <label className="mb-2 block text-sm font-medium text-slate-700">
                                    Role
                                </label>
                                <select
                                    value={createForm.role}
                                    onChange={(e) =>
                                        setCreateForm({
                                            ...createForm,
                                            role: e.target.value as CreateForm["role"],
                                        })
                                    }
                                    className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                                >
                                    <option value="TECHNICIAN">Technician</option>
                                    <option value="AUDITOR">Auditor</option>
                                </select>
                            </div>
                        </div>

                        <div className="mt-7 flex gap-3">
                            <button
                                type="button"
                                onClick={() => setShowCreate(false)}
                                className="flex-1 rounded-lg border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50"
                            >
                                Cancel
                            </button>

                            <button
                                type="submit"
                                disabled={saving}
                                className="flex-1 rounded-lg bg-blue-600 px-4 py-3 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
                            >
                                {saving ? "Creating..." : "Create User"}
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {/* Edit user modal */}
            {editingUser && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4">
                    <form
                        onSubmit={handleUpdate}
                        className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl"
                    >
                        <div className="mb-6 flex items-center justify-between">
                            <div>
                                <h2 className="text-xl font-bold text-slate-900">
                                    Edit User
                                </h2>
                                <p className="mt-1 text-sm text-slate-500">
                                    {editingUser.username}
                                </p>
                            </div>

                            <button
                                type="button"
                                onClick={() => setEditingUser(null)}
                                className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        <div className="space-y-4">
                            <div>
                                <label className="mb-2 block text-sm font-medium text-slate-700">
                                    Role
                                </label>
                                <select
                                    value={editForm.role}
                                    onChange={(e) =>
                                        setEditForm({
                                            ...editForm,
                                            role: e.target.value as EditForm["role"],
                                        })
                                    }
                                    className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500"
                                >
                                    <option value="TECHNICIAN">Technician</option>
                                    <option value="AUDITOR">Auditor</option>
                                </select>
                            </div>

                            <div>
                                <label className="mb-2 block text-sm font-medium text-slate-700">
                                    New Password
                                </label>
                                <input
                                    type="password"
                                    minLength={8}
                                    value={editForm.password}
                                    onChange={(e) =>
                                        setEditForm({
                                            ...editForm,
                                            password: e.target.value,
                                        })
                                    }
                                    placeholder="Leave blank to keep current password"
                                    className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none focus:border-blue-500"
                                />
                                <p className="mt-1 text-xs text-slate-400">
                                    Minimum 8 characters if changing.
                                </p>
                            </div>
                        </div>

                        <div className="mt-7 flex gap-3">
                            <button
                                type="button"
                                onClick={() => setEditingUser(null)}
                                className="flex-1 rounded-lg border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50"
                            >
                                Cancel
                            </button>

                            <button
                                type="submit"
                                disabled={saving}
                                className="flex-1 rounded-lg bg-blue-600 px-4 py-3 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
                            >
                                {saving ? "Saving..." : "Save Changes"}
                            </button>
                        </div>
                    </form>
                </div>
            )}
        </div>
    );
}
