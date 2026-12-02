import { useEffect, useState, useMemo } from "react";
import { Link } from "react-router-dom";
import {
  TrendingUp,
  IndianRupee,
  Building2,
  Users,
  ShoppingBag,
  Clock,
  ArrowUpRight,
  CheckCircle2,
  AlertCircle,
  Plus,
  ChevronRight,
  ShieldCheck,
  Sparkles,
  PhoneCall,
  Activity,
  UtensilsCrossed,
  Layers,
  Star,
  MapPin,
  Calendar,
  CreditCard,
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
import { formatDistanceToNow } from "date-fns";
import { getSuperAdminAnalytics } from "../../api/analytics.api";

// Custom Tooltip component for Recharts
function CustomChartTooltip({ active, payload, label, prefix = "", suffix = "" }) {
  if (active && payload && payload.length) {
    return (
      <div className="bg-surface border border-theme p-3 rounded-xl shadow-xl text-xs space-y-1.5 backdrop-blur-md">
        <p className="font-bold text-theme">{label}</p>
        {payload.map((entry, index) => (
          <div key={`item-${index}`} className="flex items-center gap-2">
            <span
              className="w-2.5 h-2.5 rounded-full shrink-0"
              style={{ backgroundColor: entry.color || entry.fill }}
            />
            <span className="text-secondary">{entry.name}:</span>
            <span className="font-semibold text-theme">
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
      <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-4">
        <div className="w-12 h-12 rounded-2xl bg-primary/10 text-primary flex items-center justify-center animate-spin">
          <Activity size={24} />
        </div>
        <p className="text-sm font-semibold text-theme">Gathering live platform analytics...</p>
        <p className="text-xs text-secondary">Querying real subscriptions, restaurants, orders & leads from database</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-12">
      {error && (
        <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-600 text-xs flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AlertCircle size={16} />
            <span>{error}</span>
          </div>
          <button
            onClick={() => fetchAnalytics()}
            className="underline font-bold cursor-pointer hover:text-red-700"
          >
            Retry
          </button>
        </div>
      )}

      {/* ─── 1. TOP PRIMARY KPI CARDS ─────────────────────────────────── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* KPI 1: Total Platform Revenue & MRR */}
        <div className="bg-surface rounded-2xl border border-theme p-4.5 shadow-xs relative overflow-hidden group hover:border-primary/40 transition-colors">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-secondary uppercase tracking-wider">
              Total Subscription Revenue
            </span>
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-600 flex items-center justify-center">
              <IndianRupee size={20} />
            </div>
          </div>
          <div className="mt-3">
            <p className="text-2xl font-black text-theme tracking-tight">
              ₹{kpi.totalRevenue.toLocaleString()}
            </p>
            <div className="flex items-center justify-between mt-2 pt-2 border-t border-theme/60 text-xs">
              <span className="text-secondary font-medium">Monthly Run-rate:</span>
              <span className="font-bold text-emerald-600">
                ₹{kpi.mrr.toLocaleString()} / mo
              </span>
            </div>
          </div>
        </div>

        {/* KPI 2: Onboarded Restaurants */}
        <div className="bg-surface rounded-2xl border border-theme p-4.5 shadow-xs relative overflow-hidden group hover:border-primary/40 transition-colors">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-secondary uppercase tracking-wider">
              Onboarded Restaurants
            </span>
            <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
              <Building2 size={20} />
            </div>
          </div>
          <div className="mt-3">
            <div className="flex items-baseline justify-between">
              <p className="text-2xl font-black text-theme tracking-tight">
                {kpi.totalRestaurants}
              </p>
              <Link
                to="/restaurants"
                className="text-xs text-primary font-bold hover:underline flex items-center gap-0.5"
              >
                Manage <ChevronRight size={14} />
              </Link>
            </div>
            <div className="flex items-center justify-between mt-2 pt-2 border-t border-theme/60 text-xs">
              <span className="text-secondary">
                <strong className="text-theme font-bold">{kpi.activeRestaurants}</strong> Active •{" "}
                <strong className="text-sky-600 font-bold">{kpi.trialRestaurants}</strong> Trial
              </span>
              {kpi.inactiveRestaurants > 0 ? (
                <span className="text-xs font-semibold text-amber-600">
                  {kpi.inactiveRestaurants} Inactive
                </span>
              ) : (
                <span className="text-[10px] font-extrabold uppercase px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-600">
                  100% Operational
                </span>
              )}
            </div>
          </div>
        </div>

        {/* KPI 3: Diner Ecosystem Volume & Orders */}
        <div className="bg-surface rounded-2xl border border-theme p-4.5 shadow-xs relative overflow-hidden group hover:border-primary/40 transition-colors">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-secondary uppercase tracking-wider">
              Diner Orders & GMV
            </span>
            <div className="w-10 h-10 rounded-xl bg-blue-500/10 text-blue-600 flex items-center justify-center">
              <ShoppingBag size={20} />
            </div>
          </div>
          <div className="mt-3">
            <div className="flex items-baseline justify-between">
              <p className="text-2xl font-black text-theme tracking-tight">
                {kpi.totalOrders.toLocaleString()} Orders
              </p>
              <span className="text-xs font-bold text-blue-600">
                ₹{kpi.totalGmv.toLocaleString()} GMV
              </span>
            </div>
            <div className="flex items-center justify-between mt-2 pt-2 border-t border-theme/60 text-xs">
              <span className="text-secondary font-medium">Avg Ticket Size:</span>
              <span className="font-bold text-theme">₹{kpi.avgOrderValue}</span>
            </div>
          </div>
        </div>

        {/* KPI 4: Lead Inquiries & Conversion */}
        <div className="bg-surface rounded-2xl border border-theme p-4.5 shadow-xs relative overflow-hidden group hover:border-primary/40 transition-colors">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-secondary uppercase tracking-wider">
              B2B Lead Pipeline
            </span>
            <div className="w-10 h-10 rounded-xl bg-purple-500/10 text-purple-600 flex items-center justify-center">
              <Users size={20} />
            </div>
          </div>
          <div className="mt-3">
            <div className="flex items-baseline justify-between">
              <p className="text-2xl font-black text-theme tracking-tight">
                {kpi.totalLeads} Leads
              </p>
              <span className="text-xs font-bold text-purple-600">
                {kpi.conversionRate}% Converted
              </span>
            </div>
            <div className="flex items-center justify-between mt-2 pt-2 border-t border-theme/60 text-xs">
              <span className="text-secondary">
                {kpi.convertedLeads} converted of {kpi.totalLeads} prospects
              </span>
              <Link to="/leads" className="text-primary font-semibold hover:underline">
                View Pipeline →
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* ─── 2. SECONDARY ECOSYSTEM STATS STRIP ───────────────────────── */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        <div className="bg-surface rounded-xl border border-theme p-3 flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0">
            <Layers size={16} />
          </div>
          <div className="min-w-0">
            <p className="text-[10px] text-secondary font-semibold uppercase truncate">Platform Tables</p>
            <p className="text-base font-bold text-theme">{kpi.totalTables} Tables</p>
          </div>
        </div>

        <div className="bg-surface rounded-xl border border-theme p-3 flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-amber-500/10 text-amber-600 flex items-center justify-center shrink-0">
            <UtensilsCrossed size={16} />
          </div>
          <div className="min-w-0">
            <p className="text-[10px] text-secondary font-semibold uppercase truncate">Dishes Catalog</p>
            <p className="text-base font-bold text-theme">{kpi.totalDishes} Items</p>
          </div>
        </div>

        <div className="bg-surface rounded-xl border border-theme p-3 flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-sky-500/10 text-sky-600 flex items-center justify-center shrink-0">
            <Users size={16} />
          </div>
          <div className="min-w-0">
            <p className="text-[10px] text-secondary font-semibold uppercase truncate">Registered Diners</p>
            <p className="text-base font-bold text-theme">{kpi.totalDiners} Diners</p>
          </div>
        </div>

        <div className="bg-surface rounded-xl border border-theme p-3 flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-emerald-500/10 text-emerald-600 flex items-center justify-center shrink-0">
            <Star size={16} />
          </div>
          <div className="min-w-0">
            <p className="text-[10px] text-secondary font-semibold uppercase truncate">Diner Satisfaction</p>
            <p className="text-base font-bold text-theme">{kpi.averageRating} ★ ({kpi.totalReviews})</p>
          </div>
        </div>

        <div className="bg-surface rounded-xl border border-theme p-3 flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-rose-500/10 text-rose-600 flex items-center justify-center shrink-0">
            <CreditCard size={16} />
          </div>
          <div className="min-w-0">
            <p className="text-[10px] text-secondary font-semibold uppercase truncate">Pending Invoices</p>
            <p className="text-base font-bold text-theme">
              {kpi.pendingVerifications} Pending
            </p>
          </div>
        </div>
      </div>

      {/* ─── 3. PRIMARY FINANCIAL & DISTRIBUTION CHARTS ───────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Chart 1: Financial & Trajectory Curve (2 Columns) */}
        <div className="lg:col-span-2 bg-surface rounded-2xl border border-theme p-5 shadow-xs flex flex-col justify-between">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
            <div>
              <h2 className="text-base font-bold text-theme flex items-center gap-2">
                <TrendingUp size={18} className="text-emerald-600" />
                <span>
                  {chartMode === "revenue"
                    ? "Monthly Subscription Revenue Trajectory"
                    : "Monthly Restaurant Dining GMV Trajectory"}
                </span>
              </h2>
              <p className="text-xs text-secondary mt-0.5">
                {chartMode === "revenue"
                  ? "Realized subscription fees collected across the past 6 months (₹)"
                  : "Total diner dining order volume processed across all restaurants (₹)"}
              </p>
            </div>

            {/* Toggle Mode */}
            <div className="flex items-center gap-1 bg-surface-secondary/60 p-1 rounded-xl border border-theme text-xs font-semibold">
              <button
                onClick={() => setChartMode("revenue")}
                className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                  chartMode === "revenue"
                    ? "bg-primary text-white shadow-xs"
                    : "text-secondary hover:text-theme"
                }`}
              >
                Platform Subscriptions
              </button>
              <button
                onClick={() => setChartMode("gmv")}
                className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                  chartMode === "gmv"
                    ? "bg-primary text-white shadow-xs"
                    : "text-secondary hover:text-theme"
                }`}
              >
                Diner GMV
              </button>
            </div>
          </div>

          <div className="h-[280px] w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={revenueTrends} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                <defs>
                  <linearGradient id="financialGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop
                      offset="5%"
                      stopColor={chartMode === "revenue" ? "#10b981" : "#3b82f6"}
                      stopOpacity={0.4}
                    />
                    <stop
                      offset="95%"
                      stopColor={chartMode === "revenue" ? "#10b981" : "#3b82f6"}
                      stopOpacity={0.0}
                    />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} opacity={0.15} />
                <XAxis
                  dataKey="month"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 11, fill: "var(--color-text-secondary, #786154)" }}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(val) => `₹${val >= 1000 ? `${(val / 1000).toFixed(0)}k` : val}`}
                  tick={{ fontSize: 11, fill: "var(--color-text-secondary, #786154)" }}
                />
                <Tooltip
                  content={
                    <CustomChartTooltip
                      prefix="₹"
                      suffix={chartMode === "gmv" ? " GMV" : " Fees"}
                    />
                  }
                />
                <Area
                  type="monotone"
                  dataKey={chartMode === "revenue" ? "revenue" : "gmv"}
                  name={chartMode === "revenue" ? "Subscription Revenue" : "Diner GMV"}
                  stroke={chartMode === "revenue" ? "#10b981" : "#3b82f6"}
                  strokeWidth={3}
                  fillOpacity={1}
                  fill="url(#financialGradient)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 2: Package Distribution Donut (1 Column) */}
        <div className="bg-surface rounded-2xl border border-theme p-5 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-theme flex items-center gap-2">
                <ShieldCheck size={18} className="text-primary" />
                <span>Package Subscriptions</span>
              </h2>
              <Link to="/packages" className="text-xs text-primary font-bold hover:underline">
                Packages →
              </Link>
            </div>
            <p className="text-xs text-secondary mt-0.5">
              Live active subscriptions grouped by package tier
            </p>
          </div>

          <div className="h-[210px] w-full relative my-auto">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={packageDistribution}
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={80}
                  paddingAngle={4}
                  dataKey="count"
                >
                  {packageDistribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip content={<CustomChartTooltip suffix=" Subscriptions" />} />
              </PieChart>
            </ResponsiveContainer>
            {/* Center Counter */}
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <span className="text-2xl font-black text-theme">{totalPackageSubscribers}</span>
              <span className="text-[10px] text-secondary font-bold uppercase">Subscribers</span>
            </div>
          </div>

          {/* Dynamic Legends */}
          <div className="grid grid-cols-2 gap-2 pt-2 border-t border-theme/60 text-xs">
            {packageDistribution.map((item) => (
              <div key={item.name} className="flex items-center gap-2">
                <span
                  className="w-2.5 h-2.5 rounded-full shrink-0"
                  style={{ backgroundColor: item.color }}
                />
                <span className="text-secondary truncate">{item.name}:</span>
                <span className="font-bold text-theme ml-auto">{item.count}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ─── 4. SECONDARY CHARTS: ONBOARDING VELOCITY & LEADS FUNNEL ──── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Chart 3: Onboarding Velocity */}
        <div className="bg-surface rounded-2xl border border-theme p-5 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-bold text-theme flex items-center gap-2">
                <Building2 size={18} className="text-blue-600" />
                <span>Onboarding & Lead Acquisition Velocity</span>
              </h2>
              <p className="text-xs text-secondary mt-0.5">
                Monthly comparison between new prospect inquiries and onboarded restaurants
              </p>
            </div>
          </div>

          <div className="h-[250px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={onboardingTrends} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} opacity={0.15} />
                <XAxis
                  dataKey="month"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 11, fill: "var(--color-text-secondary, #786154)" }}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 11, fill: "var(--color-text-secondary, #786154)" }}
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
                  name="Leads Received"
                  fill="#94a3b8"
                  radius={[4, 4, 0, 0]}
                  maxBarSize={28}
                />
                <Bar
                  dataKey="restaurants"
                  name="Restaurants Onboarded"
                  fill="#d9480f"
                  radius={[4, 4, 0, 0]}
                  maxBarSize={28}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 4: Lead Pipeline Funnel */}
        <div className="bg-surface rounded-2xl border border-theme p-5 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-bold text-theme flex items-center gap-2">
                <Activity size={18} className="text-purple-600" />
                <span>Prospect Conversion Funnel</span>
              </h2>
              <p className="text-xs text-secondary mt-0.5">
                Distribution of prospective restaurants across sales stages
              </p>
            </div>
            <Link
              to="/leads"
              className="text-xs font-semibold text-primary hover:underline flex items-center gap-0.5"
            >
              <span>Manage Leads</span>
              <ChevronRight size={14} />
            </Link>
          </div>

          <div className="h-[250px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={leadsFunnel}
                layout="vertical"
                margin={{ top: 5, right: 20, left: 20, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" horizontal={false} opacity={0.15} />
                <XAxis type="number" axisLine={false} tickLine={false} tick={{ fontSize: 11 }} />
                <YAxis
                  dataKey="stage"
                  type="category"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 11, fill: "var(--color-text-secondary, #786154)" }}
                />
                <Tooltip content={<CustomChartTooltip suffix=" Leads" />} />
                <Bar dataKey="count" name="Leads in Stage" radius={[0, 6, 6, 0]} maxBarSize={20}>
                  {leadsFunnel.map((entry, index) => (
                    <Cell key={`funnel-cell-${index}`} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* ─── 5. TOP RESTAURANTS & RECENT LEADS (REAL DB DATA) ─────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Table 1: Top Performing Restaurants */}
        <div className="bg-surface rounded-2xl border border-theme overflow-hidden shadow-xs">
          <div className="p-4 border-b border-theme flex items-center justify-between bg-surface-secondary/30">
            <div>
              <h3 className="font-bold text-sm text-theme flex items-center gap-2">
                <Building2 size={16} className="text-blue-600" />
                <span>Top Performing Restaurants</span>
              </h3>
              <p className="text-[11px] text-secondary">
                Ranked by cumulative dining orders and gross merchandise value
              </p>
            </div>
            <Link
              to="/restaurants"
              className="text-xs font-semibold text-primary hover:underline flex items-center gap-0.5"
            >
              <span>View All</span>
              <ChevronRight size={14} />
            </Link>
          </div>

          <div className="divide-y divide-theme/60">
            {topRestaurants.length === 0 ? (
              <div className="p-8 text-center text-secondary text-xs">
                No onboarded restaurants found in database.
              </div>
            ) : (
              topRestaurants.map((r) => (
                <div
                  key={r._id}
                  className="p-3.5 flex items-center justify-between gap-3 hover:bg-surface-secondary/40 transition-colors"
                >
                  <div className="min-w-0">
                    <p className="font-bold text-xs text-theme truncate">{r.name}</p>
                    <p className="text-[11px] text-secondary truncate mt-0.5 flex items-center gap-2">
                      <span className="font-semibold text-primary">{r.plan}</span>
                      <span>•</span>
                      <span className="flex items-center gap-1">
                        <MapPin size={11} /> {r.city}
                      </span>
                      <span>•</span>
                      <span>{r.tableCount} Tables</span>
                    </p>
                  </div>

                  <div className="text-right shrink-0">
                    <p className="font-bold text-xs text-theme">
                      ₹{r.totalGmv.toLocaleString()} <span className="text-[10px] text-secondary font-normal">({r.totalOrders} ord)</span>
                    </p>
                    <span
                      className={`inline-block text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full mt-0.5 ${
                        r.status === "active"
                          ? "bg-emerald-500/10 text-emerald-600 border border-emerald-500/20"
                          : "bg-red-500/10 text-red-600 border border-red-500/20"
                      }`}
                    >
                      {r.status}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Table 2: Newest Inbound Leads */}
        <div className="bg-surface rounded-2xl border border-theme overflow-hidden shadow-xs">
          <div className="p-4 border-b border-theme flex items-center justify-between bg-surface-secondary/30">
            <div>
              <h3 className="font-bold text-sm text-theme flex items-center gap-2">
                <Sparkles size={16} className="text-purple-600" />
                <span>Recent Prospective Leads</span>
              </h3>
              <p className="text-[11px] text-secondary">
                Latest restaurant owners requesting platform onboarding
              </p>
            </div>
            <Link
              to="/leads"
              className="text-xs font-semibold text-primary hover:underline flex items-center gap-0.5"
            >
              <span>View All Leads</span>
              <ChevronRight size={14} />
            </Link>
          </div>

          <div className="divide-y divide-theme/60">
            {recentLeads.length === 0 ? (
              <div className="p-8 text-center text-secondary text-xs">
                No prospective leads found in database.
              </div>
            ) : (
              recentLeads.map((lead) => (
                <div
                  key={lead._id}
                  className="p-3.5 flex items-center justify-between gap-3 hover:bg-surface-secondary/40 transition-colors"
                >
                  <div className="min-w-0">
                    <p className="font-bold text-xs text-theme truncate">
                      {lead.restaurantName}
                    </p>
                    <p className="text-[11px] text-secondary truncate mt-0.5">
                      Contact: {lead.contactPerson || "Owner"} • {lead.city}
                    </p>
                  </div>

                  <div className="text-right shrink-0 flex items-center gap-2.5">
                    <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-surface-secondary text-secondary border border-theme">
                      {lead.stage}
                    </span>
                    {lead.phone && (
                      <a
                        href={`tel:${lead.phone}`}
                        className="p-1.5 rounded-lg bg-primary/10 text-primary hover:bg-primary/20 transition-colors"
                        title={`Call ${lead.phone}`}
                      >
                        <PhoneCall size={13} />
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
        <div className="bg-surface rounded-2xl border border-theme overflow-hidden shadow-xs flex flex-col">
          <div className="p-4 border-b border-theme flex items-center justify-between bg-surface-secondary/30">
            <div>
              <h3 className="font-bold text-sm text-theme flex items-center gap-2">
                <Clock size={16} className="text-amber-500" />
                <span>Expiring Soon (Next 30 Days)</span>
              </h3>
              <p className="text-[11px] text-secondary">
                Restaurants requiring renewal outreach to prevent service interruptions
              </p>
            </div>
            <Link
              to="/subscriptions"
              className="text-xs font-semibold text-primary hover:underline flex items-center gap-0.5"
            >
              <span>Renewals</span>
              <ChevronRight size={14} />
            </Link>
          </div>

          <div className="divide-y divide-theme/60 flex-1">
            {expiringSoon.length === 0 ? (
              <div className="p-8 text-center text-secondary text-xs">
                <CheckCircle2 size={24} className="mx-auto text-emerald-500 mb-2 opacity-80" />
                No subscriptions expiring in the next 30 days!
              </div>
            ) : (
              expiringSoon.map((sub) => (
                <div
                  key={sub._id}
                  className="p-3.5 flex items-center justify-between gap-3 hover:bg-surface-secondary/40 transition-colors"
                >
                  <div className="min-w-0">
                    <p className="font-bold text-xs text-theme truncate">
                      {sub.restaurantName}
                    </p>
                    <p className="text-[11px] text-secondary truncate mt-0.5">
                      {sub.packageName} • ₹{sub.price}
                    </p>
                  </div>

                  <div className="text-right shrink-0">
                    <span
                      className={`inline-block text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full ${
                        sub.daysLeft <= 3
                          ? "bg-red-500/10 text-red-600 border border-red-500/20 animate-pulse"
                          : "bg-amber-500/10 text-amber-600 border border-amber-500/20"
                      }`}
                    >
                      {sub.daysLeft <= 0 ? "Expires today" : `${sub.daysLeft} days left`}
                    </span>
                    <p className="text-[10px] text-secondary mt-0.5">
                      Ends {new Date(sub.endDate).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Table 4: Recent Subscription Transactions & Payments */}
        <div className="bg-surface rounded-2xl border border-theme overflow-hidden shadow-xs flex flex-col">
          <div className="p-4 border-b border-theme flex items-center justify-between bg-surface-secondary/30">
            <div>
              <h3 className="font-bold text-sm text-theme flex items-center gap-2">
                <CreditCard size={16} className="text-emerald-600" />
                <span>Recent Subscription Invoices & Renewals</span>
              </h3>
              <p className="text-[11px] text-secondary">
                Latest payment proofs & subscription activations
              </p>
            </div>
            <Link
              to="/subscriptions"
              className="text-xs font-semibold text-primary hover:underline flex items-center gap-0.5"
            >
              <span>View All</span>
              <ChevronRight size={14} />
            </Link>
          </div>

          <div className="divide-y divide-theme/60 flex-1">
            {recentTransactions.length === 0 ? (
              <div className="p-8 text-center text-secondary text-xs">
                <CheckCircle2 size={24} className="mx-auto text-secondary/60 mb-2" />
                No renewal requests or manual transactions pending.
              </div>
            ) : (
              recentTransactions.map((tx) => (
                <div
                  key={tx._id}
                  className="p-3.5 flex items-center justify-between gap-3 hover:bg-surface-secondary/40 transition-colors"
                >
                  <div className="min-w-0">
                    <p className="font-bold text-xs text-theme truncate">
                      {tx.restaurantName}
                    </p>
                    <p className="text-[11px] text-secondary truncate mt-0.5">
                      {tx.planName} • Ref: {tx.transactionRef || "Direct / Free"}
                    </p>
                  </div>

                  <div className="text-right shrink-0">
                    <p className="font-bold text-xs text-theme">
                      ₹{(Number(tx.amount) || 0).toLocaleString()}
                    </p>
                    <span
                      className={`inline-block text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full mt-0.5 ${
                        ['confirmed', 'approved'].includes(tx.status)
                          ? "bg-emerald-500/10 text-emerald-600 border border-emerald-500/20"
                          : tx.status === "rejected"
                          ? "bg-red-500/10 text-red-600 border border-red-500/20"
                          : "bg-amber-500/10 text-amber-600 border border-amber-500/20"
                      }`}
                    >
                      {tx.status}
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
