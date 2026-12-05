
import { useCallback, useEffect, useState } from "react";
import {
  Users,
  User,
  Headphones,
  ShieldCheck,
  Search,
  RefreshCw,
  Lock,
  Save,
  X,
} from "lucide-react";

import { supabase } from "../lib/supabase";

function UserManagement({ currentUserId, onClose }) {
  const [users, setUsers] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [editedRoles, setEditedRoles] = useState({});
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Fetch all user profiles
  const fetchUsers = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const { data, error } = await supabase
        .from("profiles")
        .select("id, full_name, role, created_at")
        .order("created_at", { ascending: false });

      if (error) throw error;

      setUsers(data || []);
      setEditedRoles({});
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  // Update role using secure RPC
  async function handleRoleUpdate(userId) {
    const newRole = editedRoles[userId];

    if (!newRole || userId === currentUserId) {
      return;
    }

    setSavingId(userId);
    setError("");
    setSuccess("");

    try {
      const { error } = await supabase.rpc(
        "update_user_role",
        {
          target_user_id: userId,
          new_role: newRole,
        }
      );

      if (error) throw error;

      setUsers((previousUsers) =>
        previousUsers.map((user) =>
          user.id === userId
            ? { ...user, role: newRole }
            : user
        )
      );

      setEditedRoles((previousRoles) => {
        const updatedRoles = { ...previousRoles };
        delete updatedRoles[userId];
        return updatedRoles;
      });

      setSuccess("User role updated successfully!");
    } catch (err) {
      setError(err.message);
    } finally {
      setSavingId(null);
    }
  }

  // Search and filter users
  const filteredUsers = users.filter((user) => {
    const search = searchTerm.trim().toLowerCase();

    const matchesSearch =
      (user.full_name || "").toLowerCase().includes(search) ||
      user.role.toLowerCase().includes(search) ||
      user.id.toLowerCase().includes(search);

    const matchesRole =
      roleFilter === "all" ||
      user.role === roleFilter;

    return matchesSearch && matchesRole;
  });

  // User statistics
  const stats = [
    {
      title: "Total Users",
      value: users.length,
      icon: Users,
    },
    {
      title: "Admins",
      value: users.filter((u) => u.role === "admin").length,
      icon: ShieldCheck,
    },
    {
      title: "Agents",
      value: users.filter((u) => u.role === "agent").length,
      icon: Headphones,
    },
    {
      title: "Employees",
      value: users.filter((u) => u.role === "employee").length,
      icon: User,
    },
  ];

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

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="user-management-title"
        className="max-h-[90vh] w-full max-w-5xl overflow-y-auto rounded-2xl border border-white/10 bg-[#11111b] p-6"
      >

        {/* Header */}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">

          <div>
            <h2
              id="user-management-title"
              className="flex items-center gap-3 text-2xl font-bold text-white"
            >
              <Users className="text-violet-400" />
              User Management
            </h2>

            <p className="mt-2 text-sm text-gray-400">
              Manage users and their access roles.
            </p>
          </div>

          <div className="flex items-center gap-3">

            <button
              type="button"
              onClick={fetchUsers}
              disabled={loading || savingId !== null}
              aria-label="Refresh users"
              className="rounded-lg border border-white/10 p-2 hover:bg-white/10 disabled:opacity-50"
            >
              <RefreshCw
                size={20}
                className={loading ? "animate-spin" : ""}
              />
            </button>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close user management"
              className="rounded-lg p-2 text-gray-400 hover:bg-white/10"
            >
              <X size={22} />
            </button>

          </div>
        </div>

        {/* Statistics */}
        <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">

          {stats.map((item) => {
            const Icon = item.icon;

            return (
              <div
                key={item.title}
                className="rounded-xl border border-white/10 bg-[#09090f] p-5"
              >
                <div className="mb-3 flex items-center justify-between">

                  <p className="text-sm text-gray-400">
                    {item.title}
                  </p>

                  <Icon
                    size={20}
                    className="text-violet-400"
                  />
                </div>

                <p className="text-3xl font-bold text-white">
                  {loading ? "—" : item.value}
                </p>
              </div>
            );
          })}

        </div>

        {/* Search and Role Filter */}
        <div className="mb-6 grid gap-3 sm:grid-cols-3">

          <div className="relative sm:col-span-2">

            <Search
              size={18}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500"
            />

            <input
              value={searchTerm}
              onChange={(e) =>
                setSearchTerm(e.target.value)
              }
              placeholder="Search users..."
              aria-label="Search users"
              className="w-full rounded-lg border border-white/10 bg-[#09090f] py-3 pl-11 pr-4 text-sm text-white outline-none focus:border-violet-500"
            />

          </div>

          <select
            value={roleFilter}
            onChange={(e) =>
              setRoleFilter(e.target.value)
            }
            aria-label="Filter users by role"
            className="rounded-lg border border-white/10 bg-[#09090f] px-4 py-3 text-sm text-white outline-none"
          >
            <option value="all">All Roles</option>
            <option value="admin">Admin</option>
            <option value="agent">Agent</option>
            <option value="employee">Employee</option>
          </select>

        </div>

        {/* Error and Success Messages */}
        {error && (
          <p
            role="alert"
            className="mb-4 rounded-lg bg-red-500/10 p-3 text-sm text-red-400"
          >
            {error}
          </p>
        )}

        {success && (
          <p
            role="status"
            className="mb-4 rounded-lg bg-green-500/10 p-3 text-sm text-green-400"
          >
            {success}
          </p>
        )}

        {/* User List */}
        <div className="mb-4 flex justify-between">

          <h3 className="font-semibold text-white">
            All Users
          </h3>

          <p className="text-sm text-gray-400">
            {filteredUsers.length} of {users.length} users
          </p>

        </div>

        {loading ? (
          <p className="py-10 text-center text-gray-400">
            Loading users...
          </p>
        ) : filteredUsers.length === 0 ? (
          <p className="py-10 text-center text-gray-400">
            No matching users found.
          </p>
        ) : (

          <div className="space-y-3">

            {filteredUsers.map((user) => {
              const config =
                roleConfig[user.role] || roleConfig.employee;

              const RoleIcon = config.icon;

              const isProtected =
                user.role === "admin" ||
                user.id === currentUserId;

              const selectedRole =
                editedRoles[user.id] || user.role;

              return (
                <div
                  key={user.id}
                  className="flex flex-col justify-between gap-4 rounded-xl border border-white/10 bg-[#09090f] p-4 md:flex-row md:items-center"
                >

                  {/* User Information */}
                  <div className="flex items-center gap-4">

                    <div
                      className={`rounded-xl p-3 ${config.color}`}
                    >
                      <RoleIcon size={24} />
                    </div>

                    <div>
                      <h4 className="font-semibold text-white">
                        {user.full_name ||
                          `User ${user.id.slice(0, 8)}`}
                      </h4>

                      <p className="mt-1 text-xs text-gray-500">
                        ID: {user.id.slice(0, 8)}...
                      </p>

                      <span
                        className={`mt-2 inline-block rounded-md px-2 py-1 text-xs capitalize ${config.color}`}
                      >
                        {user.role}
                      </span>

                    </div>
                  </div>

                  {/* Role Management */}
                  {isProtected ? (

                    <div className="flex items-center gap-2 text-sm text-gray-500">
                      <Lock size={16} />
                      Protected Account
                    </div>

                  ) : (

                    <div className="flex flex-wrap items-center gap-3">

                      <select
                        value={selectedRole}
                        disabled={savingId !== null}
                        aria-label={`Role for ${user.full_name || user.id}`}
                        onChange={(e) => {
                          setEditedRoles((previous) => ({
                            ...previous,
                            [user.id]: e.target.value,
                          }));

                          setError("");
                          setSuccess("");
                        }}
                        className="rounded-lg border border-white/10 bg-[#11111b] px-4 py-2 text-sm text-white outline-none"
                      >
                        <option value="employee">
                          Employee
                        </option>

                        <option value="agent">
                          Agent
                        </option>
                      </select>

                      <button
                        type="button"
                        onClick={() =>
                          handleRoleUpdate(user.id)
                        }
                        disabled={
                          savingId !== null ||
                          selectedRole === user.role
                        }
                        className="flex items-center gap-2 rounded-lg bg-violet-600 px-4 py-2 text-sm font-semibold text-white hover:bg-violet-500 disabled:cursor-not-allowed disabled:opacity-50"
                      >

                        <Save size={16} />

                        {savingId === user.id
                          ? "Saving..."
                          : "Save Role"}

                      </button>

                    </div>

                  )}

                </div>
              );
            })}

          </div>

        )}

      </div>
    </div>
  );
}

export default UserManagement;
