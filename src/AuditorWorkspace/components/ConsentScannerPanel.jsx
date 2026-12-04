
import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
    AlertCircle,
    CheckCircle2,
    Clock3,
    FileSearch,
    LoaderCircle,
    Play,
    RefreshCw,
    X,
} from "lucide-react";

const STORAGE_PREFIX = "dpacompass:consent-scan:";

const CONSENT_RESULT_ROUTE = (publicAuditId) =>
    `/user/self-check/scans/${encodeURIComponent(publicAuditId)}/consent-results`;

const EMPTY_STATE = {
    status: "idle",
    startedAt: null,
    completedAt: null,
    response: null,
    error: "",
};

const normalizeStatus = (value) => {
    const status = String(value || "")
        .trim()
        .toLowerCase()
        .replaceAll("-", "_");

    if (["completed", "complete", "success", "successful", "done"].includes(status)) {
        return "completed";
    }

    if (["failed", "failure", "error"].includes(status)) {
        return "failed";
    }

    if (["pending", "queued", "accepted", "submitted"].includes(status)) {
        return "pending";
    }

    if (
        [
            "running",
            "in_progress",
            "processing",
            "started",
            "scanning",
        ].includes(status)
    ) {
        return "running";
    }

    return status || "running";
};

const getStatusFromResponse = (response) => {
    return (
        response?.status ||
        response?.scan_status ||
        response?.audit_status ||
        response?.audit?.scan_status ||
        response?.data?.status ||
        response?.data?.scan_status ||
        response?.data?.audit_status ||
        response?.data?.audit?.scan_status ||
        response?.result?.status ||
        ""
    );
};

const statusLabel = (status) => {
    if (status === "pending") return "Queued";
    if (status === "running") return "Scanning";
    if (status === "completed") return "Completed";
    if (status === "failed") return "Failed";

    return "Not started";
};

const readSavedState = (publicAuditId) => {
    if (!publicAuditId || typeof window === "undefined") return null;

    try {
        const saved = window.localStorage.getItem(
            `${STORAGE_PREFIX}${publicAuditId}`
        );

        return saved ? JSON.parse(saved) : null;
    } catch {
        return null;
    }
};

const getLiveDetail = (record) => {
    if (!record || typeof record !== "object") return "";

    const detail =
        record.current_step_title ||
        record.current_step ||
        record.step_title ||
        record.progress_message ||
        record.message ||
        record.stage ||
        record.task_name ||
        "";

    if (typeof detail === "string") return detail;

    if (detail && typeof detail === "object") {
        return detail.title || detail.name || detail.message || "";
    }

    return "";
};

const getDpacompassUsername = () => {
    try {
        const user = JSON.parse(
            window.localStorage.getItem("user") || "{}"
        );

        return user.username || user.dpacompass_username || "";
    } catch {
        return "";
    }
};


