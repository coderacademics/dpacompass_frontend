import { useState } from "react";
import {
    ChevronDown,
    ChevronUp,
    Save,
    RotateCcw,
    CheckCircle2,
    Clock,
} from "lucide-react";

import EvidenceUploader from "./EvidenceUploader";
import { AUDIT_STATUSES } from "../utils/auditorChecklistUtils";

const getSubCheckId = (subCheck) => subCheck?.subcheck_id ?? subCheck?.id;

const SubCheckResponseCard = ({
    checklistItem,
    subCheck,
    response,
    onChange,
    onSave,
    onClear,
    saving,
    isDirty,
}) => {
    const [open, setOpen] = useState(false);
    const subCheckId = getSubCheckId(subCheck);

    const updateField = (field, value) => {
        onChange(
            `${checklistItem.checklist_id}__subcheck__${subCheckId}`,
            field,
            value
        );
    };

    return (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
            <button
                type="button"
                onClick={() => setOpen((prev) => !prev)}
                aria-expanded={open}
                className={`flex w-full items-start justify-between gap-3 p-4 text-left transition-colors ${
                    open ? "bg-blue-50/40" : "hover:bg-slate-50"
                }`}
            >
                <div className="min-w-0 flex-1">
                    <div className="flex items-start gap-2">
                        <span className="shrink-0 text-sm font-semibold text-blue-700">
                            Sub-check {subCheckId}
                        </span>
                        <p className="text-sm font-medium leading-6 text-slate-800">
                            {subCheck.name || subCheck.description || "Sub-check"}
                        </p>
                    </div>

                    <div className="mt-2 flex flex-wrap items-center gap-3">
                        {response.status && !isDirty && (
                            <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700">
                                <CheckCircle2 size={13} />
                                Saved
                            </span>
                        )}
                        {isDirty && (
                            <span className="inline-flex items-center gap-1 text-xs font-medium text-amber-700">
                                <Clock size={13} />
                                Unsaved changes
                            </span>
                        )}
                        {subCheck.evaluation_mode && (
                            <span className="rounded-md border border-slate-200 bg-slate-50 px-2 py-1 text-[11px] font-medium text-slate-600">
                                {subCheck.evaluation_mode}
                            </span>
                        )}
                    </div>
                </div>

                <span className="mt-1 shrink-0 rounded-lg p-1.5 text-slate-500">
                    {open ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                </span>
            </button>

            {open && (
                <div className="space-y-4 border-t border-slate-200 p-4">
                    <div>
                        <label className="mb-2 block text-sm font-medium text-slate-700">
                            Compliance Status
                            <span className="ml-1 text-red-600">*</span>
                        </label>
                        <select
                            value={response.status || ""}
                            onChange={(e) => updateField("status", e.target.value)}
                            disabled={saving}
                            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-3 text-sm text-slate-900 outline-none transition focus:border-blue-600 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-100"
                        >
                            <option value="">Select status</option>
                            {AUDIT_STATUSES.map((status) => (
                                <option key={status.value} value={status.value}>
                                    {status.label}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label className="mb-2 block text-sm font-medium text-slate-700">
                            Auditor Comments
                        </label>
                        <textarea
                            value={response.comments || ""}
                            onChange={(e) => updateField("comments", e.target.value)}
                            disabled={saving}
                            rows={3}
                            placeholder="Enter observations for this sub-check..."
                            className="w-full resize-y rounded-lg border border-slate-300 bg-white px-3 py-3 text-sm text-slate-900 placeholder-slate-400 outline-none transition focus:border-blue-600 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-100"
                        />
                    </div>

                    <EvidenceUploader
                        existingEvidence={response.existingEvidence || []}
                        newEvidence={response.newEvidence || []}
                        onChange={(files) => updateField("newEvidence", files)}
                        disabled={saving}
                    />

                    <div className="flex flex-wrap justify-end gap-3 border-t border-slate-200 pt-4">
                        <button
                            type="button"
                            onClick={() => onClear(checklistItem, subCheck)}
                            disabled={saving || !isDirty}
                            className="inline-flex items-center gap-2 rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
                        >
                            <RotateCcw size={15} />
                            Clear
                        </button>

                        <button
                            type="button"
                            onClick={() => onSave(checklistItem, subCheck, response)}
                            disabled={saving || !isDirty}
                            className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-40"
                        >
                            <Save size={15} />
                            {saving ? "Saving..." : "Save Sub-check"}
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};

const ParentChecklistResponse = ({
    item,
    response,
    onChange,
    onSave,
    onClear,
    saving,
    isDirty,
}) => {
    const updateField = (field, value) =>
        onChange(String(item.checklist_id), field, value);

    return (
        <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-4">
            <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                    Compliance Status
                    <span className="ml-1 text-red-600">*</span>
                </label>
                <select
                    value={response.status || ""}
                    onChange={(e) => updateField("status", e.target.value)}
                    disabled={saving}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-3 text-sm text-slate-900 outline-none transition focus:border-blue-600 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-100"
                >
                    <option value="">Select status</option>
                    {AUDIT_STATUSES.map((status) => (
                        <option key={status.value} value={status.value}>
                            {status.label}
                        </option>
                    ))}
                </select>
            </div>

            <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                    Auditor Comments
                </label>
                <textarea
                    value={response.comments || ""}
                    onChange={(e) => updateField("comments", e.target.value)}
                    disabled={saving}
                    rows={3}
                    placeholder="Enter your observations for this checklist item..."
                    className="w-full resize-y rounded-lg border border-slate-300 bg-white px-3 py-3 text-sm text-slate-900 placeholder-slate-400 outline-none transition focus:border-blue-600 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-100"
                />
            </div>

            <EvidenceUploader
                existingEvidence={response.existingEvidence || []}
                newEvidence={response.newEvidence || []}
                onChange={(files) => updateField("newEvidence", files)}
                disabled={saving}
            />

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-4">
                <div className="text-xs text-slate-500">
                    {response.status && !isDirty && (
                        <span className="inline-flex items-center gap-1 font-medium text-emerald-700">
                            <CheckCircle2 size={13} /> Saved
                        </span>
                    )}
                    {isDirty && (
                        <span className="inline-flex items-center gap-1 font-medium text-amber-700">
                            <Clock size={13} /> Unsaved changes
                        </span>
                    )}
                </div>
                <div className="flex flex-wrap justify-end gap-3">
                    <button
                        type="button"
                        onClick={() => onClear(item)}
                        disabled={saving || !isDirty}
                        className="inline-flex items-center gap-2 rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                        <RotateCcw size={15} />
                        Clear
                    </button>
                    <button
                        type="button"
                        onClick={() => onSave(item, null, response)}
                        disabled={saving || !isDirty}
                        className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                        <Save size={15} />
                        {saving ? "Saving..." : "Save Response"}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default function ChecklistResponseCard({
    item,
    subChecks = [],
    getResponse,
    isResponseDirty,
    onResponseChange,
    onResponseSave,
    onResponseClear,
    savingId,
}) {
    const [open, setOpen] = useState(false);
    const parentResponseKey = String(item.checklist_id);

    return (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition-all duration-200 hover:border-blue-200">
            <button
                type="button"
                onClick={() => setOpen((prev) => !prev)}
                aria-expanded={open}
                className={`flex w-full items-start justify-between gap-4 p-4 text-left transition-colors md:p-5 ${
                    open ? "bg-blue-50/40" : "bg-white hover:bg-slate-50"
                }`}
            >
                <div className="min-w-0 flex-1">
                    <div className="flex items-start gap-2">
                        <span className="shrink-0 text-sm font-bold text-blue-800 md:text-base">
                            {item.code || item.clause}.
                        </span>
                        <p className="text-sm font-medium leading-7 text-slate-800 md:text-base">
                            {item.description || "No question description available."}
                        </p>
                    </div>
                    <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-2">
                        <span className="text-xs text-slate-500">
                            Version: {item.version || "1.0"}
                        </span>
                        {subChecks.length > 0 && (
                            <span className="rounded-md border border-blue-100 bg-blue-50 px-2 py-1 text-[11px] font-semibold text-blue-700">
                                {subChecks.length} sub-check{subChecks.length !== 1 ? "s" : ""}
                            </span>
                        )}
                    </div>
                </div>

                <span className="mt-1 shrink-0 rounded-lg p-1.5 text-slate-500">
                    {open ? <ChevronUp size={19} /> : <ChevronDown size={19} />}
                </span>
            </button>

            {open && (
                <div className="space-y-3 border-t border-slate-200 bg-white p-4 md:p-5">
                    {subChecks.length === 0 ? (
                        <ParentChecklistResponse
                            item={item}
                            response={getResponse(parentResponseKey)}
                            onChange={onResponseChange}
                            onSave={onResponseSave}
                            onClear={onResponseClear}
                            saving={savingId === parentResponseKey}
                            isDirty={isResponseDirty(parentResponseKey)}
                        />
                    ) : (
                        <>
                            <div>
                                <h4 className="text-sm font-semibold text-slate-800">
                                    Sub-check Responses
                                </h4>
                                <p className="mt-1 text-xs leading-5 text-slate-500">
                                    Fill in and save each sub-check independently.
                                </p>
                            </div>
                            <div className="space-y-3">
                                {subChecks.map((subCheck) => {
                                    const subCheckId = getSubCheckId(subCheck);
                                    const responseKey = `${item.checklist_id}__subcheck__${subCheckId}`;
                                    const response = getResponse(responseKey);

                                    return (
                                        <SubCheckResponseCard
                                            key={responseKey}
                                            checklistItem={item}
                                            subCheck={subCheck}
                                            response={response}
                                            onChange={onResponseChange}
                                            onSave={onResponseSave}
                                            onClear={onResponseClear}
                                            saving={savingId === responseKey}
                                            isDirty={isResponseDirty(responseKey)}
                                        />
                                    );
                                })}
                            </div>
                        </>
                    )}
                </div>
            )}
        </div>
    );
}
