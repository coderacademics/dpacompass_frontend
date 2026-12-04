import { useState, useEffect } from "react";
import { FiLoader, FiEdit } from "react-icons/fi";
import { fetchWithAuth } from "../utilities/fetchWithAuth";

const EditEvidence = ({ evidence, onClose, onSuccess }) => {
    const [loading, setLoading] = useState(false);
    const [type, setType] = useState("manual");

    const [form, setForm] = useState({
        name: "",
        description: "",
        collection_type: "manual",
        data_provider: "auditee",
        field_type: "",
        is_active: true,
    });

    useEffect(() => {
        if (evidence) {
            setForm(evidence);

            if (evidence.field_type === "scanner_result") {
                setType("automatic");
            } else {
                setType("manual");
            }
        }
    }, [evidence]);

    const handleUpdate = async () => {
        if (!evidence || loading) return;

        setLoading(true);

        const payload = {
            ...form,
            field_type:
                type === "automatic"
                    ? "scanner_result"
                    : form.field_type,
            scanner: null,
        };

        try {
            const res = await fetchWithAuth(
                `/api/checklists/evidence/${evidence.id}/`,
                {
                    method: "PUT",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify(payload),
                }
            );

            if (!res.ok) {
                throw new Error("Failed to update evidence");
            }

            onSuccess();
            onClose();
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    if (!evidence) return null;

    return (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center z-50 animate-fadeIn p-4">

            <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-md p-6 shadow-2xl animate-scaleIn text-slate-800">

                {/* HEADER */}
                <div className="flex flex-col items-center text-center mb-6">
                    <div className="bg-violet-100 text-violet-600 p-3 rounded-full mb-3">
                        <FiEdit size={22} />
                    </div>

                    <h3 className="text-xl font-semibold text-slate-800">
                        Edit Evidence
                    </h3>

                    <p className="text-slate-500 text-sm mt-1">
                        Update evidence configuration
                    </p>
                </div>

                {/* FORM */}
                <div className="space-y-4 text-sm">

                    {/* NAME */}
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1.5">
                            Evidence Name
                        </label>

                        <input
                            type="text"
                            className="w-full p-3 bg-slate-50 border border-slate-200 rounded-lg outline-none text-slate-800 placeholder:text-slate-400 focus:bg-white focus:border-violet-500 focus:ring-2 focus:ring-violet-100 transition"
                            value={form.name}
                            onChange={(e) =>
                                setForm({
                                    ...form,
                                    name: e.target.value,
                                })
                            }
                            placeholder="Enter evidence name"
                        />
                    </div>

                    {/* DESCRIPTION */}
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1.5">
                            Description
                        </label>

                        <textarea
                            rows={3}
                            className="w-full p-3 bg-slate-50 border border-slate-200 rounded-lg outline-none text-slate-800 placeholder:text-slate-400 focus:bg-white focus:border-violet-500 focus:ring-2 focus:ring-violet-100 transition resize-none"
                            value={form.description || ""}
                            onChange={(e) =>
                                setForm({
                                    ...form,
                                    description: e.target.value,
                                })
                            }
                            placeholder="Describe this evidence"
                        />
                    </div>

                    {/* COLLECTION TYPE */}
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-2">
                            Evidence Collection Type
                        </label>

                        <div className="grid grid-cols-2 gap-3">

                            {/* MANUAL */}
                            <label
                                className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition ${
                                    type === "manual"
                                        ? "border-violet-300 bg-violet-50 ring-2 ring-violet-100"
                                        : "border-slate-200 bg-white hover:bg-slate-50"
                                }`}
                            >
                                <input
                                    type="radio"
                                    name="evidenceType"
                                    checked={type === "manual"}
                                    onChange={() => setType("manual")}
                                    className="accent-violet-600"
                                />

                                <div>
                                    <p className="font-medium text-slate-800">
                                        Manual
                                    </p>
                                    <p className="text-xs text-slate-500">
                                        User submitted
                                    </p>
                                </div>
                            </label>

                            {/* AUTOMATIC */}
                            <label
                                className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition ${
                                    type === "automatic"
                                        ? "border-violet-300 bg-violet-50 ring-2 ring-violet-100"
                                        : "border-slate-200 bg-white hover:bg-slate-50"
                                }`}
                            >
                                <input
                                    type="radio"
                                    name="evidenceType"
                                    checked={type === "automatic"}
                                    onChange={() => setType("automatic")}
                                    className="accent-violet-600"
                                />

                                <div>
                                    <p className="font-medium text-slate-800">
                                        Automatic
                                    </p>
                                    <p className="text-xs text-slate-500">
                                        Scanner generated
                                    </p>
                                </div>
                            </label>

                        </div>
                    </div>

                    {/* FIELD TYPE */}
                    {type === "manual" && (
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1.5">
                                Field Type
                            </label>

                            <select
                                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-lg outline-none text-slate-800 focus:bg-white focus:border-violet-500 focus:ring-2 focus:ring-violet-100 transition"
                                value={form.field_type}
                                onChange={(e) =>
                                    setForm({
                                        ...form,
                                        field_type: e.target.value,
                                    })
                                }
                            >
                                <option value="text">Text</option>
                                <option value="boolean">Boolean</option>
                                <option value="textarea">Textarea</option>
                                <option value="file">File</option>
                                <option value="number">Number</option>
                            </select>
                        </div>
                    )}

                </div>

                {/* ACTIONS */}
                <div className="flex justify-end gap-3 mt-7 pt-5 border-t border-slate-100">

                    <button
                        type="button"
                        onClick={onClose}
                        disabled={loading}
                        className="px-5 py-2.5 rounded-lg border border-slate-200 text-slate-600 font-medium hover:bg-slate-50 hover:text-slate-800 transition disabled:opacity-50"
                    >
                        Cancel
                    </button>

                    <button
                        type="button"
                        onClick={handleUpdate}
                        disabled={loading}
                        className="px-5 py-2.5 rounded-lg bg-violet-600 hover:bg-violet-700 text-white font-medium flex items-center gap-2 shadow-sm shadow-violet-200 transition disabled:opacity-70 disabled:cursor-not-allowed"
                    >
                        {loading && (
                            <FiLoader className="animate-spin" size={16} />
                        )}

                        {loading ? "Updating..." : "Update Evidence"}
                    </button>

                </div>

            </div>
        </div>
    );
};

export default EditEvidence;