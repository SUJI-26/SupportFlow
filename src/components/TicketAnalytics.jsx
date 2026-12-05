
import {
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

import {
  ChartPie,
  ChartNoAxesColumn,
  TrendingUp,
  CheckCircle,
} from "lucide-react";

const tooltipStyle = {
  backgroundColor: "#11111b",
  border: "1px solid #30303d",
  borderRadius: "10px",
  color: "#ffffff",
};

function TicketAnalytics({ tickets = [] }) {
  const totalTickets = tickets.length;

  // Ticket status data
  const statusData = [
    {
      name: "Open",
      value: tickets.filter(
        (ticket) => ticket.status === "open"
      ).length,
      color: "#60a5fa",
    },
    {
      name: "In Progress",
      value: tickets.filter(
        (ticket) => ticket.status === "in_progress"
      ).length,
      color: "#fbbf24",
    },
    {
      name: "Resolved",
      value: tickets.filter(
        (ticket) => ticket.status === "resolved"
      ).length,
      color: "#22c55e",
    },
    {
      name: "Closed",
      value: tickets.filter(
        (ticket) => ticket.status === "closed"
      ).length,
      color: "#64748b",
    },
  ];

  // Ticket priority data
  const priorityData = [
    {
      name: "Low",
      value: tickets.filter(
        (ticket) => ticket.priority === "low"
      ).length,
      color: "#22c55e",
    },
    {
      name: "Medium",
      value: tickets.filter(
        (ticket) => ticket.priority === "medium"
      ).length,
      color: "#fbbf24",
    },
    {
      name: "High",
      value: tickets.filter(
        (ticket) => ticket.priority === "high"
      ).length,
      color: "#f97316",
    },
    {
      name: "Critical",
      value: tickets.filter(
        (ticket) => ticket.priority === "critical"
      ).length,
      color: "#ef4444",
    },
  ];

  // Calculate resolution rate
  const completedTickets = tickets.filter(
    (ticket) =>
      ticket.status === "resolved" ||
      ticket.status === "closed"
  ).length;

  const resolutionRate =
    totalTickets > 0
      ? Math.round(
          (completedTickets / totalTickets) * 100
        )
      : 0;

  // Calculate unassigned tickets
  const unassignedTickets = tickets.filter(
    (ticket) => !ticket.assigned_to
  ).length;

  return (
    <section className="space-y-6">

      {/* Section Heading */}
      <div>
        <h3 className="text-xl font-bold text-white">
          Ticket Analytics
        </h3>

        <p className="mt-1 text-sm text-gray-400">
          Insights from your accessible support tickets.
        </p>
      </div>

      {/* Performance Cards */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">

        {/* Resolution Rate */}
        <div className="rounded-2xl border border-white/10 bg-[#11111b] p-5">

          <div className="flex items-center justify-between">

            <p className="text-sm text-gray-400">
              Resolution Rate
            </p>

            <div className="rounded-lg bg-green-500/10 p-2">
              <TrendingUp
                size={20}
                className="text-green-400"
              />
            </div>

          </div>

          <h4 className="mt-4 text-3xl font-bold text-white">
            {resolutionRate}%
          </h4>

          <div className="mt-4 h-2 overflow-hidden rounded-full bg-white/5">

            <div
              className="h-full rounded-full bg-green-500 transition-all duration-500"
              style={{ width: `${resolutionRate}%` }}
            />

          </div>

          <p className="mt-3 text-xs text-gray-500">
            {completedTickets} of {totalTickets} tickets resolved or closed
          </p>

        </div>

        {/* Assignment Overview */}
        <div className="rounded-2xl border border-white/10 bg-[#11111b] p-5">

          <div className="flex items-center justify-between">

            <p className="text-sm text-gray-400">
              Assigned Tickets
            </p>

            <div className="rounded-lg bg-violet-500/10 p-2">
              <CheckCircle
                size={20}
                className="text-violet-400"
              />
            </div>

          </div>

          <h4 className="mt-4 text-3xl font-bold text-white">
            {totalTickets - unassignedTickets}
          </h4>

          <p className="mt-4 text-sm text-gray-400">
            {unassignedTickets} tickets awaiting assignment
          </p>

        </div>

      </div>

      {/* Analytics Charts */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">

        {/* Ticket Status Donut Chart */}
        <div className="min-w-0 rounded-2xl border border-white/10 bg-[#11111b] p-6">

          <div className="mb-5 flex items-center gap-3">

            <div className="rounded-xl bg-violet-500/10 p-3">
              <ChartPie
                size={20}
                className="text-violet-400"
              />
            </div>

            <div>
              <h4 className="font-semibold text-white">
                Ticket Status
              </h4>

              <p className="text-xs text-gray-500">
                Distribution by current status
              </p>
            </div>

          </div>

          {totalTickets === 0 ? (

            <div className="flex h-[260px] items-center justify-center text-sm text-gray-500">
              No ticket data available.
            </div>

          ) : (

            <div className="relative h-[260px]">

              <ResponsiveContainer
                width="100%"
                height="100%"
              >
                <PieChart>
                  <Pie
                    data={statusData.filter(
                      (item) => item.value > 0
                    )}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius="58%"
                    outerRadius="85%"
                    paddingAngle={3}
                    stroke="none"
                  >
                    {statusData
                      .filter((item) => item.value > 0)
                      .map((item) => (
                        <Cell
                          key={item.name}
                          fill={item.color}
                        />
                      ))}
                  </Pie>

                  <Tooltip
                    contentStyle={tooltipStyle}
                    itemStyle={{ color: "#ffffff" }}
                  />

                </PieChart>
              </ResponsiveContainer>

              {/* Donut Center */}
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">

                <span className="text-3xl font-bold text-white">
                  {totalTickets}
                </span>

                <span className="text-xs text-gray-400">
                  Total Tickets
                </span>

              </div>

            </div>

          )}

          {/* Chart Legend */}
          <div className="grid grid-cols-2 gap-3">

            {statusData.map((item) => (
              <div
                key={item.name}
                className="flex items-center gap-2 rounded-lg bg-[#09090f] p-3"
              >
                <span
                  className="h-3 w-3 shrink-0 rounded-full"
                  style={{ backgroundColor: item.color }}
                />

                <span className="flex-1 text-xs text-gray-400">
                  {item.name}
                </span>

                <span className="font-semibold text-white">
                  {item.value}
                </span>

              </div>
            ))}

          </div>

        </div>

        {/* Ticket Priority Bar Chart */}
        <div className="min-w-0 rounded-2xl border border-white/10 bg-[#11111b] p-6">

          <div className="mb-5 flex items-center gap-3">

            <div className="rounded-xl bg-violet-500/10 p-3">
              <ChartNoAxesColumn
                size={20}
                className="text-violet-400"
              />
            </div>

            <div>
              <h4 className="font-semibold text-white">
                Ticket Priority
              </h4>

              <p className="text-xs text-gray-500">
                Workload distribution by priority
              </p>
            </div>

          </div>

          <div className="h-[320px]">

            <ResponsiveContainer
              width="100%"
              height="100%"
            >

              <BarChart
                data={priorityData}
                margin={{
                  top: 15,
                  right: 10,
                  left: -20,
                  bottom: 10,
                }}
              >

                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="#262633"
                  vertical={false}
                />

                <XAxis
                  dataKey="name"
                  tick={{
                    fill: "#9ca3af",
                    fontSize: 12,
                  }}
                  axisLine={false}
                  tickLine={false}
                />

                <YAxis
                  allowDecimals={false}
                  tick={{
                    fill: "#9ca3af",
                    fontSize: 12,
                  }}
                  axisLine={false}
                  tickLine={false}
                />

                <Tooltip
                  contentStyle={tooltipStyle}
                  itemStyle={{ color: "#ffffff" }}
                  cursor={{
                    fill: "rgba(139,92,246,0.08)",
                  }}
                />

                <Bar
                  dataKey="value"
                  name="Tickets"
                  radius={[8, 8, 0, 0]}
                  maxBarSize={55}
                >

                  {priorityData.map((item) => (
                    <Cell
                      key={item.name}
                      fill={item.color}
                    />
                  ))}

                </Bar>

              </BarChart>

            </ResponsiveContainer>

          </div>

        </div>

      </div>

    </section>
  );
}

export default TicketAnalytics;
