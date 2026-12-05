
import {
  Menu,
  RefreshCw,
  Plus,
  ShieldCheck,
  Headphones,
  User,
} from "lucide-react";

function DashboardHeader({
  role,
  profile,
  user,
  activePage = "overview",
  loading = false,
  onOpenSidebar,
  onRefresh,
  onCreateTicket,
}) {
  const pageConfig = {
    overview: {
      title: "Overview",
      description: "Monitor and manage your IT support operations.",
    },
    tickets: {
      title: "Ticket Management",
      description: "Track and manage support requests.",
    },
    analytics: {
      title: "Analytics",
      description: "Explore ticket statistics and support performance.",
    },
  };

  const roleConfig = {
    admin: {
      icon: ShieldCheck,
      color: "bg-amber-500/10 text-amber-400",
    },
    agent: {
      icon: Headphones,
      color: "bg-violet-500/10 text-violet-400",
    },
    employee: {
      icon: User,
      color: "bg-blue-500/10 text-blue-400",
    },
  };

  const currentPage =
    pageConfig[activePage] || pageConfig.overview;

  const currentRole =
    roleConfig[role] || roleConfig.employee;

  const RoleIcon = currentRole.icon;

  return (
    <header className="sticky top-0 z-30 border-b border-white/10 bg-[#09090f]/95 backdrop-blur-xl">

      <div className="flex min-h-20 flex-wrap items-center justify-between gap-4 px-4 py-4 md:px-8">

        {/* Page Information */}
        <div className="flex items-center gap-4">

          {/* Mobile Menu Button */}
          <button
            type="button"
            onClick={onOpenSidebar}
            aria-label="Open navigation menu"
            className="rounded-lg border border-white/10 p-2 text-gray-400 hover:bg-white/10 lg:hidden"
          >
            <Menu size={22} />
          </button>

          <div>
            <h2 className="text-xl font-bold text-white md:text-2xl">
              {currentPage.title}
            </h2>

            <p className="mt-1 hidden text-xs text-gray-400 sm:block">
              {currentPage.description}
            </p>
          </div>

        </div>

        {/* Header Actions */}
        <div className="flex flex-wrap items-center gap-3">

          {/* Refresh Button */}
          <button
            type="button"
            onClick={onRefresh}
            disabled={loading}
            aria-label="Refresh dashboard"
            className="rounded-xl border border-white/10 bg-[#11111b] p-3 text-gray-400 transition hover:border-violet-500/40 hover:text-white disabled:opacity-50"
          >
            <RefreshCw
              size={18}
              className={loading ? "animate-spin" : ""}
            />
          </button>

          {/* Employee Create Ticket */}
          {role === "employee" && (
            <button
              type="button"
              onClick={onCreateTicket}
              disabled={loading}
              className="flex items-center gap-2 rounded-xl bg-violet-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-violet-500 disabled:opacity-50"
            >
              <Plus size={18} />
              Create Ticket
            </button>
          )}

          {/* Separator */}
          <div className="hidden h-9 w-px bg-white/10 sm:block" />

          {/* Profile */}
          <div className="flex items-center gap-3">

            <div
              className={`flex h-11 w-11 items-center justify-center rounded-xl ${currentRole.color}`}
            >
              <RoleIcon size={22} />
            </div>

            <div className="hidden max-w-40 md:block">

              <p className="truncate text-sm font-semibold text-white">
                {profile?.full_name ||
                  user?.email ||
                  "SupportFlow User"}
              </p>

              <p className="mt-1 text-xs capitalize text-gray-500">
                {role || "User"}
              </p>

            </div>

          </div>

        </div>

      </div>

    </header>
  );
}

export default DashboardHeader;
