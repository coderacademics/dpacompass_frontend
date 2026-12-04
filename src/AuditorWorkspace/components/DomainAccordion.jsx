import { useMemo, useState } from "react";
import {
    ChevronDown,
    ChevronUp,
    ClipboardList,
} from "lucide-react";

import ChecklistResponseCard from "./ChecklistResponseCard";
import DomainToolsSection from "./DomainToolsSection";
import { DOMAIN_TOOL_CONFIG } from "../config/domainToolConfig";

export default function DomainAccordion({
    domain,
    responses,
    savedResponses,
    onChange,
    onSave,
    onClear,
    isDirty,
    savingId,
    audit,
    auditId,
    publicAuditId: publicAuditIdProp,
    applicationUrl = "",
    startDataBreachScan,
    getDataBreachScanStatus,
    startConsentScan,
    getConsentScanStatus,
    defaultOpen = false,
    onScanCompleted,
}) {
    const [open, setOpen] = useState(defaultOpen);

    const resolvedPublicAuditId =
        publicAuditIdProp || audit?.public_audit_id || auditId;

    const checklists = domain.checklists || [];

    const responseKeys = useMemo(
        () =>
            checklists.flatMap((item) => {
                const subChecks = Array.isArray(item.sub_checks)
                    ? item.sub_checks
                    : [];

                return subChecks.length
                    ? subChecks.map(
                        (subCheck) =>
                            `${item.checklist_id}__subcheck__${subCheck.subcheck_id ?? subCheck.id}`
                    )
                    : [String(item.checklist_id)];
            }),
        [checklists]
    );

    const total = responseKeys.length;
    const completed = responseKeys.filter(
        (key) => Boolean(savedResponses?.[key]?.status)
    ).length;
    const percentage = total
        ? Math.round((completed / total) * 100)
        : 0;

    const domainId = String(domain.domain_id);
    const domainTools = DOMAIN_TOOL_CONFIG[domainId] || [];

    const checklistCodes = checklists
        .map((item) => String(item.code || "").trim())
        .filter(Boolean);

    const firstCode = checklistCodes[0] || "";
    const lastCode = checklistCodes[checklistCodes.length - 1] || "";
    const codePrefix = firstCode.match(/^[A-Za-z]+/)?.[0] || "";
    const headingRange =
        firstCode && lastCode ? `${firstCode}–${lastCode}` : "";

    return (
        <section className="w-full overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_2px_12px_rgba(15,23,42,0.04)]">
            <button
                type="button"
                onClick={() => setOpen((prev) => !prev)}
                aria-expanded={open}
                className="w-full p-5 text-left transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-blue-600 focus-visible:outline-offset-[-2px] md:p-6"
            >
                <div className="flex items-start gap-3">
                    <div className="shrink-0 rounded-xl bg-blue-50 p-3 text-blue-800 ring-1 ring-blue-100">
                        <ClipboardList size={21} />
                    </div>

                    <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-3">
                            <div className="flex min-w-0 flex-wrap items-center gap-2">
                                {codePrefix && (
                                    <span className="shrink-0 text-base font-bold text-blue-700 md:text-lg">
                                        {codePrefix}.
                                    </span>
                                )}
                                <h3 className="text-base font-semibold tracking-tight text-slate-900 md:text-lg">
                                    {domain.domain_name}
                                </h3>
                                {headingRange && (
                                    <span className="shrink-0 rounded-md border border-blue-100 bg-blue-50 px-2 py-1 text-[11px] font-semibold text-blue-700">
                                        {headingRange}
                                    </span>
                                )}
                            </div>

                            {open ? (
                                <ChevronUp size={19} className="shrink-0 text-slate-500" />
                            ) : (
                                <ChevronDown size={19} className="shrink-0 text-slate-500" />
                            )}
                        </div>

                        <p className="mt-1 text-sm text-slate-500">
                            {completed} of {total} saved responses
                        </p>

                        <div className="mt-4 max-w-md">
                            <div className="mb-2 flex items-center justify-between text-xs">
                                <span className="text-slate-500">Domain progress</span>
                                <span className="font-medium text-blue-700">
                                    {percentage}%
                                </span>
                            </div>
                            <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">
                                <div
                                    className="h-full rounded-full bg-blue-700 transition-all duration-300"
                                    style={{ width: `${percentage}%` }}
                                />
                            </div>
                        </div>
                    </div>
                </div>
            </button>

            {open && (
                <div className="space-y-5 border-t border-slate-200 bg-slate-50/50 p-3 md:p-5">
                    <DomainToolsSection
                        tools={domainTools}
                        auditId={resolvedPublicAuditId}
                        publicAuditId={resolvedPublicAuditId}
                        audit={audit}
                        applicationUrl={applicationUrl}
                        startDataBreachScan={startDataBreachScan}
                        getDataBreachScanStatus={getDataBreachScanStatus}
                        startConsentScan={startConsentScan}
                        getConsentScanStatus={getConsentScanStatus}
                        onScanCompleted={onScanCompleted}
                    />

                    <div className="space-y-4">
                        {checklists.map((item) => {
                            const subChecks = Array.isArray(item.sub_checks)
                                ? item.sub_checks
                                : [];

                            return (
                                <ChecklistResponseCard
                                    key={item.checklist_id}
                                    item={item}
                                    subChecks={subChecks}
                                    getResponse={(responseKey) =>
                                        responses?.[responseKey] || {
                                            status: "",
                                            comments: "",
                                            existingEvidence: [],
                                            newEvidence: [],
                                        }
                                    }
                                    isResponseDirty={isDirty}
                                    onResponseChange={onChange}
                                    onResponseSave={onSave}
                                    onResponseClear={onClear}
                                    savingId={savingId}
                                />
                            );
                        })}
                    </div>
                </div>
            )}
        </section>
    );
}
