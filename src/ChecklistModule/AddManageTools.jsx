
import { useCallback, useEffect, useState } from "react";
import {
    Plus,
    X,
    RefreshCw,
    Loader2,
    AlertCircle,
    CheckCircle2,
    Wrench,
    Search,
} from "lucide-react";
import { fetchWithAuth } from "../utilities/fetchWithAuth";



const SOURCE_MODULES_API = "/api/checklists/source-modules/";

const initialForm = {
    name: "",
    code: "",
    description: "",
    is_active: true,
};

export default function AddManageTools() {
    const [tools, setTools] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    const [showAddModal, setShowAddModal] = useState(false);
    const [form, setForm] = useState(initialForm);
    const [submitting, setSubmitting] = useState(false);

    const [searchTerm, setSearchTerm] = useState("");
    const [pageError, setPageError] = useState("");
    const [modalError, setModalError] = useState("");
    const [successMessage, setSuccessMessage] = useState("");

    const getErrorMessage = async (response) => {
        try {
            const result = await response.json();

            if (result?.message) {
                return result.message;
            }

            if (result?.detail) {
                return result.detail;
            }

            if (result?.errors) {
                return Object.values(result.errors)
                    .flat()
                    .join(" ");
            }
        } catch {
            // Response may not contain JSON.
        }

        return "Something went wrong. Please try again.";
    };

    const fetchTools = useCallback(async (isRefresh = false) => {
        if (isRefresh) {
            setRefreshing(true);
        } else {
            setLoading(true);
        }

        setPageError("");

        try {
            const response = await fetchWithAuth(
                SOURCE_MODULES_API,
                {
                    method: "GET",
                    headers: {
                        "Content-Type": "application/json",
                    },
                }
            );

            if (!response.ok) {
                throw new Error(await getErrorMessage(response));
            }

            const result = await response.json();

            setTools(Array.isArray(result?.data) ? result.data : []);
        } catch (error) {
            setPageError(
                error?.message ||
                "Unable to load source modules."
            );
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, []);

    useEffect(() => {
        fetchTools();
    }, [fetchTools]);

    const handleFormChange = (event) => {
        const { name, value, type, checked } = event.target;

        setForm((previous) => ({
            ...previous,
            [name]: type === "checkbox" ? checked : value,
        }));

        setModalError("");
    };

    const openAddModal = () => {
        setForm(initialForm);
        setModalError("");
        setShowAddModal(true);
    };

    const closeAddModal = () => {
        if (submitting) return;

        setShowAddModal(false);
        setForm(initialForm);
        setModalError("");
    };

    const handleAddTool = async (event) => {
        event.preventDefault();

        const name = form.name.trim();
        const code = form.code.trim().toUpperCase();
        const description = form.description.trim();

        if (!name || !code) {
            setModalError("Tool name and tool code are required.");
            return;
        }

        setSubmitting(true);
        setModalError("");

        try {
            const response = await fetchWithAuth(
                SOURCE_MODULES_API,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify({
                        name,
                        code,
                        description,
                        is_active: form.is_active,
                    }),
                }
            );

            if (!response.ok) {
                throw new Error(await getErrorMessage(response));
            }

            const result = await response.json();

            setShowAddModal(false);
            setForm(initialForm);
            setSuccessMessage(
                result?.message || "Tool added successfully."
            );

            await fetchTools(true);
        } catch (error) {
            setModalError(
                error?.message || "Unable to add tool."
            );
        } finally {
            setSubmitting(false);
        }
    };

    const filteredTools = tools.filter((tool) => {
        const search = searchTerm.toLowerCase();

        return (
            String(tool.name || "").toLowerCase().includes(search) ||
            String(tool.code || "").toLowerCase().includes(search) ||
            String(tool.description || "").toLowerCase().includes(search)
        );
    });

    useEffect(() => {
        if (!successMessage) return;

        const timeout = setTimeout(() => {
            setSuccessMessage("");
        }, 4000);

        return () => clearTimeout(timeout);
    }, [successMessage]);

    return (
        <div className="min-h-screen bg-[#f5f8fc] px-4 py-6 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-7xl">

                {/* Page Header */}
                <div className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <div className="mb-2 flex items-center gap-2 text-sm text-slate-500">
                            <Wrench size={16} />
                            <span>Administration</span>
                            <span>/</span>
                            <span className="font-medium text-slate-700">
                                Add / Manage Tools
                            </span>
                        </div>

                        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                            Add / Manage Tools
                        </h1>

                        <p className="mt-1 text-sm text-slate-500">
                            Manage the compliance assessment source modules.
                        </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                        <button
                            type="button"
                            onClick={() => fetchTools(true)}
                            disabled={loading || refreshing}
                            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            {refreshing ? (
                                <Loader2 size={16} className="animate-spin" />
                            ) : (
                                <RefreshCw size={16} />
                            )}
                            Refresh
                        </button>

                        <button
                            type="button"
                            onClick={openAddModal}
                            className="inline-flex items-center gap-2 rounded-xl bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-800"
                        >
                            <Plus size={17} />
                            Add Tool
                        </button>
                    </div>
                </div>

                {/* Success Message */}
                {successMessage && (
                    <div className="mb-5 flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
                        <CheckCircle2 size={18} />
                        <span>{successMessage}</span>
                    </div>
                )}

                {/* Summary */}
                <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
                    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                        <p className="text-sm font-medium text-slate-500">
                            Total Tools
                        </p>
                        <p className="mt-2 text-3xl font-bold text-slate-900">
                            {tools.length}
                        </p>
                    </div>

                    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                        <p className="text-sm font-medium text-slate-500">
                            Active Tools
                        </p>
                        <p className="mt-2 text-3xl font-bold text-emerald-700">
                            {tools.filter((tool) => tool.is_active).length}
                        </p>
                    </div>

                    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                        <p className="text-sm font-medium text-slate-500">
                            Inactive Tools
                        </p>
                        <p className="mt-2 text-3xl font-bold text-slate-500">
                            {tools.filter((tool) => !tool.is_active).length}
                        </p>
                    </div>
                </div>

                {/* Tools Table */}
                <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

                    <div className="flex flex-col gap-4 border-b border-slate-100 p-5 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                            <h2 className="text-lg font-bold text-slate-900">
                                Source Modules
                            </h2>
                            <p className="mt-1 text-sm text-slate-500">
                                Available compliance tools registered in the system.
                            </p>
                        </div>

                        <div className="relative w-full sm:max-w-xs">
                            <Search
                                size={17}
                                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                            />
                            <input
                                type="text"
                                value={searchTerm}
                                onChange={(event) =>
                                    setSearchTerm(event.target.value)
                                }
                                placeholder="Search tools..."
                                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm text-slate-700 outline-none transition focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-100"
                            />
                        </div>
                    </div>

                    {pageError && (
                        <div className="m-5 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                            <AlertCircle size={18} className="mt-0.5 shrink-0" />
                            <div className="flex-1">
                                <p className="font-semibold">
                                    Unable to load tools
                                </p>
                                <p className="mt-1">{pageError}</p>
                                <button
                                    type="button"
                                    onClick={() => fetchTools()}
                                    className="mt-2 font-semibold underline"
                                >
                                    Try again
                                </button>
                            </div>
                        </div>
                    )}

                    {loading ? (
                        <div className="flex min-h-[260px] flex-col items-center justify-center gap-3">
                            <Loader2
                                size={28}
                                className="animate-spin text-blue-700"
                            />
                            <p className="text-sm text-slate-500">
                                Loading source modules...
                            </p>
                        </div>
                    ) : !pageError && filteredTools.length === 0 ? (
                        <div className="flex min-h-[260px] flex-col items-center justify-center px-6 text-center">
                            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-blue-700">
                                <Wrench size={25} />
                            </div>

                            <h3 className="text-base font-bold text-slate-800">
                                {searchTerm
                                    ? "No matching tools found"
                                    : "No tools added yet"}
                            </h3>

                            <p className="mt-1 max-w-sm text-sm text-slate-500">
                                {searchTerm
                                    ? "Try searching with a different name or code."
                                    : "Add your first source module to get started."}
                            </p>

                            {!searchTerm && (
                                <button
                                    type="button"
                                    onClick={openAddModal}
                                    className="mt-5 inline-flex items-center gap-2 rounded-xl bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-800"
                                >
                                    <Plus size={16} />
                                    Add Tool
                                </button>
                            )}
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full min-w-[750px] text-left">
                                <thead className="bg-slate-50">
                                    <tr>
                                        <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-slate-500">
                                            Tool Name
                                        </th>
                                        <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-slate-500">
                                            Code
                                        </th>
                                        <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-slate-500">
                                            Description
                                        </th>
                                        <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-slate-500">
                                            Status
                                        </th>
                                    </tr>
                                </thead>

                                <tbody className="divide-y divide-slate-100">
                                    {filteredTools.map((tool) => (
                                        <tr
                                            key={tool.id}
                                            className="transition hover:bg-slate-50/70"
                                        >
                                            <td className="px-6 py-5">
                                                <div className="flex items-center gap-3">
                                                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
                                                        <Wrench size={18} />
                                                    </div>
                                                    <span className="font-semibold text-slate-800">
                                                        {tool.name}
                                                    </span>
                                                </div>
                                            </td>

                                            <td className="px-6 py-5">
                                                <span className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 font-mono text-xs font-semibold text-slate-700">
                                                    {tool.code}
                                                </span>
                                            </td>

                                            <td className="max-w-md px-6 py-5 text-sm leading-6 text-slate-600">
                                                {tool.description || "—"}
                                            </td>

                                            <td className="px-6 py-5">
                                                <span
                                                    className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-semibold ${
                                                        tool.is_active
                                                            ? "bg-emerald-50 text-emerald-700"
                                                            : "bg-slate-100 text-slate-600"
                                                    }`}
                                                >
                                                    <span
                                                        className={`h-1.5 w-1.5 rounded-full ${
                                                            tool.is_active
                                                                ? "bg-emerald-500"
                                                                : "bg-slate-400"
                                                        }`}
                                                    />
                                                    {tool.is_active
                                                        ? "Active"
                                                        : "Inactive"}
                                                </span>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}

                    {!loading && !pageError && filteredTools.length > 0 && (
                        <div className="border-t border-slate-100 bg-slate-50/70 px-6 py-3">
                            <p className="text-xs text-slate-500">
                                Showing {filteredTools.length} of {tools.length} tools
                            </p>
                        </div>
                    )}
                </div>
            </div>

            {/* Add Tool Modal */}
            {showAddModal && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 px-4 py-6 backdrop-blur-[2px]"
                    onMouseDown={(event) => {
                        if (event.target === event.currentTarget) {
                            closeAddModal();
                        }
                    }}
                >
                    <div className="w-full max-w-lg overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
                        <div className="flex items-start justify-between border-b border-slate-100 px-6 py-5">
                            <div>
                                <h2 className="text-lg font-bold text-slate-900">
                                    Add New Tool
                                </h2>
                                <p className="mt-1 text-sm text-slate-500">
                                    Register a new compliance source module.
                                </p>
                            </div>

                            <button
                                type="button"
                                onClick={closeAddModal}
                                disabled={submitting}
                                className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 disabled:opacity-50"
                                aria-label="Close modal"
                            >
                                <X size={19} />
                            </button>
                        </div>

                        <form onSubmit={handleAddTool}>
                            <div className="space-y-5 px-6 py-6">
                                {modalError && (
                                    <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                                        <AlertCircle
                                            size={17}
                                            className="mt-0.5 shrink-0"
                                        />
                                        <span>{modalError}</span>
                                    </div>
                                )}

                                <div>
                                    <label
                                        htmlFor="tool-name"
                                        className="mb-2 block text-sm font-semibold text-slate-700"
                                    >
                                        Tool Name
                                        <span className="ml-1 text-red-500">*</span>
                                    </label>

                                    <input
                                        id="tool-name"
                                        name="name"
                                        type="text"
                                        value={form.name}
                                        onChange={handleFormChange}
                                        placeholder="e.g. Consent Management"
                                        required
                                        maxLength={150}
                                        className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                                    />
                                </div>

                                <div>
                                    <label
                                        htmlFor="tool-code"
                                        className="mb-2 block text-sm font-semibold text-slate-700"
                                    >
                                        Tool Code
                                        <span className="ml-1 text-red-500">*</span>
                                    </label>

                                    <input
                                        id="tool-code"
                                        name="code"
                                        type="text"
                                        value={form.code}
                                        onChange={handleFormChange}
                                        placeholder="e.g. CONSENT"
                                        required
                                        maxLength={50}
                                        className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm uppercase text-slate-800 outline-none transition placeholder:normal-case placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                                    />

                                    <p className="mt-1.5 text-xs text-slate-400">
                                        The code will be saved in uppercase.
                                    </p>
                                </div>

                                <div>
                                    <label
                                        htmlFor="tool-description"
                                        className="mb-2 block text-sm font-semibold text-slate-700"
                                    >
                                        Description
                                    </label>

                                    <textarea
                                        id="tool-description"
                                        name="description"
                                        value={form.description}
                                        onChange={handleFormChange}
                                        placeholder="Describe what this tool assesses..."
                                        rows={3}
                                        maxLength={500}
                                        className="w-full resize-none rounded-xl border border-slate-200 px-4 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                                    />
                                </div>

                                <label className="flex cursor-pointer items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
                                    <div>
                                        <p className="text-sm font-semibold text-slate-800">
                                            Active Tool
                                        </p>
                                        <p className="mt-1 text-xs text-slate-500">
                                            Make this tool available for use.
                                        </p>
                                    </div>

                                    <input
                                        type="checkbox"
                                        name="is_active"
                                        checked={form.is_active}
                                        onChange={handleFormChange}
                                        className="h-4 w-4 accent-blue-700"
                                    />
                                </label>
                            </div>

                            <div className="flex justify-end gap-3 border-t border-slate-100 bg-slate-50/70 px-6 py-4">
                                <button
                                    type="button"
                                    onClick={closeAddModal}
                                    disabled={submitting}
                                    className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 disabled:opacity-50"
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    disabled={submitting}
                                    className="inline-flex items-center gap-2 rounded-xl bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-60"
                                >
                                    {submitting && (
                                        <Loader2
                                            size={16}
                                            className="animate-spin"
                                        />
                                    )}
                                    {submitting ? "Adding..." : "Add Tool"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
