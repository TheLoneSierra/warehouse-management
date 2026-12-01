
import { useState, type FormEvent } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Login() {
    const { login, user, loading } = useAuth();
    const navigate = useNavigate();

    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [submitting, setSubmitting] = useState(false);

    if (loading) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-slate-950 text-white">
                Loading...
            </div>
        );
    }

    if (user) return <Navigate to="/dashboard" replace />;

    const handleSubmit = async (event: FormEvent) => {
        event.preventDefault();
        setError("");
        setSubmitting(true);

        try {
            await login(username, password);
            navigate("/dashboard");
        } catch {
            setError("Invalid username or password. Please try again.");
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <main className="login-screen flex min-h-screen items-center justify-center bg-slate-950 px-4 py-10">
            <div className="login-card grid w-full max-w-5xl overflow-hidden rounded-2xl bg-white shadow-2xl md:grid-cols-2">

                {/* Left branding panel */}
                <section className="login-brand-panel hidden flex-col justify-between bg-slate-900 p-12 text-white md:flex">
                    <div>
                        <div className="text-2xl font-bold tracking-tight">
                            WAREHOUSE<span className="text-blue-400">OS</span>
                        </div>

                        <div className="mt-20">
                            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-blue-400">
                                Warehouse Management System
                            </p>

                            <h1 className="mt-5 text-4xl font-bold leading-tight">
                                Smarter warehouse operations start here.
                            </h1>

                            <p className="mt-5 leading-7 text-slate-400">
                                Manage inventory, monitor storage locations,
                                and keep your warehouse operations moving.
                            </p>
                        </div>
                    </div>

                    <p className="text-sm text-slate-500">
                        Secure warehouse operations portal
                    </p>
                </section>

                {/* Login form */}
                <section className="login-form-panel flex items-center justify-center px-7 py-12 sm:px-12">
                    <form onSubmit={handleSubmit} className="w-full max-w-sm">
                        <div className="mb-10 md:hidden">
                            <div className="text-2xl font-bold text-slate-900">
                                WAREHOUSE<span className="text-blue-600">OS</span>
                            </div>
                            <p className="mt-2 text-xs font-semibold uppercase tracking-widest text-slate-500">
                                Warehouse Management System
                            </p>
                        </div>

                        <p className="text-sm font-semibold uppercase tracking-widest text-blue-600">
                            Welcome back
                        </p>

                        <h2 className="mt-3 text-3xl font-bold tracking-tight text-slate-900">
                            Sign in to your account
                        </h2>

                        <p className="mt-3 text-sm leading-6 text-slate-500">
                            Enter your credentials to access your warehouse.
                        </p>

                        <div className="mt-9 space-y-5">
                            <div>
                                <label
                                    htmlFor="username"
                                    className="mb-2 block text-sm font-semibold text-slate-700"
                                >
                                    Username
                                </label>

                                <input
                                    id="username"
                                    value={username}
                                    onChange={(e) => setUsername(e.target.value)}
                                    placeholder="Enter your username"
                                    autoComplete="username"
                                    required
                                    className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
                                />
                            </div>

                            <div>
                                <label
                                    htmlFor="password"
                                    className="mb-2 block text-sm font-semibold text-slate-700"
                                >
                                    Password
                                </label>

                                <input
                                    id="password"
                                    type="password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    placeholder="Enter your password"
                                    autoComplete="current-password"
                                    required
                                    className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
                                />
                            </div>
                        </div>

                        {error && (
                            <p className="mt-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-600">
                                {error}
                            </p>
                        )}

                        <button
                            type="submit"
                            disabled={submitting}
                            className="mt-7 w-full rounded-lg bg-blue-600 px-4 py-3 font-semibold text-white shadow-lg shadow-blue-600/20 transition hover:bg-blue-700 focus:outline-none focus:ring-4 focus:ring-blue-200 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            {submitting ? "Signing in..." : "Sign in"}
                        </button>

                        <p className="mt-8 text-center text-xs text-slate-400">
                            Authorized access only · Secure warehouse portal
                        </p>
                    </form>
                </section>
            </div>
        </main>
    );
}
