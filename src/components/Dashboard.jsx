
import { useCallback, useEffect, useState } from "react";

import {
  Ticket,
  Clock,
  CheckCircle,
  LayoutDashboard,
  Search,
  Filter,
  X,
  ArrowRight,
  Tag,
  AlertCircle,
} from "lucide-react";

import { supabase } from "../lib/supabase";

import Sidebar from "./Sidebar";
import DashboardHeader from "./DashboardHeader";
import TicketAnalytics from "./TicketAnalytics";
import CreateTicket from "./CreateTicket";
import TicketDetails from "./TicketDetails";
import UserManagement from "./UserManagement";

const priorityColors = {
  low: "bg-green-500/10 text-green-400",
  medium: "bg-yellow-500/10 text-yellow-400",
  high: "bg-orange-500/10 text-orange-400",
  critical: "bg-red-500/10 text-red-400",
};

const statusColors = {
  open: "bg-blue-500/10 text-blue-400",
  in_progress: "bg-yellow-500/10 text-yellow-400",
  resolved: "bg-green-500/10 text-green-400",
  closed: "bg-gray-500/10 text-gray-400",
};

const inputClass =
  "w-full rounded-xl border border-white/10 bg-[#09090f] px-4 py-3 text-sm text-white outline-none focus:border-violet-500";

