
import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import { X, Plus } from "lucide-react";

function CreateTicket({ onClose, onTicketCreated }) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState("medium");

  // Category states
  const [categories, setCategories] = useState([]);
  const [categoryId, setCategoryId] = useState("");
  const [loadingCategories, setLoadingCategories] =
    useState(true);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Fetch categories from database
  useEffect(() => {
    async function fetchCategories() {
      setLoadingCategories(true);

      try {
        const { data, error } = await supabase
          .from("categories")
          .select("id, name")
          .order("name", { ascending: true });

        if (error) throw error;

        setCategories(data || []);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoadingCategories(false);
      }
    }

    fetchCategories();
  }, []);

  // Create ticket
  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    if (!title.trim() || !description.trim()) {
      setError("Please complete all required fields.");
      return;
    }

    if (!categoryId) {
      setError("Please select a category.");
      return;
    }

    setLoading(true);

    try {
      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();

      if (userError) throw userError;

      if (!user) {
        throw new Error("Please sign in again.");
      }

      const { data, error: insertError } = await supabase
        .from("tickets")
        .insert({
          title: title.trim(),
          description: description.trim(),
          priority,
          category_id: categoryId,
          created_by: user.id,
        })
        .select()
        .single();

      if (insertError) throw insertError;

      onTicketCreated?.(data);
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  const inputClass =
    "w-full rounded-lg border border-white/10 bg-[#09090f] px-4 py-3 text-sm text-white outline-none focus:border-violet-500";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="create-ticket-title"
        className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-white/10 bg-[#11111b] p-6"
      >

        {/* Header */}
        <div className="mb-6 flex items-center justify-between">

          <h2
            id="create-ticket-title"
            className="text-2xl font-bold text-white"
          >
            Create New Ticket
          </h2>

          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            aria-label="Close create ticket"
            className="rounded-lg p-2 text-gray-400 hover:bg-white/10 hover:text-white"
          >
            <X size={22} />
          </button>

        </div>

        <form
          onSubmit={handleSubmit}
          className="space-y-5"
        >

          {/* Ticket Title */}
          <div>
            <label
              htmlFor="ticket-title"
              className="mb-2 block text-sm text-gray-300"
            >
              Ticket Title *
            </label>

            <input
              id="ticket-title"
              type="text"
              required
              maxLength={150}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Enter ticket title"
              className={inputClass}
            />
          </div>

          {/* Category Dropdown */}
          <div>
            <label
              htmlFor="ticket-category"
              className="mb-2 block text-sm text-gray-300"
            >
              Category *
            </label>

            <select
              id="ticket-category"
              required
              value={categoryId}
              onChange={(e) =>
                setCategoryId(e.target.value)
              }
              disabled={loadingCategories || loading}
              className={inputClass}
            >
              <option value="">
                {loadingCategories
                  ? "Loading categories..."
                  : "Select a category"}
              </option>

              {categories.map((category) => (
                <option
                  key={category.id}
                  value={category.id}
                >
                  {category.name}
                </option>
              ))}
            </select>

            {!loadingCategories &&
              categories.length === 0 && (
                <p className="mt-2 text-xs text-red-400">
                  No categories available.
                </p>
              )}
          </div>

          {/* Description */}
          <div>
            <label
              htmlFor="ticket-description"
              className="mb-2 block text-sm text-gray-300"
            >
              Description *
            </label>

            <textarea
              id="ticket-description"
              required
              rows={4}
              value={description}
              onChange={(e) =>
                setDescription(e.target.value)
              }
              placeholder="Describe your issue in detail..."
              className={inputClass}
            />
          </div>

          {/* Priority */}
          <div>
            <label
              htmlFor="ticket-priority"
              className="mb-2 block text-sm text-gray-300"
            >
              Priority
            </label>

            <select
              id="ticket-priority"
              value={priority}
              onChange={(e) =>
                setPriority(e.target.value)
              }
              className={inputClass}
            >
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
              <option value="critical">Critical</option>
            </select>
          </div>

          {/* Error Message */}
          {error && (
            <p
              role="alert"
              className="rounded-lg bg-red-500/10 p-3 text-sm text-red-400"
            >
              {error}
            </p>
          )}

          {/* Action Buttons */}
          <div className="flex justify-end gap-3 pt-2">

            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="rounded-lg border border-white/10 px-5 py-3 text-sm text-gray-300 hover:bg-white/10"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={
                loading ||
                loadingCategories ||
                !categoryId
              }
              className="flex items-center gap-2 rounded-lg bg-violet-600 px-5 py-3 text-sm font-semibold text-white hover:bg-violet-500 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Plus size={18} />

              {loading
                ? "Creating..."
                : "Create Ticket"}
            </button>

          </div>

        </form>
      </div>
    </div>
  );
}

export default CreateTicket;