const isDuplicateAuditError = (error) => {
    const message = String(error?.message || error || "").toLowerCase();

    return (
        message.includes("already exists") &&
        message.includes("public_audit_id")
    );
};
export default function ConsentScannerPanel({
    publicAuditId,
    applicationUrl = "",
    startScan,
    getScanStatus,
    username = "",
    password = "",
    authenticationRequired = false,
    onClose,
}) {
    const navigate = useNavigate();
    const timerRef = useRef(null);
    const pollingRef = useRef(false);
    const stateRef = useRef(null);

    const [mode, setMode] = useState("selected");
    const [scanState, setScanState] = useState(
        () => readSavedState(publicAuditId) || { ...EMPTY_STATE }
    );

    stateRef.current = scanState;

    const persistState = useCallback(
        (nextState) => {
            stateRef.current = nextState;
            setScanState(nextState);

            try {
                window.localStorage.setItem(
                    `${STORAGE_PREFIX}${publicAuditId}`,
                    JSON.stringify(nextState)
                );
            } catch (error) {
                console.warn(
                    "Unable to persist Consent Scanner state:",
                    error
                );
            }
        },
        [publicAuditId]
    );

    useEffect(() => {
        setScanState(
            readSavedState(publicAuditId) || { ...EMPTY_STATE }
        );
    }, [publicAuditId]);

    useEffect(() => {
        if (!["pending", "running"].includes(scanState.status)) {
            return undefined;
        }

        if (typeof getScanStatus !== "function") {
            return undefined;
        }

        let cancelled = false;

        const poll = async () => {
            if (cancelled || pollingRef.current) return;

            pollingRef.current = true;

            try {
                const response = await getScanStatus(publicAuditId);

                if (cancelled) return;

                const rawStatus = getStatusFromResponse(response);
                const nextStatus = normalizeStatus(rawStatus);
                const current = stateRef.current || scanState;

                persistState({
                    ...current,
                    status: nextStatus,
                    response,
                    error: "",
                    lastCheckedAt: new Date().toISOString(),
                    completedAt:
                        nextStatus === "completed"
                            ? current.completedAt || new Date().toISOString()
                            : current.completedAt,
                });
            } catch (error) {
                if (!cancelled) {
                    const current = stateRef.current || scanState;

                    persistState({
                        ...current,
                        error:
                            error?.message ||
                            "Could not refresh scan status. Retrying...",
                        lastCheckedAt: new Date().toISOString(),
                    });
                }
            } finally {
                pollingRef.current = false;

                if (!cancelled) {
                    timerRef.current = window.setTimeout(poll, 2500);
                }
            }
        };

        poll();

        return () => {
            cancelled = true;

            if (timerRef.current) {
                window.clearTimeout(timerRef.current);
                timerRef.current = null;
            }

            pollingRef.current = false;
        };
    }, [
        publicAuditId,
        scanState.status,
        getScanStatus,
        persistState,
    ]);

    const handleStartScan = async () => {
        if (!publicAuditId || !applicationUrl.trim() || !startScan) {
            return;
        }

        if (["pending", "running"].includes(scanState.status)) {
            return;
        }

        const dpacompassUsername = getDpacompassUsername();

        if (!dpacompassUsername) {
            persistState({
                ...scanState,
                error:
                    "DPACOMPASS username was not found in the logged-in user profile.",
            });

            return;
        }

        const initialState = {
            status: "pending",
            startedAt: new Date().toISOString(),
            completedAt: null,
            response: null,
            error: "",
            configuration: {
                mode,
            },
        };

        persistState(initialState);

        try {
            const response = await startScan({
                url: applicationUrl.trim(),
                public_audit_id: publicAuditId,
                dpacompass_username: dpacompassUsername,
                mode,
                username,
                password,
                authentication_required: authenticationRequired,
            });

            if (
                response?.status === "error" ||
                response?.success === false
            ) {
                throw new Error(
                    response?.message ||
                    response?.detail ||
                    "Unable to start Consent Scanner."
                );
            }

            const responseStatus = normalizeStatus(
                getStatusFromResponse(response) || "running"
            );

            persistState({
                ...initialState,
                status: responseStatus,
                response,
                completedAt:
                    responseStatus === "completed"
                        ? new Date().toISOString()
                        : null,
            });
        } catch (error) {
            const duplicateAudit = isDuplicateAuditError(error);

            persistState({
                ...initialState,
                status: "failed",
                duplicateAudit,
                error:
                    error?.message ||
                    "Failed to start Consent Scanner.",
            });
        }
    };

    const handleViewResults = () => {
        const canViewResults =
            scanState.status === "completed" ||
            scanState.duplicateAudit;

        if (!canViewResults || !publicAuditId) {
            return;
        }

        const navigationState = {
            public_audit_id: publicAuditId,
            publicAuditId,
            url: applicationUrl,
            scanners: [
                {
                    tool: "consent_management",
                    status: "completed",
                },
            ],
            showConsent: true,
            showDataBreach: false,
        };

        navigate(
            `/user/self-check/results/${encodeURIComponent(publicAuditId)}`,
            {
                state: navigationState,
            }
        );
    };

    const isActive = ["pending", "running"].includes(scanState.status);
    const hasRun = scanState.status !== "idle";
    const liveDetail = getLiveDetail(scanState.response);

    return (
        <section className="mt-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-start justify-between gap-3">
                <div className="flex min-w-0 items-start gap-3">
                    <div
                        className={`rounded-lg p-2.5 ${scanState.status === "completed" || scanState.duplicateAudit
                            ? "bg-emerald-50 text-emerald-700"
                            : scanState.status === "failed"
                                ? "bg-red-50 text-red-700"
                                : "bg-blue-50 text-blue-700"
                            }`}
                    >
                        {scanState.status === "completed" ||
                            scanState.duplicateAudit ? (
                            <CheckCircle2 size={20} />
                        ) : scanState.status === "failed" ? (
                            <AlertCircle size={20} />
                        ) : (
                            <Clock3 size={20} />
                        )}
                    </div>

                    <div className="min-w-0">
                        <h5 className="text-sm font-semibold text-slate-900">
                            Consent Management Scanner
                        </h5>

                        <p className="mt-1 text-xs leading-5 text-slate-500">
                            Discover consent withdrawal and privacy grievance
                            mechanisms.
                        </p>
                    </div>
                </div>

                {onClose && (
                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Close consent scanner panel"
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                    >
                        <X size={18} />
                    </button>
                )}
            </div>

            <div className="mt-4 rounded-lg bg-slate-50 px-3 py-3 text-xs text-slate-600">
                <p className="font-semibold uppercase tracking-wide text-slate-500">
                    Application URL
                </p>

                <p className="mt-1 break-all text-sm text-slate-800">
                    {applicationUrl || "Application URL unavailable"}
                </p>

                <p className="mt-3 font-semibold uppercase tracking-wide text-slate-500">
                    Public Audit ID
                </p>

                <p className="mt-1 break-all text-sm text-slate-800">
                    {publicAuditId || "Public Audit ID unavailable"}
                </p>
            </div>

            <div className="mt-4 rounded-lg border border-slate-200 p-4">
                <div className="mb-3">
                    <h6 className="text-sm font-semibold text-slate-800">
                        Scan configuration
                    </h6>

                    <p className="mt-1 text-xs text-slate-500">
                        Choose the crawl scope before starting the scan.
                    </p>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                    <label
                        className={`flex cursor-pointer items-start gap-3 rounded-lg border p-3 ${mode === "selected"
                            ? "border-blue-300 bg-blue-50/60"
                            : "border-slate-200 bg-white"
                            }`}
                    >
                        <input
                            type="radio"
                            name={`consent-crawl-mode-${publicAuditId}`}
                            value="selected"
                            checked={mode === "selected"}
                            onChange={() => setMode("selected")}
                            disabled={isActive}
                            className="mt-0.5 accent-blue-700"
                        />

                        <span>
                            <span className="block text-sm font-semibold text-slate-800">
                                Single page
                            </span>

                            <span className="mt-1 block text-xs leading-5 text-slate-500">
                                Scan only the application URL provided.
                            </span>
                        </span>
                    </label>

                    <label
                        className={`flex cursor-pointer items-start gap-3 rounded-lg border p-3 ${mode === "full"
                            ? "border-blue-300 bg-blue-50/60"
                            : "border-slate-200 bg-white"
                            }`}
                    >
                        <input
                            type="radio"
                            name={`consent-crawl-mode-${publicAuditId}`}
                            value="full"
                            checked={mode === "full"}
                            onChange={() => setMode("full")}
                            disabled={isActive}
                            className="mt-0.5 accent-blue-700"
                        />

                        <span>
                            <span className="block text-sm font-semibold text-slate-800">
                                Whole website
                            </span>

                            <span className="mt-1 block text-xs leading-5 text-slate-500">
                                Crawl linked pages across the website.
                            </span>
                        </span>
                    </label>
                </div>
            </div>

            {hasRun && (
                <div className="mt-4 rounded-lg border border-slate-200 bg-white p-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                            Scan status
                        </span>

                        <span
                            className={`inline-flex items-center gap-2 rounded-full px-2.5 py-1 text-xs font-semibold ${scanState.status === "completed" || scanState.duplicateAudit
                                ? "bg-emerald-50 text-emerald-700"
                                : scanState.status === "failed"
                                    ? "bg-red-50 text-red-700"
                                    : "bg-blue-50 text-blue-700"
                                }`}
                        >
                            {isActive && (
                                <LoaderCircle
                                    size={13}
                                    className="animate-spin"
                                />
                            )}

                            {statusLabel(scanState.status)}
                        </span>
                    </div>

                    {isActive && (
                        <p className="mt-2 text-sm text-slate-700">
                            {liveDetail ||
                                (scanState.status === "pending"
                                    ? "Scan is queued and waiting for a worker..."
                                    : "Consent Scanner is processing the website...")}
                        </p>
                    )}

                    {scanState.status === "completed" ||scanState.duplicateAudit && (
                        <p className="mt-2 text-sm text-emerald-700">
                            Consent scan completed. You can now view the results.
                        </p>
                    )}

                    {scanState.error && (
                        <p className="mt-2 text-xs text-amber-700">
                            {scanState.error}
                        </p>
                    )}

                    {scanState.startedAt && (
                        <p className="mt-2 text-xs text-slate-400">
                            Started:{" "}
                            {new Date(scanState.startedAt).toLocaleString()}
                        </p>
                    )}
                </div>
            )}

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                <div className="text-xs text-slate-500">
                    {scanState.configuration?.mode === "full"
                        ? "Whole website scan"
                        : scanState.configuration?.mode === "selected"
                            ? "Single page scan"
                            : "Ready to scan"}
                </div>

                <div className="flex flex-wrap justify-end gap-2">
                    {scanState.status === "completed" ||
                        scanState.duplicateAudit ? (
                        <button
                            type="button"
                            onClick={handleViewResults}
                            className="inline-flex items-center gap-2 rounded-lg bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-800"
                        >
                            <FileSearch size={16} />
                            View Result
                        </button>
                    ) : scanState.status === "failed" ? (
                        <button
                            type="button"
                            onClick={handleStartScan}
                            className="inline-flex items-center gap-2 rounded-lg bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-800"
                        >
                            <RefreshCw size={15} />
                            Retry Scan
                        </button>
                    ) : (
                        <button
                            type="button"
                            onClick={handleStartScan}
                            disabled={
                                isActive ||
                                !publicAuditId ||
                                !applicationUrl.trim() ||
                                typeof startScan !== "function"
                            }
                            className="inline-flex items-center gap-2 rounded-lg bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-800 disabled:cursor-not-allowed disabled:bg-slate-300"
                        >
                            {isActive ? (
                                <LoaderCircle
                                    size={15}
                                    className="animate-spin"
                                />
                            ) : (
                                <Play size={15} />
                            )}

                            {isActive
                                ? "Scan in Progress"
                                : "Start Consent Scan"}
                        </button>
                    )
                    }
                </div>
            </div>

            { (scanState.status === "completed" ||scanState.duplicateAudit) && (
                <div className="mt-4 flex flex-col gap-2 rounded-lg border border-amber-200 bg-amber-50 p-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <p className="text-sm font-semibold text-amber-900">
                            Automatically map to checklist
                        </p>

                        <p className="mt-1 text-xs text-amber-800">
                            Backend integration is in development.
                        </p>
                    </div>

                    <button
                        type="button"
                        disabled
                        className="cursor-not-allowed rounded-lg border border-amber-300 bg-white px-3 py-2 text-xs font-semibold text-amber-800 opacity-70"
                    >
                        In Development
                    </button>
                </div>
            )}
        </section>
    );
}
