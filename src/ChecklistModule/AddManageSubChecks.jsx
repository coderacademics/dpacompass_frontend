
import { useCallback, useEffect, useState } from "react";
import {
    FiPlus,
    FiSearch,
    FiRefreshCw,
    FiLoader,
    FiX,
    FiList,
    FiCheckCircle,
    FiAlertCircle,
    FiChevronDown,
} from "react-icons/fi";



import { fetchWithAuth } from "../utilities/fetchWithAuth";
import { ListChecks } from "lucide-react";

const CHECKLIST_API = "/api/checklists/items/";
const DOMAINS_API = "/api/checklists/domains/";
const SUB_CHECKS_API = "/api/checklists/sub-checks/";
const SOURCE_MODULES_API = "/api/checklists/source-modules/";

const initialForm = {
    domain: "",
    checklist: "",
    source_module: "",
    name: "",
    evaluation_mode: "AUTOMATED",
};

export default function AddManageSubChecks() {
    const [checklists, setChecklists] = useState([]);
    const [domains, setDomains] = useState([]);
    const [subChecks, setSubChecks] = useState([]);
    const [sourceModules, setSourceModules] = useState([]);

    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [pageError, setPageError] = useState("");

    const [showModal, setShowModal] = useState(false);
    const [form, setForm] = useState(initialForm);
    const [submitting, setSubmitting] = useState(false);
    const [modalError, setModalError] = useState("");

    const [searchTerm, setSearchTerm] = useState("");
    const [domainFilter, setDomainFilter] = useState("all");
    const [checklistFilter, setChecklistFilter] = useState("all");
    const [moduleFilter, setModuleFilter] = useState("all");

    const [notification, setNotification] = useState(null);

    const getErrorMessage = async (response) => {
        try {
            const result = await response.json();

            if (result?.message) return result.message;
            if (result?.detail) return result.detail;

            if (result?.errors) {
                return Object.values(result.errors).flat().join(" ");
            }
        } catch {
            // Response may not contain JSON.
        }

        return "Something went wrong. Please try again.";
    };

    const loadData = useCallback(async (isRefresh = false) => {
        if (isRefresh) {
            setRefreshing(true);
        } else {
            setLoading(true);
        }

        setPageError("");

        try {
            const [
                checklistResponse,
                domainResponse,
                subCheckResponse,
                moduleResponse,
            ] = await Promise.all([
                fetchWithAuth(CHECKLIST_API),
                fetchWithAuth(DOMAINS_API),
                fetchWithAuth(SUB_CHECKS_API),
                fetchWithAuth(SOURCE_MODULES_API),
            ]);

            if (!checklistResponse.ok) {
                throw new Error(
                    await getErrorMessage(checklistResponse)
                );
            }

            if (!domainResponse.ok) {
                throw new Error(await getErrorMessage(domainResponse));
            }

            if (!subCheckResponse.ok) {
                throw new Error(
                    await getErrorMessage(subCheckResponse)
                );
            }

            if (!moduleResponse.ok) {
                throw new Error(
                    await getErrorMessage(moduleResponse)
                );
            }

            const checklistResult = await checklistResponse.json();
            const domainResult = await domainResponse.json();
            const subCheckResult = await subCheckResponse.json();
            const moduleResult = await moduleResponse.json();

            setChecklists(
                Array.isArray(checklistResult.data)
                    ? checklistResult.data
                    : []
            );

            setDomains(
                Array.isArray(domainResult.data) ? domainResult.data : []
            );

            setSubChecks(
                Array.isArray(subCheckResult.data)
                    ? subCheckResult.data
                    : []
            );

            setSourceModules(
                Array.isArray(moduleResult.data)
                    ? moduleResult.data
                    : []
            );
        } catch (error) {
            setPageError(
                error?.message || "Unable to load sub-check data."
            );
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, []);

    useEffect(() => {
        loadData();
    }, [loadData]);

    useEffect(() => {
        if (!notification) return;

        const timeout = setTimeout(() => {
            setNotification(null);
        }, 4000);

        return () => clearTimeout(timeout);
    }, [notification]);

    const getChecklistName = (checklistId) => {
        const checklist = checklists.find(
            (item) => Number(item.id) === Number(checklistId)
        );

        return checklist
            ? `${checklist.rule_id} — ${checklist.description}`
            : `Checklist ID ${checklistId}`;
    };

    const getDomainName = (domainId) => {
        const domain = domains.find(
            (item) => Number(item.id) === Number(domainId)
        );

        return domain?.name || `Domain ID ${domainId}`;
    };

    const getModuleName = (moduleId) => {
        const module = sourceModules.find(
            (item) => Number(item.id) === Number(moduleId)
        );

        return module?.name || `Module ID ${moduleId}`;
    };

    const filteredSubChecks = subChecks.filter((item) => {
        const search = searchTerm.toLowerCase();

        const matchesSearch =
            String(item.name || item.code || "").toLowerCase().includes(search) ||
            String(item.question || "").toLowerCase().includes(search) ||
            String(item.description || "").toLowerCase().includes(search) ||
            getChecklistName(item.checklist).toLowerCase().includes(search);

        const checklist = checklists.find(
            (entry) => Number(entry.id) === Number(item.checklist)
        );

        const matchesDomain =
            domainFilter === "all" ||
            Number(checklist?.domain) === Number(domainFilter);

        const matchesChecklist =
            checklistFilter === "all" ||
            Number(item.checklist) === Number(checklistFilter);

        const matchesModule =
            moduleFilter === "all" ||
            Number(item.source_module) === Number(moduleFilter);


        return (
            matchesSearch &&
            matchesDomain &&
            matchesChecklist &&
            matchesModule
        );
    });

    const openAddModal = () => {
        setForm(initialForm);
        setModalError("");
        setShowModal(true);
    };

    const closeModal = () => {
        if (submitting) return;

        setShowModal(false);
        setForm(initialForm);
        setModalError("");
    };

    const handleChange = (event) => {
        const { name, value } = event.target;

        setForm((previous) => {
            if (name === "evaluation_mode") {
                return {
                    ...previous,
                    evaluation_mode: value,
                    source_module: value === "MANUAL" ? null : "",
                };
            }

            return {
                ...previous,
                [name]: value,
            };
        });

        setModalError("");
    };

    const handleSubmit = async (event) => {
        event.preventDefault();

        if (!form.checklist) {
            setModalError("Please select a domain and checklist.");
            return;
        }

        if (
            form.evaluation_mode === "AUTOMATED" &&
            !form.source_module
        ) {
            setModalError("Please select a source module for automated evaluation.");
            return;
        }

        if (!form.name.trim()) {
            setModalError("Sub-check name is required.");
            return;
        }

        setSubmitting(true);
        setModalError("");

        const payload = {
            checklist: Number(form.checklist),
            source_module:
                form.evaluation_mode === "MANUAL"
                    ? null
                    : Number(form.source_module),
            name: form.name.trim(),
            evaluation_mode: form.evaluation_mode,
        };

        try {
            const response = await fetchWithAuth(
                SUB_CHECKS_API,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify(payload),
                }
            );
            console.log(payload);

            if (!response.ok) {
                throw new Error(await getErrorMessage(response));
            }

            const result = await response.json();

            setShowModal(false);
            setForm(initialForm);

            setNotification({
                type: "success",
                message:
                    result?.message || "Sub-check added successfully.",
            });

            await loadData(true);
        } catch (error) {
            setModalError(
                error?.message || "Unable to add sub-check."
            );
        } finally {
            setSubmitting(false);
        }
    };


    // Summary counts are based on all sub-checks, not the currently filtered rows.
    const activeCount = subChecks.filter((item) => Boolean(item.is_active)).length;
    const inactiveCount = subChecks.length - activeCount;

    return (
        <div className="min-h-screen bg-[#f5f8fc] px-4 py-6 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-7xl">

                {/* Header */}
                <div className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <div className="mb-2 flex items-center gap-2 text-sm text-slate-500">
                            <FiList size={16} />
                            <span>Administration</span>
                            <span>/</span>
                            <span className="font-medium text-slate-700">
                                Add / Manage Sub-checks
                            </span>
                        </div>

                        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                            Add / Manage Sub-checks
                        </h1>

                        <p className="mt-1 max-w-2xl text-sm text-slate-500">
                            Create sub-checks and map each one to a checklist and, when automated, a source module.
                        </p>
                    </div>

                    <div className="flex items-center gap-3">
                        <button
                            type="button"
                            onClick={() => loadData(true)}
                            disabled={loading || refreshing}
                            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 disabled:opacity-60"
                        >
                            {refreshing ? (
                                <FiLoader className="animate-spin" />
                            ) : (
                                <FiRefreshCw />
                            )}
                            Refresh
                        </button>

                        <button
                            type="button"
                            onClick={openAddModal}
                            className="inline-flex items-center gap-2 rounded-xl bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-800"
                        >
                            <FiPlus size={17} />
                            Add Sub-check
                        </button>
                    </div>
                </div>

                {/* Notification */}
                {notification && (
                    <div
                        className={`mb-5 flex items-center gap-3 rounded-xl border px-4 py-3 text-sm ${notification.type === "success"
                                ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                                : "border-red-200 bg-red-50 text-red-800"
                            }`}
                    >
                        <FiCheckCircle size={18} />
                        {notification.message}
                    </div>
                )}

                {/* Summary Cards */}
                <div className="mb-5">
                    <div className="inline-flex items-center gap-4 rounded-xl border border-slate-200 bg-white px-5 py-3 shadow-sm">
                        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                            <ListChecks size={20} />
                        </div>

                        <div>
                            <p className="text-xs font-medium text-slate-500">
                                Total Sub-checks
                            </p>
                            <p className="mt-0.5 text-2xl font-bold leading-none text-slate-900">
                                {subChecks.length}
                            </p>
                        </div>
                    </div>
                </div>

                {/* Main Table */}
                <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

                    <div className="border-b border-slate-100 p-5">
                        <div className="mb-4">
                            <h2 className="text-lg font-bold text-slate-900">
                                Sub-check Registry
                            </h2>
                            <p className="mt-1 text-sm text-slate-500">
                                View and search all checklist assessment questions.
                            </p>
                        </div>

                        {/* Search and Filters */}
                        <div className="grid grid-cols-1 gap-3 lg:grid-cols-5">
                            <div className="relative lg:col-span-1">
                                <FiSearch
                                    size={17}
                                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                                />
                                <input
                                    value={searchTerm}
                                    onChange={(event) =>
                                        setSearchTerm(event.target.value)
                                    }
                                    placeholder="Search sub-checks..."
                                    className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-3 text-sm outline-none focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-100"
                                />
                            </div>

                            <select
                                value={domainFilter}
                                onChange={(event) => {
                                    setDomainFilter(event.target.value);
                                    setChecklistFilter("all");
                                }}
                                className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-700 outline-none focus:border-blue-500"
                            >
                                <option value="all">All Domains</option>
                                {domains.map((domain) => (
                                    <option key={domain.id} value={domain.id}>
                                        {domain.name}
                                    </option>
                                ))}
                            </select>

                            <select
                                value={checklistFilter}
                                onChange={(event) =>
                                    setChecklistFilter(event.target.value)
                                }
                                className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-700 outline-none focus:border-blue-500"
                            >
                                <option value="all">All Checklists</option>
                                {checklists.map((item) => (
                                    <option key={item.id} value={item.id}>
                                        {item.rule_id}
                                    </option>
                                ))}
                            </select>

                            <select
                                value={moduleFilter}
                                onChange={(event) =>
                                    setModuleFilter(event.target.value)
                                }
                                className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-700 outline-none focus:border-blue-500"
                            >
                                <option value="all">All Source Modules</option>
                                {sourceModules.map((item) => (
                                    <option key={item.id} value={item.id}>
                                        {item.name}
                                    </option>
                                ))}
                            </select>

                        </div>
                    </div>

                    {pageError && (
                        <div className="m-5 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                            <FiAlertCircle size={18} className="mt-0.5" />
                            <div>
                                <p className="font-semibold">
                                    Unable to load sub-checks
                                </p>
                                <p className="mt-1">{pageError}</p>
                            </div>
                        </div>
                    )}

                    {loading ? (
                        <div className="flex min-h-[250px] flex-col items-center justify-center gap-3">
                            <FiLoader
                                size={27}
                                className="animate-spin text-blue-700"
                            />
                            <p className="text-sm text-slate-500">
                                Loading sub-checks...
                            </p>
                        </div>
                    ) : !pageError && filteredSubChecks.length === 0 ? (
                        <div className="flex min-h-[250px] flex-col items-center justify-center px-6 text-center">
                            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-blue-700">
                                <FiList size={25} />
                            </div>

                            <h3 className="font-bold text-slate-800">
                                No sub-checks found
                            </h3>

                            <p className="mt-1 max-w-sm text-sm text-slate-500">
                                Add a sub-check or adjust your search and filters.
                            </p>

                            <button
                                type="button"
                                onClick={openAddModal}
                                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-800"
                            >
                                <FiPlus />
                                Add Sub-check
                            </button>
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full min-w-[1000px] text-left">
                                <thead className="bg-slate-50">
                                    <tr>
                                        <th className="px-5 py-4 text-xs font-bold uppercase tracking-wider text-slate-500">
                                            Sub-check Question
                                        </th>
                                        <th className="px-5 py-4 text-xs font-bold uppercase tracking-wider text-slate-500">
                                            Domain
                                        </th>
                                        <th className="px-5 py-4 text-xs font-bold uppercase tracking-wider text-slate-500">
                                            Checklist QUESTIONARRIE
                                        </th>
                                        <th className="px-5 py-4 text-xs font-bold uppercase tracking-wider text-slate-500">
                                            Source Module
                                        </th>
                                        <th className="px-5 py-4 text-xs font-bold uppercase tracking-wider text-slate-500">
                                            Evaluation
                                        </th>
                                    </tr>
                                </thead>

                                <tbody className="divide-y divide-slate-100">
                                    {filteredSubChecks.map((item) => (
                                        <tr
                                            key={item.id}
                                            className="transition hover:bg-slate-50/70"
                                        >
                                            <td className="max-w-md px-5 py-5">
                                                {item.code && (
                                                    <div className="mb-2">
                                                        <span className="rounded-md border border-slate-200 bg-slate-50 px-2 py-1 font-mono text-xs font-semibold text-blue-700">
                                                            {item.code}
                                                        </span>
                                                    </div>
                                                )}

                                                <p className="font-semibold leading-5 text-slate-800">
                                                    {item.name || item.question}
                                                </p>

                                                {item.description && (
                                                    <p className="mt-1 line-clamp-2 text-xs leading-5 text-slate-500">
                                                        {item.description}
                                                    </p>
                                                )}
                                            </td>

                                            <td className="px-5 py-5 text-sm text-slate-600">
                                                {getDomainName(
                                                    checklists.find(
                                                        (entry) => Number(entry.id) === Number(item.checklist)
                                                    )?.domain
                                                )}
                                            </td>

                                            <td className="max-w-xs px-5 py-5">
                                                {/* <p className="text-sm font-semibold text-slate-700">
                                                    {getChecklistName(item.checklist).split(" — ")[0]}
                                                </p> */}
                                                <p className="mt-1 line-clamp-2 text-xs text-slate-500">
                                                    {checklists.find(
                                                        (c) => Number(c.id) === Number(item.checklist)
                                                    )?.description || ""}
                                                </p>
                                            </td>

                                            <td className="px-5 py-5 text-sm text-slate-600">
                                                {item.source_module ? getModuleName(item.source_module) : "Not applicable"}
                                            </td>

                                            <td className="px-5 py-5">
                                                <span className="rounded-full bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700">
                                                    {item.evaluation_mode}
                                                </span>
                                            </td>

                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}

                    {!loading && !pageError && filteredSubChecks.length > 0 && (
                        <div className="border-t border-slate-100 bg-slate-50/70 px-5 py-3">
                            <p className="text-xs text-slate-500">
                                Showing {filteredSubChecks.length} of {subChecks.length} sub-checks
                            </p>
                        </div>
                    )}
                </div>
            </div>

            {/* Add Sub-check Modal */}
            {showModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/40 p-4 backdrop-blur-[2px]">
                    <div className="my-auto w-full max-w-2xl overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">

                        <div className="flex items-start justify-between border-b border-slate-100 px-6 py-5">
                            <div>
                                <h2 className="text-lg font-bold text-slate-900">
                                    Add New Sub-check
                                </h2>
                                <p className="mt-1 text-sm text-slate-500">
                                    Choose a checklist and configure its assessment question.
                                </p>
                            </div>

                            <button
                                type="button"
                                onClick={closeModal}
                                disabled={submitting}
                                className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                            >
                                <FiX size={19} />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit}>
                            <div className="max-h-[70vh] space-y-5 overflow-y-auto px-6 py-6">

                                {modalError && (
                                    <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                                        <FiAlertCircle className="mt-0.5 shrink-0" />
                                        {modalError}
                                    </div>
                                )}

                                {/* Mapping Section */}
                                <div className="rounded-xl border border-blue-100 bg-blue-50/60 p-4">
                                    <h3 className="mb-4 text-sm font-bold text-slate-800">
                                        Checklist Mapping
                                    </h3>

                                    <div className="space-y-4">
                                        <div>
                                            <label className="mb-2 block text-sm font-semibold text-slate-700">
                                                Select Domain *
                                            </label>

                                            <div className="relative">
                                                <select
                                                    name="domain"
                                                    value={form.domain}
                                                    onChange={handleChange}
                                                    required
                                                    className="w-full appearance-none rounded-xl border border-slate-200 bg-white px-4 py-3 pr-10 text-sm text-slate-700 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                                                >
                                                    <option value="">Choose a domain</option>
                                                    {domains.map((domain) => (
                                                        <option key={domain.id} value={domain.id}>
                                                            {domain.name}
                                                        </option>
                                                    ))}
                                                </select>
                                                <FiChevronDown
                                                    className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
                                                    size={17}
                                                />
                                            </div>
                                        </div>

                                        <div>
                                            <label className="mb-2 block text-sm font-semibold text-slate-700">
                                                Select Checklist *
                                            </label>

                                            <div className="relative">
                                                <select
                                                    name="checklist"
                                                    value={form.checklist}
                                                    onChange={handleChange}
                                                    required
                                                    className="w-full appearance-none rounded-xl border border-slate-200 bg-white px-4 py-3 pr-10 text-sm text-slate-700 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                                                >
                                                    <option value="">
                                                        Choose a checklist question to map
                                                    </option>

                                                    {checklists
                                                        .filter(
                                                            (item) =>
                                                                form.domain &&
                                                                Number(item.domain) === Number(form.domain)
                                                        )
                                                        .map((item) => (
                                                            <option
                                                                key={item.id}
                                                                value={item.id}
                                                            >
                                                                {item.rule_id} — {item.description}
                                                            </option>
                                                        ))}
                                                </select>

                                                <FiChevronDown
                                                    className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
                                                    size={17}
                                                />
                                            </div>

                                            <p className="mt-1.5 text-xs text-slate-500">
                                                This sub-check will be associated with the selected checklist questionarrie.
                                            </p>
                                        </div>

                                        {form.evaluation_mode === "AUTOMATED" && (
                                            <div>
                                                <label className="mb-2 block text-sm font-semibold text-slate-700">
                                                    Source Module *
                                                </label>

                                                <div className="relative">
                                                    <select
                                                        name="source_module"
                                                        value={form.source_module}
                                                        onChange={handleChange}
                                                        required
                                                        className="w-full appearance-none rounded-xl border border-slate-200 bg-white px-4 py-3 pr-10 text-sm text-slate-700 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                                                    >
                                                        <option value="">
                                                            Choose a source module
                                                        </option>

                                                        {sourceModules.map((module) => (
                                                            <option
                                                                key={module.id}
                                                                value={module.id}
                                                            >
                                                                {module.name} ({module.code})
                                                            </option>
                                                        ))}
                                                    </select>

                                                    <FiChevronDown
                                                        className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
                                                        size={17}
                                                    />
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                </div>

                                {/* Sub-check Details */}
                                <div>
                                    <h3 className="mb-4 text-sm font-bold text-slate-800">
                                        Sub-check Details
                                    </h3>

                                    <div className="grid gap-4 sm:grid-cols-2">
                                        <div>
                                            <label className="mb-2 block text-sm font-semibold text-slate-700">
                                                Sub-check Question *
                                            </label>
                                            <input
                                                name="name"
                                                value={form.name}
                                                onChange={handleChange}
                                                required
                                                placeholder="e.g. Verify HTTPS enforcement"
                                                className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                                            />
                                        </div>

                                        <div>
                                            <label className="mb-2 block text-sm font-semibold text-slate-700">
                                                Evaluation Mode *
                                            </label>
                                            <select
                                                name="evaluation_mode"
                                                value={form.evaluation_mode}
                                                onChange={handleChange}
                                                required
                                                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                                            >
                                                <option value="AUTOMATED">Automated</option>
                                                <option value="MANUAL">Manual</option>
                                            </select>
                                        </div>
                                    </div>
                                </div>


                            </div>

                            <div className="flex justify-end gap-3 border-t border-slate-100 bg-slate-50/70 px-6 py-4">
                                <button
                                    type="button"
                                    onClick={closeModal}
                                    disabled={submitting}
                                    className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-50"
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    disabled={submitting}
                                    className="inline-flex items-center gap-2 rounded-xl bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-60"
                                >
                                    {submitting && (
                                        <FiLoader className="animate-spin" />
                                    )}
                                    {submitting
                                        ? "Adding..."
                                        : "Add Sub-check"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
