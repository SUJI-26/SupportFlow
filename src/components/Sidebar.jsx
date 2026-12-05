
import {
  Headphones,
  LayoutDashboard,
  Ticket,
  ChartNoAxesColumn,
  Users,
  LogOut,
  ShieldCheck,
  User,
  X,
} from "lucide-react";

function Sidebar({
  role,
  profile,
  user,
  activePage = "overview",
  onNavigate,
  onLogout,
  isOpen = false,
  onClose,
}) {
  const menuItems = [
    {
      id: "overview",
      label: "Overview",
      icon: LayoutDashboard,
      roles: ["employee", "agent", "admin"],
    },
    {
      id: "tickets",
      label: "Tickets",
      icon: Ticket,
      roles: ["employee", "agent", "admin"],
    },
    {
      id: "analytics",
      label: "Analytics",
      icon: ChartNoAxesColumn,
      roles: ["agent", "admin"],
    },
    {
      id: "users",
      label: "User Management",
      icon: Users,
      roles: ["admin"],
    },
  ];

  const visibleMenuItems = menuItems.filter(
    (item) => item.roles.includes(role)
  );

  const roleConfig = {
    admin: {
      icon: ShieldCheck,
      color: "text-amber-400 bg-amber-500/10",
    },
    agent: {
      icon: Headphones,
      color: "text-violet-400 bg-violet-500/10",
    },
    employee: {
      icon: User,
      color: "text-blue-400 bg-blue-500/10",
    },
  };

  const currentRole =
    roleConfig[role] || roleConfig.employee;

  const RoleIcon = currentRole.icon;

  function handleNavigation(page) {
    onNavigate?.(page);
    onClose?.();
  }

  return (
    <>
      {/* Mobile Overlay */}
      {isOpen && (
        <div
          onClick={onClose}
          className="fixed inset-0 z-40 bg-black/60 lg:hidden"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-white/10 bg-[#11111b] transition-transform duration-300 lg:translate-x-0 ${
          isOpen
            ? "translate-x-0"
            : "-translate-x-full"
        }`}
      >

        {/* Brand */}
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-6">

          <div className="flex items-center gap-3">

            <div className="rounded-xl bg-violet-600 p-3 text-white">
              <Headphones size={24} />
            </div>

            <div>
              <h1 className="text-lg font-bold text-white">
                SupportFlow
              </h1>

              <p className="text-xs text-gray-500">
                IT Service Management
              </p>
            </div>

          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close sidebar"
            className="text-gray-400 lg:hidden"
          >
            <X size={22} />
          </button>

        </div>

        {/* Workspace Navigation */}
        <nav className="flex-1 overflow-y-auto px-4 py-6">

          <p className="mb-4 px-3 text-xs font-semibold tracking-widest text-gray-500">
            WORKSPACE
          </p>

          <div className="space-y-2">

            {visibleMenuItems.map((item) => {
              const Icon = item.icon;
              const isActive =
                activePage === item.id;

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() =>
                    handleNavigation(item.id)
                  }
                  aria-current={
                    isActive ? "page" : undefined
                  }
                  className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm font-medium transition-all ${
                    isActive
                      ? "bg-violet-600/15 text-violet-400"
                      : "text-gray-400 hover:bg-white/5 hover:text-white"
                  }`}
                >

                  <Icon size={20} />

                  {item.label}

                </button>
              );
            })}

          </div>

        </nav>

        {/* User Profile */}
        <div className="border-t border-white/10 p-4">

          <div className="mb-4 flex items-center gap-3 rounded-xl bg-[#09090f] p-3">

            <div
              className={`rounded-xl p-3 ${currentRole.color}`}
            >
              <RoleIcon size={21} />
            </div>

            <div className="min-w-0 flex-1">

              <p className="truncate text-sm font-semibold text-white">
                {profile?.full_name ||
                  user?.email ||
                  "SupportFlow User"}
              </p>

              <p className="mt-1 text-xs capitalize text-gray-400">
                {role || "User"}
              </p>

            </div>

          </div>

          {/* Logout */}
          <button
            type="button"
            onClick={onLogout}
            className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-gray-400 transition hover:bg-red-500/10 hover:text-red-400"
          >

            <LogOut size={19} />

            Logout

          </button>

          <p className="mt-4 text-center text-xs text-gray-600">
            SupportFlow v1.0
          </p>

        </div>

      </aside>
    </>
  );
}

export default Sidebar;
