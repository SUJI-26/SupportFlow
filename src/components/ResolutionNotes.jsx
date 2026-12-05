
import { useEffect, useState } from "react";
import { ClipboardCheck, Save, Lock } from "lucide-react";
import { supabase } from "../lib/supabase";

function ResolutionNotes({
  ticket,
  canEdit = false,
  onTicketUpdated,
}) {
  const [notes, setNotes] = useState(
    ticket.resolution_notes || ""
  );

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    setNotes(ticket.resolution_notes || "");
  }, [ticket.id, ticket.resolution_notes]);

  // Save resolution notes
  async function handleSaveNotes() {
    if (!canEdit) {
      setError("You do not have permission to edit resolution notes.");
      return;
    }

    if (!notes.trim()) {
      setError("Please enter resolution notes.");
      return;
    }

    setSaving(true);
    setError("");
    setSuccess("");

    try {
      const { data, error } = await supabase
        .from("tickets")
        .update({
          resolution_notes: notes.trim(),
          updated_at: new Date().toISOString(),
        })
        .eq("id", ticket.id)
        .select()
        .maybeSingle();

      if (error) throw error;

      if (!data) {
        throw new Error(
          "Permission denied or ticket not found."
        );
      }

      setNotes(data.resolution_notes || "");

      onTicketUpdated?.(data);

      setSuccess(
        "Resolution notes saved successfully!"
      );

    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  const hasChanges =
    notes.trim() !==
    (ticket.resolution_notes || "").trim();

  return (
    <div className="mt-6 rounded-xl border border-violet-500/20 bg-violet-500/5 p-5">

      {/* Header */}
      <h3 className="mb-2 flex items-center gap-2 font-semibold text-white">

        <ClipboardCheck
          size={20}
          className="text-violet-400"
        />

        Resolution Notes

      </h3>

      <p className="mb-4 text-sm text-gray-400">
        Document how this issue was investigated
        and resolved.
      </p>

      {/* Agent and Admin View */}
      {canEdit ? (

        <>
          <textarea
            value={notes}
            onChange={(e) => {
              setNotes(e.target.value);
              setError("");
              setSuccess("");
            }}
            rows={5}
            maxLength={5000}
            disabled={saving}
            aria-label="Resolution notes"
            placeholder="Describe the root cause, troubleshooting steps and final solution..."
            className="w-full resize-y rounded-lg border border-white/10 bg-[#09090f] px-4 py-3 text-sm text-white outline-none focus:border-violet-500"
          />

          <p className="mt-1 text-right text-xs text-gray-500">
            {notes.length}/5000 characters
          </p>

          <button
            type="button"
            onClick={handleSaveNotes}
            disabled={
              saving ||
              !notes.trim() ||
              !hasChanges
            }
            className="mt-4 flex w-full items-center justify-center gap-2 rounded-lg bg-violet-600 px-4 py-3 text-sm font-semibold text-white hover:bg-violet-500 disabled:cursor-not-allowed disabled:opacity-50"
          >

            <Save size={17} />

            {saving
              ? "Saving..."
              : "Save Resolution Notes"}

          </button>
        </>

      ) : (

        /* Employee Read-only View */
        <>
          <div className="min-h-24 rounded-lg border border-white/10 bg-[#09090f] p-4">

            {ticket.resolution_notes ? (

              <p className="whitespace-pre-wrap break-words text-sm text-gray-200">
                {ticket.resolution_notes}
              </p>

            ) : (

              <p className="text-sm text-gray-500">
                No resolution notes available yet.
              </p>

            )}

          </div>

          <p className="mt-3 flex items-center gap-2 text-xs text-gray-500">

            <Lock size={14} />

            Only assigned agents or admins can
            edit resolution notes.

          </p>
        </>

      )}

      {/* Error Message */}
      {error && (
        <p role="alert" className="mt-3 text-sm text-red-400">
          {error}
        </p>
      )}

      {/* Success Message */}
      {success && (
        <p role="status" className="mt-3 text-sm text-green-400">
          {success}
        </p>
      )}

    </div>
  );
}

export default ResolutionNotes;
