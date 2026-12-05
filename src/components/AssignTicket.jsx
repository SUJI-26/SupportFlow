
import { useEffect, useState } from "react";
import { UserCheck } from "lucide-react";
import { supabase } from "../lib/supabase";

function AssignTicket({ ticket, onTicketUpdated }) {
  const [agents, setAgents] = useState([]);
  const [selectedAgent, setSelectedAgent] = useState(
    ticket.assigned_to || ""
  );

  const [loading, setLoading] = useState(true);
  const [assigning, setAssigning] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Fetch available support agents
  useEffect(() => {
    async function fetchAgents() {
      setLoading(true);
      setError("");

      try {
        const { data, error } = await supabase
          .from("profiles")
          .select("id, full_name, role")
          .eq("role", "agent")
          .order("full_name");

        if (error) throw error;

        setAgents(data || []);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    fetchAgents();
  }, []);

  useEffect(() => {
    setSelectedAgent(ticket.assigned_to || "");
  }, [ticket.id, ticket.assigned_to]);

  // Assign ticket to selected agent
  async function handleAssignTicket() {
    if (!selectedAgent) {
      setError("Please select a support agent.");
      return;
    }

    setAssigning(true);
    setError("");
    setSuccess("");

    try {
      const { data, error } = await supabase
        .from("tickets")
        .update({
          assigned_to: selectedAgent,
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

      onTicketUpdated?.(data);

      setSuccess(
        "Ticket assigned successfully!"
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setAssigning(false);
    }
  }

  return (
    <div className="mt-6 rounded-xl border border-violet-500/20 bg-violet-500/5 p-5">

      {/* Section Header */}
      <h3 className="mb-4 flex items-center gap-2 font-semibold text-white">
        <UserCheck
          size={20}
          className="text-violet-400"
        />
        Assign Ticket
      </h3>

      <label className="mb-2 block text-sm text-gray-400">
        Select Support Agent
      </label>

      {/* Agent Dropdown */}
      <select
        value={selectedAgent}
        onChange={(e) => {
          setSelectedAgent(e.target.value);
          setError("");
          setSuccess("");
        }}
        disabled={loading || assigning}
        className="w-full rounded-lg border border-white/10 bg-[#09090f] px-4 py-3 text-white outline-none focus:border-violet-500"
      >
        <option value="">
          {loading
            ? "Loading agents..."
            : "Select an agent"}
        </option>

        {agents.map((agent) => (
          <option
            key={agent.id}
            value={agent.id}
          >
            {agent.full_name ||
              `Agent ${agent.id.slice(0, 8)}`}
          </option>
        ))}
      </select>

      {!loading && agents.length === 0 && !error && (
        <p className="mt-2 text-sm text-gray-500">
          No support agents available.
        </p>
      )}

      {/* Error Message */}
      {error && (
        <p className="mt-3 text-sm text-red-400">
          {error}
        </p>
      )}

      {/* Success Message */}
      {success && (
        <p className="mt-3 text-sm text-green-400">
          {success}
        </p>
      )}

      {/* Assign Button */}
      <button
        type="button"
        onClick={handleAssignTicket}
        disabled={
          loading ||
          assigning ||
          !selectedAgent ||
          selectedAgent === ticket.assigned_to
        }
        className="mt-4 flex w-full items-center justify-center gap-2 rounded-lg bg-violet-600 px-4 py-3 font-semibold text-white hover:bg-violet-500 disabled:cursor-not-allowed disabled:opacity-50"
      >
        <UserCheck size={18} />

        {assigning
          ? "Assigning..."
          : "Assign Ticket"}
      </button>

    </div>
  );
}

export default AssignTicket;