// Reusable Ticket Table
function TicketTable({
  tickets,
  onSelectTicket,
  role,
}) {
  if (tickets.length === 0) {
    return (
      <div className="py-16 text-center">
        <Ticket
          size={38}
          className="mx-auto mb-4 text-gray-600"
        />

        <p className="font-medium text-gray-300">
          No tickets found
        </p>

        <p className="mt-2 text-sm text-gray-500">
          There are no tickets matching your view.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">

      <table className="w-full min-w-[700px] text-left">

        <thead>
          <tr className="border-b border-white/10 text-xs uppercase tracking-wide text-gray-500">

            <th className="px-5 py-4">Ticket</th>
            <th className="px-5 py-4">Category</th>
            <th className="px-5 py-4">Priority</th>
            <th className="px-5 py-4">Status</th>

            {role === "admin" && (
              <th className="px-5 py-4">
                Assignment
              </th>
            )}

            <th className="px-5 py-4">Action</th>

          </tr>
        </thead>

        <tbody>

          {tickets.map((ticket) => (
            <tr
              key={ticket.id}
              className="border-b border-white/5 transition hover:bg-white/[0.03]"
            >

              {/* Ticket Information */}
              <td className="px-5 py-5">

                <p className="text-xs font-medium text-violet-400">
                  #{ticket.ticket_number}
                </p>

                <p className="mt-1 max-w-xs break-words text-sm font-semibold text-white">
                  {ticket.title}
                </p>

                <p className="mt-1 text-xs text-gray-500">
                  {new Date(
                    ticket.created_at
                  ).toLocaleDateString()}
                </p>

              </td>

              {/* Category */}
              <td className="px-5 py-5">

                <span className="inline-flex items-center gap-2 text-xs text-gray-400">

                  <Tag size={13} />

                  {ticket.categories?.name ||
                    "Uncategorized"}

                </span>

              </td>

              {/* Priority */}
              <td className="px-5 py-5">

                <span
                  className={`inline-block rounded-lg px-3 py-1.5 text-xs font-medium capitalize ${
                    priorityColors[ticket.priority] ||
                    "bg-white/10"
                  }`}
                >
                  {ticket.priority}
                </span>

              </td>

              {/* Status */}
              <td className="px-5 py-5">

                <span
                  className={`inline-block whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-medium capitalize ${
                    statusColors[ticket.status] ||
                    "bg-white/10"
                  }`}
                >
                  {ticket.status.replaceAll("_", " ")}
                </span>

              </td>

              {/* Admin Assignment */}
              {role === "admin" && (
                <td className="px-5 py-5">

                  <span
                    className={`text-xs ${
                      ticket.assigned_to
                        ? "text-green-400"
                        : "text-amber-400"
                    }`}
                  >
                    {ticket.assigned_to
                      ? "Assigned"
                      : "Unassigned"}
                  </span>

                </td>
              )}

              {/* View Ticket */}
              <td className="px-5 py-5">

                <button
                  type="button"
                  onClick={() => onSelectTicket(ticket)}
                  className="flex items-center gap-2 rounded-lg border border-white/10 px-3 py-2 text-xs text-gray-300 transition hover:border-violet-500/50 hover:text-violet-400"
                >
                  View
                  <ArrowRight size={14} />
                </button>

              </td>

            </tr>
          ))}

        </tbody>

      </table>

    </div>
  );
}

// Main Dashboard
function Dashboard({ user }) {

  const [profile, setProfile] = useState(null);
  const [tickets, setTickets] = useState([]);
  const [categories, setCategories] = useState([]);

  const [activePage, setActivePage] = useState("overview");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [showCreateTicket, setShowCreateTicket] =
    useState(false);

  const [showUserManagement, setShowUserManagement] =
    useState(false);

  const [selectedTicket, setSelectedTicket] =
    useState(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Filter States
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [priorityFilter, setPriorityFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");

  const role = profile?.role;

  const canViewAnalytics =
    role === "admin" || role === "agent";

  // Fetch Dashboard Data
  const fetchDashboard = useCallback(async () => {

    if (!user?.id) return;

    setLoading(true);
    setError("");

    try {

      // Fetch User Profile
      const {
        data: profileData,
        error: profileError,
      } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", user.id)
        .single();

      if (profileError) throw profileError;

      setProfile(profileData);

      // Fetch Categories
      const {
        data: categoryData,
        error: categoryError,
      } = await supabase
        .from("categories")
        .select("id, name")
        .order("name");

      if (categoryError) throw categoryError;

      setCategories(categoryData || []);

      // Fetch Tickets
      let query = supabase
        .from("tickets")
        .select("*, categories(id, name)")
        .order("created_at", {
          ascending: false,
        });

      if (profileData.role === "employee") {

        query = query.eq("created_by", user.id);

      } else if (profileData.role === "agent") {

        query = query.eq("assigned_to", user.id);

      } else if (profileData.role !== "admin") {

        throw new Error("Invalid user role.");

      }

      const {
        data: ticketData,
        error: ticketError,
      } = await query;

      if (ticketError) throw ticketError;

      setTickets(ticketData || []);

    } catch (err) {

      setTickets([]);
      setProfile(null);
      setError(err.message);

    } finally {

      setLoading(false);

    }

  }, [user?.id]);

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard]);

  // Logout
  async function handleLogout() {

    const { error } =
      await supabase.auth.signOut();

    if (error) {
      alert(error.message);
    }

  }

  // Sidebar Navigation
  function handleNavigate(page) {

    if (page === "users") {

      if (role === "admin") {
        setShowUserManagement(true);
      }

    } else if (
      page === "overview" ||
      page === "tickets" ||
      (page === "analytics" && canViewAnalytics)
    ) {

      setActivePage(page);

    }

    setSidebarOpen(false);

  }

  // Close Ticket
  function handleTicketClose() {

    setSelectedTicket(null);
    fetchDashboard();

  }

  // Close User Management
  function handleUserManagementClose() {

    setShowUserManagement(false);
    fetchDashboard();

  }

  // Update Dashboard Data
  function handleTicketUpdated(updatedTicket) {

    function mergeTicket(ticket) {

      const merged = {
        ...ticket,
        ...updatedTicket,
      };

      if (
        ticket.category_id !==
        merged.category_id
      ) {

        merged.categories =
          categories.find(
            (category) =>
              category.id === merged.category_id
          ) || null;

      }

      return merged;

    }

    setTickets((previousTickets) =>
      previousTickets.map((ticket) =>
        ticket.id === updatedTicket.id
          ? mergeTicket(ticket)
          : ticket
      )
    );

    setSelectedTicket((previousTicket) =>
      previousTicket?.id === updatedTicket.id
        ? mergeTicket(previousTicket)
        : previousTicket
    );

  }

  // Reset Filters
  function resetFilters() {

    setSearchTerm("");
    setStatusFilter("all");
    setPriorityFilter("all");
    setCategoryFilter("all");

  }

  // Search and Filter Logic
  const filteredTickets = tickets.filter((ticket) => {

    const search =
      searchTerm.trim().toLowerCase();

    const matchesSearch =
      search === "" ||
      ticket.title.toLowerCase().includes(search) ||
      (ticket.description || "")
        .toLowerCase()
        .includes(search) ||
      (ticket.categories?.name || "")
        .toLowerCase()
        .includes(search) ||
      String(ticket.ticket_number).includes(search) ||
      `#${ticket.ticket_number}`.includes(search);

    const matchesStatus =
      statusFilter === "all" ||
      ticket.status === statusFilter;

    const matchesPriority =
      priorityFilter === "all" ||
      ticket.priority === priorityFilter;

    const matchesCategory =
      categoryFilter === "all" ||
      (
        categoryFilter === "uncategorized"
          ? !ticket.category_id
          : ticket.category_id === categoryFilter
      );

    return (
      matchesSearch &&
      matchesStatus &&
      matchesPriority &&
      matchesCategory
    );

  });

  const hasActiveFilters =
    searchTerm.trim() !== "" ||
    statusFilter !== "all" ||
    priorityFilter !== "all" ||
    categoryFilter !== "all";

  // Statistics
  const stats = [
    {
      title: "Total Tickets",
      value: tickets.length,
      icon: Ticket,
      color: "text-violet-400 bg-violet-500/10",
      description: "All accessible support tickets",
    },
    {
      title: "Open Tickets",
      value: tickets.filter(
        (ticket) => ticket.status === "open"
      ).length,
      icon: Clock,
      color: "text-blue-400 bg-blue-500/10",
      description: "Awaiting investigation",
    },
    {
      title: "In Progress",
      value: tickets.filter(
        (ticket) => ticket.status === "in_progress"
      ).length,
      icon: LayoutDashboard,
      color: "text-yellow-400 bg-yellow-500/10",
      description: "Currently being investigated",
    },
    {
      title: "Resolved / Closed",
      value: tickets.filter(
        (ticket) =>
          ticket.status === "resolved" ||
          ticket.status === "closed"
      ).length,
      icon: CheckCircle,
      color: "text-green-400 bg-green-500/10",
      description: "Completed support requests",
    },
  ];

  const page =
    activePage === "analytics" && !canViewAnalytics
      ? "overview"
      : activePage;

  const roleTitle = {
    employee: "Employee Dashboard",
    agent: "Agent Dashboard",
    admin: "Admin Dashboard",
  };

  return (

    <div className="min-h-screen bg-[#09090f] text-white">

      {/* Sidebar */}
      <Sidebar
        role={role}
        profile={profile}
        user={user}
        activePage={
          showUserManagement ? "users" : page
        }
        onNavigate={handleNavigate}
        onLogout={handleLogout}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      {/* Main Workspace */}
      <div className="min-w-0 lg:ml-64">

        {/* Dashboard Header */}
        <DashboardHeader
          role={role}
          profile={profile}
          user={user}
          activePage={page}
          loading={loading}
          onOpenSidebar={() => setSidebarOpen(true)}
          onRefresh={fetchDashboard}
          onCreateTicket={() => {
            if (role === "employee") {
              setShowCreateTicket(true);
            }
          }}
        />

        {/* Main Content */}
        <main className="mx-auto max-w-[1600px] space-y-8 p-4 md:p-8">

          {/* Loading State */}
          {loading ? (

            <div className="flex min-h-[60vh] flex-col items-center justify-center">

              <div className="mb-4 h-10 w-10 animate-spin rounded-full border-4 border-violet-500/20 border-t-violet-500" />

              <p className="text-sm text-gray-400">
                Loading your workspace...
              </p>

            </div>

          ) : error ? (

            /* Error State */
            <div className="rounded-xl border border-red-500/20 bg-red-500/10 p-6">

              <div className="flex items-center gap-3 text-red-400">
                <AlertCircle size={22} />
                <h3 className="font-semibold">
                  Unable to load dashboard
                </h3>
              </div>

              <p className="mt-3 text-sm text-red-300">
                {error}
              </p>

              <button
                type="button"
                onClick={fetchDashboard}
                className="mt-4 rounded-lg bg-violet-600 px-4 py-2 text-sm font-medium hover:bg-violet-500"
              >
                Try Again
              </button>

            </div>

          ) : (

            <>

              {/* OVERVIEW PAGE */}
              {page === "overview" && (

                <>

                  {/* Welcome Banner */}
                  <section className="rounded-2xl border border-violet-500/20 bg-gradient-to-br from-violet-600/20 via-[#11111b] to-[#11111b] p-6 md:p-8">

                    <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-violet-400">
                      Your Workspace
                    </p>

                    <h2 className="text-2xl font-bold md:text-3xl">
                      {roleTitle[role] || "Dashboard"}
                    </h2>

                    <p className="mt-2 text-gray-300">
                      Welcome back,{" "}
                      {profile?.full_name ||
                        user?.email ||
                        "User"}
                    </p>

                    <p className="mt-3 max-w-xl text-sm text-gray-400">
                      Manage support requests, track
                      ticket progress and improve your
                      IT service workflow.
                    </p>

                  </section>

                  {/* Statistics Cards */}
                  <section className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">

                    {stats.map((item) => {

                      const Icon = item.icon;

                      return (

                        <div
                          key={item.title}
                          className="rounded-2xl border border-white/10 bg-[#11111b] p-5 transition hover:border-violet-500/30"
                        >

                          <div className="flex items-center justify-between gap-3">

                            <p className="text-sm text-gray-400">
                              {item.title}
                            </p>

                            <div
                              className={`rounded-xl p-3 ${item.color}`}
                            >
                              <Icon size={21} />
                            </div>

                          </div>

                          <p className="mt-5 text-4xl font-bold">
                            {item.value}
                          </p>

                          <p className="mt-3 text-xs text-gray-500">
                            {item.description}
                          </p>

                        </div>

                      );

                    })}

                  </section>

                  {/* Analytics */}
                  {canViewAnalytics && (
                    <TicketAnalytics tickets={tickets} />
                  )}

                  {/* Recent Tickets */}
                  <section className="overflow-hidden rounded-2xl border border-white/10 bg-[#11111b]">

                    <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 p-6">

                      <div>

                        <h3 className="text-lg font-semibold">
                          Recent Tickets
                        </h3>

                        <p className="mt-1 text-xs text-gray-500">
                          Latest support requests
                        </p>

                      </div>

                      <button
                        type="button"
                        onClick={() => setActivePage("tickets")}
                        className="flex items-center gap-2 text-sm font-medium text-violet-400 hover:text-violet-300"
                      >

                        View All Tickets

                        <ArrowRight size={16} />

                      </button>

                    </div>

                    <TicketTable
                      tickets={tickets.slice(0, 5)}
                      role={role}
                      onSelectTicket={setSelectedTicket}
                    />

                  </section>

                </>

              )}

              {/* TICKET MANAGEMENT PAGE */}
              {page === "tickets" && (

                <>

                  {/* Search and Filters */}
                  <section className="rounded-2xl border border-white/10 bg-[#11111b] p-5 md:p-6">

                    <div className="mb-5 flex flex-wrap items-center justify-between gap-3">

                      <h3 className="flex items-center gap-2 font-semibold">

                        <Filter
                          size={19}
                          className="text-violet-400"
                        />

                        Search & Filters

                      </h3>

                      {hasActiveFilters && (

                        <button
                          type="button"
                          onClick={resetFilters}
                          className="flex items-center gap-2 text-sm text-gray-400 hover:text-white"
                        >

                          <X size={16} />

                          Reset Filters

                        </button>

                      )}

                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">

                      {/* Search */}
                      <div className="relative sm:col-span-2">

                        <Search
                          size={18}
                          className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500"
                        />

                        <input
                          type="text"
                          value={searchTerm}
                          onChange={(e) =>
                            setSearchTerm(e.target.value)
                          }
                          placeholder="Search tickets..."
                          aria-label="Search tickets"
                          className="w-full rounded-xl border border-white/10 bg-[#09090f] py-3 pl-11 pr-4 text-sm text-white outline-none focus:border-violet-500"
                        />

                      </div>

                      {/* Status Filter */}
                      <select
                        value={statusFilter}
                        onChange={(e) =>
                          setStatusFilter(e.target.value)
                        }
                        className={inputClass}
                        aria-label="Filter by status"
                      >

                        <option value="all">
                          All Status
                        </option>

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

                      {/* Priority Filter */}
                      <select
                        value={priorityFilter}
                        onChange={(e) =>
                          setPriorityFilter(e.target.value)
                        }
                        className={inputClass}
                        aria-label="Filter by priority"
                      >

                        <option value="all">
                          All Priorities
                        </option>

                        <option value="low">
                          Low
                        </option>

                        <option value="medium">
                          Medium
                        </option>

                        <option value="high">
                          High
                        </option>

                        <option value="critical">
                          Critical
                        </option>

                      </select>

                      {/* Category Filter */}
                      <select
                        value={categoryFilter}
                        onChange={(e) =>
                          setCategoryFilter(e.target.value)
                        }
                        className={inputClass}
                        aria-label="Filter by category"
                      >

                        <option value="all">
                          All Categories
                        </option>

                        {categories.map((category) => (

                          <option
                            key={category.id}
                            value={category.id}
                          >
                            {category.name}
                          </option>

                        ))}

                        <option value="uncategorized">
                          Uncategorized
                        </option>

                      </select>

                    </div>

                  </section>

                  {/* All Tickets */}
                  <section className="overflow-hidden rounded-2xl border border-white/10 bg-[#11111b]">

                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 p-6">

                      <h3 className="text-lg font-semibold">

                        {role === "employee"
                          ? "My Tickets"
                          : role === "agent"
                          ? "Assigned Tickets"
                          : "All Tickets"}

                      </h3>

                      <span className="text-sm text-gray-400">
                        {filteredTickets.length} of{" "}
                        {tickets.length} tickets
                      </span>

                    </div>

                    <TicketTable
                      tickets={filteredTickets}
                      role={role}
                      onSelectTicket={setSelectedTicket}
                    />

                  </section>

                </>

              )}

              {/* ANALYTICS PAGE */}
              {page === "analytics" &&
                canViewAnalytics && (

                  <TicketAnalytics
                    tickets={tickets}
                  />

              )}

            </>

          )}

          {/* Footer */}
          <footer className="border-t border-white/10 py-5 text-center text-xs text-gray-600">

            SupportFlow — IT Service Management Platform

          </footer>

        </main>

      </div>

      {/* Create Ticket Modal */}
      {showCreateTicket &&
        role === "employee" && (

          <CreateTicket
            onClose={() => setShowCreateTicket(false)}
            onTicketCreated={fetchDashboard}
          />

      )}

      {/* Ticket Details Modal */}
      {selectedTicket && (

        <TicketDetails
          key={selectedTicket.id}
          ticket={selectedTicket}
          onClose={handleTicketClose}
          onTicketUpdated={handleTicketUpdated}
          canAssign={role === "admin"}
          canUpdateStatus={
            role === "admin" ||
            (
              role === "agent" &&
              selectedTicket.assigned_to === user.id
            )
          }
        />

      )}

      {/* Admin User Management Modal */}
      {showUserManagement &&
        role === "admin" && (

          <UserManagement
            currentUserId={user.id}
            onClose={handleUserManagementClose}
          />

      )}

    </div>

  );

}

export default Dashboard;
