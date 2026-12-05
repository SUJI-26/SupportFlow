
import { useEffect, useState } from "react";
import { History, CirclePlus, RefreshCw } from "lucide-react";
import { supabase } from "../lib/supabase";

function ActivityHistory({ ticketId }) {
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchActivities() {
      setLoading(true);
      setError("");

      const { data, error } = await supabase
        .from("activity_logs")
        .select("*")
        .eq("ticket_id", ticketId)
        .order("created_at", { ascending: false });

      if (error) {
        setError(error.message);
      } else {
        setActivities(data || []);
      }

      setLoading(false);
    }

    fetchActivities();
  }, [ticketId]);

  function formatStatus(status) {
    return status ? status.replaceAll("_", " ") : "Unknown";
  }

  function getActivityMessage(activity) {
    const details = activity.details || {};

    if (activity.action === "ticket_created") {
      return "Ticket created";
    }

    if (activity.action === "ticket_updated") {
      if (details.old_status !== details.new_status) {
        return `Status changed from ${formatStatus(
          details.old_status
        )} to ${formatStatus(details.new_status)}`;
      }

      if (details.old_assigned_to !== details.new_assigned_to) {
        return "Ticket assignment updated";
      }

      if (details.old_priority !== details.new_priority) {
        return `Priority changed from ${details.old_priority} to ${details.new_priority}`;
      }

      return "Ticket updated";
    }

    return activity.action.replaceAll("_", " ");
  }

  return (
    <div className="mt-6 border-t border-white/10 pt-5">
      <h3 className="mb-5 flex items-center gap-2 font-semibold text-white">
        <History size={19} className="text-violet-400" />
        Activity History
      </h3>

      {loading ? (
        <p className="text-sm text-gray-400">
          Loading activity history...
        </p>
      ) : error ? (
        <p className="text-sm text-red-400">{error}</p>
      ) : activities.length === 0 ? (
        <p className="text-sm text-gray-500">
          No activity recorded yet.
        </p>
      ) : (
        <div className="max-h-64 space-y-4 overflow-y-auto">
          {activities.map((activity) => (
            <div
              key={activity.id}
              className="flex items-start gap-3 rounded-lg border border-white/5 bg-[#09090f] p-4"
            >
              <div className="rounded-full bg-violet-500/10 p-2 text-violet-400">
                {activity.action === "ticket_created" ? (
                  <CirclePlus size={17} />
                ) : (
                  <RefreshCw size={17} />
                )}
              </div>

              <div className="flex-1">
                <p className="text-sm font-medium capitalize text-gray-200">
                  {getActivityMessage(activity)}
                </p>

                <p className="mt-1 text-xs text-gray-500">
                  {activity.actor_id
                    ? "User activity"
                    : "System / Manual update"}
                </p>

                <p className="mt-2 text-xs text-gray-500">
                  {new Date(activity.created_at).toLocaleString()}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default ActivityHistory;
