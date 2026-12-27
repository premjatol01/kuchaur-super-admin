import { useEffect, useState, useMemo } from "react";
import { Link } from "react-router-dom";
import {
  Clock,
  CheckCircle2,
  AlertCircle,
  ChevronRight,
  PhoneCall,
  MapPin,
  LoaderCircle,
} from "lucide-react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts";
import { getSuperAdminAnalytics } from "../../api/analytics.api";

// Custom Tooltip component for Recharts (crisp hairline, no blur)
function CustomChartTooltip({ active, payload, label, prefix = "", suffix = "" }) {
  if (active && payload && payload.length) {
    return (
      <div className="bg-surface border border-theme px-3 py-2.5 rounded-xl shadow-[0_8px_24px_rgba(0,0,0,0.08)] text-xs space-y-1">
        <p className="font-medium text-theme">{label}</p>
        {payload.map((entry, index) => (
          <div key={`item-${index}`} className="flex items-center gap-2">
            <span
              className="w-2 h-2 rounded-full shrink-0"
              style={{ backgroundColor: entry.color || entry.fill }}
            />
            <span className="text-secondary">{entry.name}:</span>
            <span className="font-medium font-mono-tabular text-theme ml-auto">
              {prefix}
              {typeof entry.value === "number"
                ? entry.value.toLocaleString()
                : entry.value}
              {suffix}
            </span>
          </div>
        ))}
      </div>
    );
  }
  return null;
}

