
import { useCallback, useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import ResolutionNotes from "./ResolutionNotes";

import {
  X,
  Send,
  MessageSquare,
  Lock,
} from "lucide-react";

import ActivityHistory from "./ActivityHistory";
import AssignTicket from "./AssignTicket";

function TicketDetails({
  ticket,
  onClose,
  onTicketUpdated,
  canUpdateStatus = false,
  canAssign = false,
}) {
  const [comments, setComments] = useState([]);
  const [comment, setComment] = useState("");
  const [status, setStatus] = useState(ticket.status);

  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [updating, setUpdating] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Fetch comments
  const fetchComments = useCallback(async () => {
    setLoading(true);

    try {
      const { data, error } = await supabase
        .from("comments")
        .select("*")
        .eq("ticket_id", ticket.id)
        .order("created_at", { ascending: true });

      if (error) throw error;

      setComments(data || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [ticket.id]);

  useEffect(() => {
    fetchComments();
  }, [fetchComments]);

  useEffect(() => {
    setStatus(ticket.status);
  }, [ticket.id, ticket.status]);

  // Update ticket status
  async function handleStatusUpdate(e) {
    const newStatus = e.target.value;

    if (!canUpdateStatus) {
      setError(
        "You do not have permission to update this ticket."
      );
      return;
    }

    if (newStatus === status) return;

    setUpdating(true);
    setError("");
    setSuccess("");

    try {
      const { data, error } = await supabase
        .from("tickets")
        .update({
          status: newStatus,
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

      setStatus(data.status);

      onTicketUpdated?.(data);

      setSuccess(
        "Ticket status updated successfully!"
      );

    } catch (err) {
      setError(err.message);
    } finally {
      setUpdating(false);
    }
  }

  // Add comment
  async function handleCommentSubmit(e) {
    e.preventDefault();

    if (!comment.trim()) return;

    setSending(true);
    setError("");
    setSuccess("");

    try {
      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();

      if (userError) throw userError;

      if (!user) {
        throw new Error("Please sign in again.");
      }

      const { error: insertError } = await supabase
        .from("comments")
        .insert({
          ticket_id: ticket.id,
          user_id: user.id,
          body: comment.trim(),
        });

      if (insertError) throw insertError;

      setComment("");

      setSuccess(
        "Comment added successfully!"
      );

      await fetchComments();

    } catch (err) {
      setError(err.message);
    } finally {
      setSending(false);
    }
  }

  const priorityColors = {
    low: "bg-green-500/10 text-green-400",
    medium: "bg-yellow-500/10 text-yellow-400",
    high: "bg-orange-500/10 text-orange-400",
    critical: "bg-red-500/10 text-red-400",
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">

      {/* Scrollable Modal */}
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="ticket-details-title"
        className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-white/10 bg-[#11111b] p-6"
      >

        {/* Header */}
        <div className="mb-6 flex items-center justify-between">

          <h2
            id="ticket-details-title"
            className="text-2xl font-bold text-white"
          >
            Ticket Details
          </h2>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close ticket details"
            className="rounded-lg p-2 hover:bg-white/10"
          >
            <X className="text-gray-400 hover:text-white" />
          </button>

        </div>

        {/* Ticket Information */}
        <div className="mb-6 space-y-3">

          <h3 className="text-xl font-semibold text-white">
            {ticket.title}
          </h3>

          <p className="text-sm text-gray-400">
            Ticket #{ticket.ticket_number}
          </p>

          <p className="whitespace-pre-wrap break-words text-gray-300">
            {ticket.description}
          </p>

          {/* Priority and Status */}
          <div className="flex flex-wrap items-center gap-3">

            <span
              className={`rounded-md px-3 py-2 text-sm font-medium capitalize ${
                priorityColors[ticket.priority] ||
                "bg-white/10 text-gray-300"
              }`}
            >
              {ticket.priority}
            </span>

            <select
              value={status}
              onChange={handleStatusUpdate}
              disabled={updating || !canUpdateStatus}
              aria-label="Ticket status"
              className="rounded-md border border-white/10 bg-[#09090f] px-3 py-2 text-sm text-white outline-none focus:border-violet-500 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <option value="open">
                Open
              </option>

              <option value="in_progress">
                In Progress
              </option>

              <option value="resolved">
                Resolved
              </option>

              <option value="closed">
                Closed
              </option>

            </select>

            {updating && (
              <span className="text-xs text-gray-400">
                Updating...
              </span>
            )}

          </div>

          {/* Status Permission Message */}
          {!canUpdateStatus && (
            <div className="flex items-center gap-2 text-xs text-gray-500">

              <Lock size={14} />

              Only assigned agents or admins can
              update ticket status.

            </div>
          )}

          {/* Assignment Status */}
          <div className="flex items-center gap-2 text-sm">

            <span className="text-gray-400">
              Assignment:
            </span>

            <span
              className={
                ticket.assigned_to
                  ? "text-green-400"
                  : "text-amber-400"
              }
            >
              {ticket.assigned_to
                ? "Assigned"
                : "Unassigned"}
            </span>

          </div>

          {/* Created Date */}
          <p className="text-xs text-gray-500">
            Created:{" "}
            {new Date(
              ticket.created_at
            ).toLocaleString()}
          </p>

        </div>

        {/* Error Message */}
        {error && (
          <div
            role="alert"
            className="mb-4 rounded-lg border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-400"
          >
            {error}
          </div>
        )}

        {/* Success Message */}
        {success && (
          <div
            role="status"
            className="mb-4 rounded-lg border border-green-500/20 bg-green-500/10 p-3 text-sm text-green-400"
          >
            {success}
          </div>
        )}

        {/* Admin Ticket Assignment */}
        {canAssign && (
          <div className="mb-6">
            <AssignTicket
              ticket={ticket}
              onTicketUpdated={onTicketUpdated}
            />
          </div>
        )}

        {/* Comments Section */}
        <div className="border-t border-white/10 pt-5">

          <h3 className="mb-4 flex items-center gap-2 font-semibold text-white">

            <MessageSquare
              size={18}
              className="text-violet-400"
            />

            Comments ({comments.length})

          </h3>

          <div className="max-h-56 space-y-3 overflow-y-auto">

            {loading ? (

              <p className="text-sm text-gray-400">
                Loading comments...
              </p>

            ) : comments.length === 0 ? (

              <div className="rounded-lg bg-[#09090f] p-4 text-center">

                <p className="text-sm text-gray-500">
                  No comments yet.
                </p>

              </div>

            ) : (

              comments.map((item) => (

                <div
                  key={item.id}
                  className="rounded-lg border border-white/5 bg-[#09090f] p-4"
                >

                  <p className="whitespace-pre-wrap break-words text-sm text-gray-200">
                    {item.body}
                  </p>

                  <p className="mt-2 text-xs text-gray-500">
                    {new Date(
                      item.created_at
                    ).toLocaleString()}
                  </p>

                </div>

              ))

            )}

          </div>
        </div>

        {/* Add Comment Form */}
        <form
          onSubmit={handleCommentSubmit}
          className="mt-5"
        >

          <textarea
            value={comment}
            onChange={(e) =>
              setComment(e.target.value)
            }
            placeholder="Write a comment..."
            aria-label="Write a comment"
            rows={3}
            disabled={sending}
            className="w-full resize-y rounded-lg border border-white/10 bg-[#09090f] px-4 py-3 text-white outline-none focus:border-violet-500"
          />

          <button
            type="submit"
            disabled={sending || !comment.trim()}
            className="mt-3 flex items-center gap-2 rounded-lg bg-violet-600 px-5 py-3 font-semibold text-white transition hover:bg-violet-500 disabled:cursor-not-allowed disabled:opacity-50"
          >

            <Send size={16} />

            {sending
              ? "Sending..."
              : "Send Comment"}

          </button>

        </form>

 {/* Resolution Notes */}
<ResolutionNotes
  ticket={ticket}
  canEdit={canUpdateStatus}
  onTicketUpdated={onTicketUpdated}
/>

{/* Activity History */}
<ActivityHistory
  key={`${ticket.id}-${status}-${ticket.assigned_to}-${ticket.resolution_notes}`}
  ticketId={ticket.id}
/>

      </div>
    </div>
  );
}

export default TicketDetails;