export default function DashboardPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [chartMode, setChartMode] = useState("revenue"); // "revenue" | "gmv"

  const fetchAnalytics = async () => {
    setLoading(true);
    setError(null);

    try {
      const res = await getSuperAdminAnalytics();
      if (res?.success) {
        setData(res.data);
      } else {
        setError(res?.message || "Failed to load analytics");
      }
    } catch (err) {
      console.error("Error loading analytics:", err);
      setError(err?.message || "Failed to connect to analytics service");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const kpi = data?.kpi || {
    totalRevenue: 0,
    mrr: 0,
    totalRestaurants: 0,
    activeRestaurants: 0,
    trialRestaurants: 0,
    inactiveRestaurants: 0,
    totalLeads: 0,
    convertedLeads: 0,
    conversionRate: 0,
    totalOrders: 0,
    totalAllOrders: 0,
    totalGmv: 0,
    avgOrderValue: 0,
    todayOrders: 0,
    todayGmv: 0,
    totalTables: 0,
    totalDishes: 0,
    totalDiners: 0,
    totalReviews: 0,
    averageRating: 5.0,
    pendingVerifications: 0,
  };

  const revenueTrends = data?.revenueTrends || [];
  const onboardingTrends = data?.onboardingTrends || [];
  const packageDistribution = data?.packageDistribution || [];
  const leadsFunnel = data?.leadsFunnel || [];
  const orderStatusBreakdown = data?.orderStatusBreakdown || [];
  const cityDistribution = data?.cityDistribution || [];
  const recentTransactions = data?.recentTransactions || [];
  const recentLeads = data?.recentLeads || [];
  const expiringSoon = data?.expiringSoon || [];
  const topRestaurants = data?.topRestaurants || [];

  const totalPackageSubscribers = useMemo(() => {
    return packageDistribution.reduce((acc, curr) => acc + (curr.count || 0), 0);
  }, [packageDistribution]);

  if (loading && !data) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-3">
        <LoaderCircle size={20} strokeWidth={1.5} className="text-primary animate-spin" />
        <p className="text-sm font-medium text-theme">Loading platform overview</p>
        <p className="text-xs text-muted">Fetching live subscriptions, outlets, orders and leads</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-8">
      {error && (
        <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-700 dark:text-red-400 text-xs flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <AlertCircle size={16} strokeWidth={1.5} />
            <span>{error}</span>
          </div>
          <button
            type="button"
            onClick={() => fetchAnalytics()}
            className="font-medium underline cursor-pointer hover:text-red-800"
          >
            Retry
          </button>
        </div>
      )}

      {/* ─── 1. TOP PRIMARY KPI CARDS ─────────────────────────────────── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* KPI 1: Total Subscription Revenue */}
        <div className="bg-surface rounded-2xl border border-theme p-5 shadow-[0_1px_2px_rgba(0,0,0,0.04)] flex flex-col justify-between gap-4">
          <span className="text-xs font-medium text-secondary">
            Subscription revenue
          </span>
          <p className="text-2xl sm:text-[28px] font-medium font-mono-tabular tracking-[-0.02em] leading-none text-theme">
            ₹{kpi.totalRevenue.toLocaleString()}
          </p>
          <div className="flex items-center justify-between pt-3 border-t border-theme-faded text-xs">
            <span className="text-muted">Monthly run-rate</span>
            <span className="font-medium font-mono-tabular text-[#16a34a]">
              ₹{kpi.mrr.toLocaleString()} / mo
            </span>
          </div>
        </div>

        {/* KPI 2: Onboarded Restaurants */}
        <div className="bg-surface rounded-2xl border border-theme p-5 shadow-[0_1px_2px_rgba(0,0,0,0.04)] flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-secondary">
              Onboarded restaurants
            </span>
            <Link
              to="/restaurants"
              className="text-xs text-primary font-medium hover:underline inline-flex items-center gap-0.5"
            >
              <span>Manage</span>
              <ChevronRight size={14} strokeWidth={1.5} />
            </Link>
          </div>
          <p className="text-2xl sm:text-[28px] font-medium font-mono-tabular tracking-[-0.02em] leading-none text-theme">
            {kpi.totalRestaurants.toLocaleString()}
          </p>
          <div className="flex items-center justify-between pt-3 border-t border-theme-faded text-xs gap-2">
            <span className="text-secondary font-mono-tabular">
              {kpi.activeRestaurants} active · {kpi.trialRestaurants} trial
            </span>
            {kpi.inactiveRestaurants > 0 ? (
              <span className="inline-flex items-center gap-1.5 text-amber-700 font-medium font-mono-tabular">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                {kpi.inactiveRestaurants} inactive
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 text-[#16a34a] font-medium">
                <span className="w-1.5 h-1.5 rounded-full bg-[#16a34a]" />
                All active
              </span>
            )}
          </div>
        </div>

        {/* KPI 3: Diner Orders & GMV */}
        <div className="bg-surface rounded-2xl border border-theme p-5 shadow-[0_1px_2px_rgba(0,0,0,0.04)] flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-secondary">
              Diner orders
            </span>
            <span className="text-xs font-medium font-mono-tabular text-secondary">
              ₹{kpi.totalGmv.toLocaleString()} GMV
            </span>
          </div>
          <p className="text-2xl sm:text-[28px] font-medium font-mono-tabular tracking-[-0.02em] leading-none text-theme">
            {kpi.totalOrders.toLocaleString()}
          </p>
          <div className="flex items-center justify-between pt-3 border-t border-theme-faded text-xs">
            <span className="text-muted">Average ticket size</span>
            <span className="font-medium font-mono-tabular text-theme">
              ₹{kpi.avgOrderValue.toLocaleString()}
            </span>
          </div>
        </div>

        {/* KPI 4: B2B Lead Pipeline */}
        <div className="bg-surface rounded-2xl border border-theme p-5 shadow-[0_1px_2px_rgba(0,0,0,0.04)] flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-secondary">
              Lead pipeline
            </span>
            <Link
              to="/leads"
              className="text-xs text-primary font-medium hover:underline inline-flex items-center gap-0.5"
            >
              <span>Pipeline</span>
              <ChevronRight size={14} strokeWidth={1.5} />
            </Link>
          </div>
          <p className="text-2xl sm:text-[28px] font-medium font-mono-tabular tracking-[-0.02em] leading-none text-theme">
            {kpi.totalLeads.toLocaleString()}
          </p>
          <div className="flex items-center justify-between pt-3 border-t border-theme-faded text-xs gap-2">
            <span className="text-secondary font-mono-tabular">
              {kpi.convertedLeads} of {kpi.totalLeads} converted
            </span>
            <span className="font-medium font-mono-tabular text-primary">
              {kpi.conversionRate}% rate
            </span>
          </div>
        </div>
      </div>

      {/* ─── 2. QUIET PLATFORM LEDGER STRIP ───────────────────────────── */}
      <div className="bg-surface rounded-2xl border border-theme grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 divide-y sm:divide-y-0 sm:divide-x divide-theme-faded">
        <div className="px-5 py-3.5">
          <p className="text-xs text-muted">Tables configured</p>
          <p className="text-base font-medium font-mono-tabular text-theme mt-1">
            {kpi.totalTables.toLocaleString()}
          </p>
        </div>

        <div className="px-5 py-3.5">
          <p className="text-xs text-muted">Dishes catalog</p>
          <p className="text-base font-medium font-mono-tabular text-theme mt-1">
            {kpi.totalDishes.toLocaleString()}
          </p>
        </div>

        <div className="px-5 py-3.5">
          <p className="text-xs text-muted">Registered diners</p>
          <p className="text-base font-medium font-mono-tabular text-theme mt-1">
            {kpi.totalDiners.toLocaleString()}
          </p>
        </div>

        <div className="px-5 py-3.5">
          <p className="text-xs text-muted">Average rating</p>
          <p className="text-base font-medium font-mono-tabular text-theme mt-1">
            {kpi.averageRating} / 5 ({kpi.totalReviews.toLocaleString()})
          </p>
        </div>

        <div className="px-5 py-3.5 col-span-2 sm:col-span-1">
          <p className="text-xs text-muted">Pending verifications</p>
          <p className="text-base font-medium font-mono-tabular text-theme mt-1 flex items-center gap-2">
            <span>{kpi.pendingVerifications.toLocaleString()}</span>
            {kpi.pendingVerifications > 0 && (
              <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
            )}
          </p>
        </div>
      </div>

      {/* ─── 3. PRIMARY FINANCIAL & DISTRIBUTION CHARTS (THE MOMENT) ──── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Chart 1: Financial Trajectory (2 Columns) */}
        <div className="lg:col-span-2 bg-surface rounded-2xl border border-theme p-5 shadow-[0_1px_2px_rgba(0,0,0,0.04)] flex flex-col justify-between">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
            <div>
              <h2 className="text-base font-medium text-theme">
                {chartMode === "revenue"
                  ? "Monthly subscription revenue"
                  : "Monthly restaurant dining GMV"}
              </h2>
              <p className="text-xs text-secondary mt-0.5">
                {chartMode === "revenue"
                  ? "Collected subscription fees across the last 6 months"
                  : "Total diner dining order volume across all outlets"}
              </p>
            </div>

            {/* Toggle Mode */}
            <div className="flex items-center gap-1 bg-surface-raised p-1 rounded-lg border border-theme text-xs font-medium self-start sm:self-auto">
              <button
                type="button"
                onClick={() => setChartMode("revenue")}
                className={`px-3 py-1 rounded-md transition-colors duration-150 cursor-pointer ${
                  chartMode === "revenue"
                    ? "bg-surface text-theme shadow-xs"
                    : "text-secondary hover:text-theme"
                }`}
              >
                Subscriptions
              </button>
              <button
                type="button"
                onClick={() => setChartMode("gmv")}
                className={`px-3 py-1 rounded-md transition-colors duration-150 cursor-pointer ${
                  chartMode === "gmv"
                    ? "bg-surface text-theme shadow-xs"
                    : "text-secondary hover:text-theme"
                }`}
              >
                Diner GMV
              </button>
            </div>
          </div>

          <div className="h-[280px] w-full pt-1">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={revenueTrends} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                <defs>
                  <linearGradient id="financialGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop
                      offset="5%"
                      stopColor={chartMode === "revenue" ? "#d9480f" : "#16a34a"}
                      stopOpacity={0.22}
                    />
                    <stop
                      offset="95%"
                      stopColor={chartMode === "revenue" ? "#d9480f" : "#16a34a"}
                      stopOpacity={0.0}
                    />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--color-border)" />
                <XAxis
                  dataKey="month"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 11, fill: "var(--color-text-muted)" }}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(val) => `₹${val >= 1000 ? `${(val / 1000).toFixed(0)}k` : val}`}
                  tick={{ fontSize: 11, fill: "var(--color-text-muted)" }}
                />
                <Tooltip
                  content={
                    <CustomChartTooltip
                      prefix="₹"
                      suffix={chartMode === "gmv" ? " GMV" : " fees"}
                    />
                  }
                />
                <Area
                  type="monotone"
                  dataKey={chartMode === "revenue" ? "revenue" : "gmv"}
                  name={chartMode === "revenue" ? "Subscription fees" : "Diner GMV"}
                  stroke={chartMode === "revenue" ? "#d9480f" : "#16a34a"}
                  strokeWidth={2}
                  fillOpacity={1}
                  fill="url(#financialGradient)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 2: Package Distribution Donut (1 Column) */}
        <div className="bg-surface rounded-2xl border border-theme p-5 shadow-[0_1px_2px_rgba(0,0,0,0.04)] flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-base font-medium text-theme">
                Plan distribution
              </h2>
              <Link to="/packages" className="text-xs text-primary font-medium hover:underline">
                Packages →
              </Link>
            </div>
            <p className="text-xs text-secondary mt-0.5">
              Active subscriptions grouped by tier
            </p>
          </div>

          <div className="h-[212px] w-full relative my-auto">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={packageDistribution}
                  cx="50%"
                  cy="50%"
                  innerRadius={56}
                  outerRadius={80}
                  paddingAngle={3}
                  dataKey="count"
                >
                  {packageDistribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip content={<CustomChartTooltip suffix=" subscribers" />} />
              </PieChart>
            </ResponsiveContainer>
            {/* Center Counter */}
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <span className="text-2xl font-medium font-mono-tabular text-theme">
                {totalPackageSubscribers}
              </span>
              <span className="text-xs text-muted">Subscribers</span>
            </div>
          </div>

          {/* Legend */}
          <div className="grid grid-cols-2 gap-2 pt-3 border-t border-theme-faded text-xs">
            {packageDistribution.map((item) => (
              <div key={item.name} className="flex items-center gap-2 min-w-0">
                <span
                  className="w-2 h-2 rounded-full shrink-0"
                  style={{ backgroundColor: item.color }}
                />
                <span className="text-secondary truncate">{item.name}</span>
                <span className="font-medium font-mono-tabular text-theme ml-auto">
                  {item.count}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ─── 4. SECONDARY CHARTS: ONBOARDING VELOCITY & LEADS FUNNEL ──── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Chart 3: Onboarding Velocity */}
        <div className="bg-surface rounded-2xl border border-theme p-5 shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
          <div className="mb-4">
            <h2 className="text-base font-medium text-theme">
              Onboarding velocity
            </h2>
            <p className="text-xs text-secondary mt-0.5">
              Monthly prospect inquiries vs onboarded restaurants
            </p>
          </div>

          <div className="h-[248px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={onboardingTrends} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--color-border)" />
                <XAxis
                  dataKey="month"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 11, fill: "var(--color-text-muted)" }}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 11, fill: "var(--color-text-muted)" }}
                />
                <Tooltip content={<CustomChartTooltip />} />
                <Legend
                  verticalAlign="top"
                  align="right"
                  iconType="circle"
                  wrapperStyle={{ fontSize: 11, paddingBottom: 10 }}
                />
                <Bar
                  dataKey="leads"
                  name="Leads received"
                  fill="#a89f93"
                  radius={[4, 4, 0, 0]}
                  maxBarSize={24}
                />
                <Bar
                  dataKey="restaurants"
                  name="Restaurants onboarded"
                  fill="#d9480f"
                  radius={[4, 4, 0, 0]}
                  maxBarSize={24}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 4: Lead Pipeline Funnel */}
        <div className="bg-surface rounded-2xl border border-theme p-5 shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
          <div className="flex items-center justify-between gap-2 mb-4">
            <div>
              <h2 className="text-base font-medium text-theme">
                Prospect funnel
              </h2>
              <p className="text-xs text-secondary mt-0.5">
                Distribution of prospective outlets by stage
              </p>
            </div>
            <Link
              to="/leads"
              className="text-xs font-medium text-primary hover:underline inline-flex items-center gap-0.5"
            >
              <span>Manage leads</span>
              <ChevronRight size={14} strokeWidth={1.5} />
            </Link>
          </div>

          <div className="h-[248px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={leadsFunnel}
                layout="vertical"
                margin={{ top: 5, right: 20, left: 20, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="var(--color-border)" />
                <XAxis
                  type="number"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 11, fill: "var(--color-text-muted)" }}
                />
                <YAxis
                  dataKey="stage"
                  type="category"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 11, fill: "var(--color-text-secondary)" }}
                />
                <Tooltip content={<CustomChartTooltip suffix=" leads" />} />
                <Bar dataKey="count" name="Leads in stage" radius={[0, 4, 4, 0]} maxBarSize={18}>
                  {leadsFunnel.map((entry, index) => (
                    <Cell key={`funnel-cell-${index}`} fill={entry.fill || "#d9480f"} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* ─── 5. TOP RESTAURANTS & RECENT LEADS ─────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Table 1: Top Performing Restaurants */}
        <div className="bg-surface rounded-2xl border border-theme overflow-hidden shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
          <div className="px-5 py-4 border-b border-theme flex items-center justify-between gap-2">
            <div>
              <h3 className="font-medium text-sm text-theme">
                Top performing restaurants
              </h3>
              <p className="text-xs text-muted mt-0.5">
                Ranked by cumulative dining orders and GMV
              </p>
            </div>
            <Link
              to="/restaurants"
              className="text-xs font-medium text-primary hover:underline inline-flex items-center gap-0.5 shrink-0"
            >
              <span>View all</span>
              <ChevronRight size={14} strokeWidth={1.5} />
            </Link>
          </div>

          <div className="divide-y divide-theme-faded">
            {topRestaurants.length === 0 ? (
              <div className="p-8 text-center text-muted text-xs">
                No onboarded restaurants found
              </div>
            ) : (
              topRestaurants.map((r) => (
                <div
                  key={r._id}
                  className="px-5 py-3 flex items-center justify-between gap-3 hover:bg-surface-raised/45 transition-colors duration-150"
                >
                  <div className="min-w-0">
                    <p className="font-medium text-sm text-theme truncate">{r.name}</p>
                    <p className="text-xs text-muted truncate mt-0.5 flex items-center gap-2">
                      <span className="text-secondary">{r.plan}</span>
                      <span>·</span>
                      <span className="inline-flex items-center gap-1">
                        <MapPin size={12} strokeWidth={1.5} />
                        {r.city}
                      </span>
                      <span>·</span>
                      <span className="font-mono-tabular">{r.tableCount} tables</span>
                    </p>
                  </div>

                  <div className="text-right shrink-0">
                    <p className="font-medium font-mono-tabular text-xs text-theme">
                      ₹{r.totalGmv.toLocaleString()}{" "}
                      <span className="text-muted font-normal">({r.totalOrders})</span>
                    </p>
                    <span className="inline-flex items-center gap-1.5 text-xs text-secondary mt-1">
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${
                          r.status === "active" ? "bg-[#16a34a]" : "bg-[#dc2626]"
                        }`}
                      />
                      <span className="capitalize">{r.status}</span>
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Table 2: Recent Prospective Leads */}
        <div className="bg-surface rounded-2xl border border-theme overflow-hidden shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
          <div className="px-5 py-4 border-b border-theme flex items-center justify-between gap-2">
            <div>
              <h3 className="font-medium text-sm text-theme">
                Recent prospective leads
              </h3>
              <p className="text-xs text-muted mt-0.5">
                Latest restaurant owners requesting onboarding
              </p>
            </div>
            <Link
              to="/leads"
              className="text-xs font-medium text-primary hover:underline inline-flex items-center gap-0.5 shrink-0"
            >
              <span>View all</span>
              <ChevronRight size={14} strokeWidth={1.5} />
            </Link>
          </div>

          <div className="divide-y divide-theme-faded">
            {recentLeads.length === 0 ? (
              <div className="p-8 text-center text-muted text-xs">
                No prospective leads found
              </div>
            ) : (
              recentLeads.map((lead) => (
                <div
                  key={lead._id}
                  className="px-5 py-3 flex items-center justify-between gap-3 hover:bg-surface-raised/45 transition-colors duration-150"
                >
                  <div className="min-w-0">
                    <p className="font-medium text-sm text-theme truncate">
                      {lead.restaurantName}
                    </p>
                    <p className="text-xs text-muted truncate mt-0.5">
                      {lead.contactPerson || "Owner"} · {lead.city}
                    </p>
                  </div>

                  <div className="text-right shrink-0 flex items-center gap-2.5">
                    <span className="text-xs font-medium px-2.5 py-0.5 rounded-md bg-surface-raised border border-theme text-secondary capitalize">
                      {lead.stage}
                    </span>
                    {lead.phone && (
                      <a
                        href={`tel:${lead.phone}`}
                        className="w-7 h-7 rounded-lg border border-theme bg-surface hover:bg-surface-raised text-secondary hover:text-primary flex items-center justify-center transition-colors duration-150"
                        title={`Call ${lead.phone}`}
                        aria-label={`Call ${lead.phone}`}
                      >
                        <PhoneCall size={14} strokeWidth={1.5} />
                      </a>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* ─── 6. EXPIRING SUBSCRIPTIONS & RECENT INVOICES ──────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Table 3: Expiring Soon */}
        <div className="bg-surface rounded-2xl border border-theme overflow-hidden shadow-[0_1px_2px_rgba(0,0,0,0.04)] flex flex-col">
          <div className="px-5 py-4 border-b border-theme flex items-center justify-between gap-2">
            <div>
              <h3 className="font-medium text-sm text-theme">
                Expiring in 30 days
              </h3>
              <p className="text-xs text-muted mt-0.5">
                Accounts scheduled for renewal outreach
              </p>
            </div>
            <Link
              to="/subscriptions"
              className="text-xs font-medium text-primary hover:underline inline-flex items-center gap-0.5 shrink-0"
            >
              <span>Renewals</span>
              <ChevronRight size={14} strokeWidth={1.5} />
            </Link>
          </div>

          <div className="divide-y divide-theme-faded flex-1">
            {expiringSoon.length === 0 ? (
              <div className="p-8 text-center text-muted text-xs">
                <CheckCircle2 size={20} strokeWidth={1.5} className="mx-auto text-[#16a34a] mb-2" />
                No subscriptions expiring in the next 30 days
              </div>
            ) : (
              expiringSoon.map((sub) => (
                <div
                  key={sub._id}
                  className="px-5 py-3 flex items-center justify-between gap-3 hover:bg-surface-raised/45 transition-colors duration-150"
                >
                  <div className="min-w-0">
                    <p className="font-medium text-sm text-theme truncate">
                      {sub.restaurantName}
                    </p>
                    <p className="text-xs text-muted font-mono-tabular truncate mt-0.5">
                      {sub.packageName} · ₹{sub.price}
                    </p>
                  </div>

                  <div className="text-right shrink-0">
                    <span className="inline-flex items-center gap-1.5 text-xs font-medium font-mono-tabular text-theme">
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${
                          sub.daysLeft <= 3 ? "bg-[#dc2626]" : "bg-amber-500"
                        }`}
                      />
                      <span>
                        {sub.daysLeft <= 0 ? "Expires today" : `${sub.daysLeft} days left`}
                      </span>
                    </span>
                    <p className="text-xs text-muted font-mono-tabular mt-0.5">
                      {new Date(sub.endDate).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Table 4: Recent Subscription Transactions & Payments */}
        <div className="bg-surface rounded-2xl border border-theme overflow-hidden shadow-[0_1px_2px_rgba(0,0,0,0.04)] flex flex-col">
          <div className="px-5 py-4 border-b border-theme flex items-center justify-between gap-2">
            <div>
              <h3 className="font-medium text-sm text-theme">
                Recent invoices and renewals
              </h3>
              <p className="text-xs text-muted mt-0.5">
                Latest payment proofs and subscription activations
              </p>
            </div>
            <Link
              to="/subscriptions"
              className="text-xs font-medium text-primary hover:underline inline-flex items-center gap-0.5 shrink-0"
            >
              <span>View all</span>
              <ChevronRight size={14} strokeWidth={1.5} />
            </Link>
          </div>

          <div className="divide-y divide-theme-faded flex-1">
            {recentTransactions.length === 0 ? (
              <div className="p-8 text-center text-muted text-xs">
                <Clock size={20} strokeWidth={1.5} className="mx-auto text-muted mb-2" />
                No renewal requests or pending invoices
              </div>
            ) : (
              recentTransactions.map((tx) => (
                <div
                  key={tx._id}
                  className="px-5 py-3 flex items-center justify-between gap-3 hover:bg-surface-raised/45 transition-colors duration-150"
                >
                  <div className="min-w-0">
                    <p className="font-medium text-sm text-theme truncate">
                      {tx.restaurantName}
                    </p>
                    <p className="text-xs text-muted font-mono-tabular truncate mt-0.5">
                      {tx.planName} · {tx.transactionRef || "Direct"}
                    </p>
                  </div>

                  <div className="text-right shrink-0">
                    <p className="font-medium font-mono-tabular text-xs text-theme">
                      ₹{(Number(tx.amount) || 0).toLocaleString()}
                    </p>
                    <span className="inline-flex items-center gap-1.5 text-xs text-secondary mt-1">
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${
                          ["confirmed", "approved"].includes(tx.status)
                            ? "bg-[#16a34a]"
                            : tx.status === "rejected"
                            ? "bg-[#dc2626]"
                            : "bg-amber-500"
                        }`}
                      />
                      <span className="capitalize">{tx.status}</span>
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
