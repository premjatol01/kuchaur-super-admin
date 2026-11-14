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
  RefreshCw,
  Plus,
  ChevronRight,
  ExternalLink,
  ShieldCheck,
  Calendar,
  Sparkles,
  PhoneCall,
  Activity,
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
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);

  const fetchAnalytics = async (isManual = false) => {
    if (isManual) setRefreshing(true);
    else setLoading(true);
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
      setRefreshing(false);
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
    totalGmv: 0,
    totalTables: 0,
    pendingVerifications: 0,
  };

  const revenueTrends = data?.revenueTrends || [];
  const onboardingTrends = data?.onboardingTrends || [];
  const packageDistribution = data?.packageDistribution || [];
  const leadsFunnel = data?.leadsFunnel || [];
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
          <RefreshCw size={24} />
        </div>
        <p className="text-sm font-semibold text-theme">Gathering platform analytics records...</p>
        <p className="text-xs text-secondary">Aggregating revenue, restaurants, leads & order metrics</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-12">
      {error && (
        <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-600 text-xs flex items-center justify-between">
          <span>{error}</span>
          <button
            onClick={() => fetchAnalytics()}
            className="underline font-bold cursor-pointer"
          >
            Retry
          </button>
        </div>
      )}

      {/* KPI Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* KPI 1: Total Revenue & MRR */}
        <div className="bg-surface rounded-2xl border border-theme p-4.5 shadow-xs relative overflow-hidden group hover:border-primary/40 transition-colors">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-secondary uppercase tracking-wider">
              Total Platform Revenue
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
            <p className="text-2xl font-black text-theme tracking-tight">
              {kpi.totalRestaurants}
            </p>
            <div className="flex items-center justify-between mt-2 pt-2 border-t border-theme/60 text-xs">
              <span className="text-secondary">
                <strong className="text-theme font-bold">{kpi.activeRestaurants}</strong> Active •{" "}
                <strong className="text-sky-600 font-bold">{kpi.trialRestaurants}</strong> Trial
              </span>
              <span className="text-[10px] font-extrabold uppercase px-1.5 py-0.5 rounded bg-primary/10 text-primary">
                +14% MoM
              </span>
            </div>
          </div>
        </div>

        {/* KPI 3: Lead Inquiries & Conversion */}
        <div className="bg-surface rounded-2xl border border-theme p-4.5 shadow-xs relative overflow-hidden group hover:border-primary/40 transition-colors">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-secondary uppercase tracking-wider">
              Lead Conversion Rate
            </span>
            <div className="w-10 h-10 rounded-xl bg-purple-500/10 text-purple-600 flex items-center justify-center">
              <Users size={20} />
            </div>
          </div>
          <div className="mt-3">
            <div className="flex items-baseline gap-2">
              <p className="text-2xl font-black text-theme tracking-tight">
                {kpi.conversionRate}%
              </p>
              <span className="text-xs text-emerald-600 font-bold flex items-center">
                <ArrowUpRight size={14} /> High
              </span>
            </div>
            <div className="flex items-center justify-between mt-2 pt-2 border-t border-theme/60 text-xs">
              <span className="text-secondary">
                {kpi.convertedLeads} converted of {kpi.totalLeads} prospects
              </span>
              <Link to="/leads" className="text-primary font-semibold hover:underline">
                Pipeline →
              </Link>
            </div>
          </div>
        </div>

        {/* KPI 4: Diner Ecosystem Volume */}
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
            <p className="text-2xl font-black text-theme tracking-tight">
              {kpi.totalOrders.toLocaleString()} Orders
            </p>
            <div className="flex items-center justify-between mt-2 pt-2 border-t border-theme/60 text-xs">
              <span className="text-secondary font-medium">Platform GMV:</span>
              <span className="font-bold text-blue-600">
                ₹{kpi.totalGmv.toLocaleString()}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Primary Graphs Row: Revenue Curve & Acquisition Velocity */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Chart 1 (2 Cols): Revenue Growth & Projections */}
        <div className="lg:col-span-2 bg-surface rounded-2xl border border-theme p-5 shadow-xs flex flex-col justify-between">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
            <div>
              <h2 className="text-base font-bold text-theme flex items-center gap-2">
                <TrendingUp size={18} className="text-emerald-600" />
                <span>Monthly Subscription Revenue Trajectory</span>
              </h2>
              <p className="text-xs text-secondary mt-0.5">
                Past 6 months realized revenue vs. monthly target milestones (₹)
              </p>
            </div>

            <div className="flex items-center gap-4 text-xs font-semibold">
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-full bg-emerald-500" />
                <span className="text-theme">Actual Revenue</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-full bg-amber-400 opacity-60" />
                <span className="text-secondary">Milestone Target</span>
              </div>
            </div>
          </div>

          <div className="h-[280px] w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={revenueTrends} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                <defs>
                  <linearGradient id="revenueGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0.0} />
                  </linearGradient>
                  <linearGradient id="targetGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#f59e0b" stopOpacity={0.0} />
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
                <Tooltip content={<CustomChartTooltip prefix="₹" />} />
                <Area
                  type="monotone"
                  dataKey="target"
                  name="Target Goal"
                  stroke="#f59e0b"
                  strokeWidth={2}
                  strokeDasharray="4 4"
                  fillOpacity={1}
                  fill="url(#targetGradient)"
                />
                <Area
                  type="monotone"
                  dataKey="revenue"
                  name="Actual Revenue"
                  stroke="#10b981"
                  strokeWidth={3}
                  fillOpacity={1}
                  fill="url(#revenueGradient)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 2 (1 Col): Package Distribution Donut */}
        <div className="bg-surface rounded-2xl border border-theme p-5 shadow-xs flex flex-col justify-between">
          <div>
            <h2 className="text-base font-bold text-theme flex items-center gap-2">
              <ShieldCheck size={18} className="text-primary" />
              <span>Package Tier Distribution</span>
            </h2>
            <p className="text-xs text-secondary mt-0.5">
              Active subscriptions by tier & free trials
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
            {/* Center Label in Donut */}
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <span className="text-2xl font-black text-theme">{totalPackageSubscribers}</span>
              <span className="text-[10px] text-secondary font-bold uppercase">Subscribers</span>
            </div>
          </div>

          {/* Legends */}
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

      {/* Secondary Graphs Row: Acquisition Velocity & Leads Pipeline Funnel */}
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
                Monthly comparison between new prospect inquiries and converted restaurants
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
                Conversion stages from cold prospect to active paying client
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

      {/* Actionable Records Lists: Recent Transactions & Expiring Subscriptions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Table 1: Recent Subscription Transactions & Payments */}
        <div className="bg-surface rounded-2xl border border-theme overflow-hidden shadow-xs flex flex-col">
          <div className="p-4 border-b border-theme flex items-center justify-between bg-surface-secondary/30">
            <div>
              <h3 className="font-bold text-sm text-theme flex items-center gap-2">
                <IndianRupee size={16} className="text-emerald-600" />
                <span>Recent Subscription Transactions</span>
              </h3>
              <p className="text-[11px] text-secondary">
                Latest payment proofs & package activations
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
                No recent transactions found.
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
                      {tx.planName} • Ref: {tx.transactionRef || "Free / Direct"}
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

        {/* Table 2: Attention Required (Subscriptions Expiring Soon) */}
        <div className="bg-surface rounded-2xl border border-theme overflow-hidden shadow-xs flex flex-col">
          <div className="p-4 border-b border-theme flex items-center justify-between bg-surface-secondary/30">
            <div>
              <h3 className="font-bold text-sm text-theme flex items-center gap-2">
                <Clock size={16} className="text-amber-500" />
                <span>Expiring Soon (Next 14 Days)</span>
              </h3>
              <p className="text-[11px] text-secondary">
                Restaurants requiring renewal outreach to prevent churn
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
                No subscriptions expiring in the next 14 days!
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
                      {sub.packageName}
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
      </div>

      {/* Bottom Grid: Newest Leads Pipeline & Top Onboarded Restaurants */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Table 3: Newest Inbound Leads */}
        <div className="bg-surface rounded-2xl border border-theme overflow-hidden shadow-xs">
          <div className="p-4 border-b border-theme flex items-center justify-between bg-surface-secondary/30">
            <div>
              <h3 className="font-bold text-sm text-theme flex items-center gap-2">
                <Sparkles size={16} className="text-purple-600" />
                <span>Recent Inbound Leads</span>
              </h3>
              <p className="text-[11px] text-secondary">
                Prospective restaurant owners requesting demos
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
                No recent leads captured yet.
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

        {/* Table 4: Top Onboarded Restaurants */}
        <div className="bg-surface rounded-2xl border border-theme overflow-hidden shadow-xs">
          <div className="p-4 border-b border-theme flex items-center justify-between bg-surface-secondary/30">
            <div>
              <h3 className="font-bold text-sm text-theme flex items-center gap-2">
                <Building2 size={16} className="text-blue-600" />
                <span>Onboarded Restaurants</span>
              </h3>
              <p className="text-[11px] text-secondary">
                Active partners and digital dining tenants
              </p>
            </div>
            <Link
              to="/restaurants"
              className="text-xs font-semibold text-primary hover:underline flex items-center gap-0.5"
            >
              <span>Manage All</span>
              <ChevronRight size={14} />
            </Link>
          </div>

          <div className="divide-y divide-theme/60">
            {topRestaurants.length === 0 ? (
              <div className="p-8 text-center text-secondary text-xs">
                No restaurants onboarded yet.
              </div>
            ) : (
              topRestaurants.map((r) => (
                <div
                  key={r._id}
                  className="p-3.5 flex items-center justify-between gap-3 hover:bg-surface-secondary/40 transition-colors"
                >
                  <div className="min-w-0">
                    <p className="font-bold text-xs text-theme truncate">{r.name}</p>
                    <p className="text-[11px] text-secondary truncate mt-0.5">
                      Plan: <span className="font-semibold text-primary">{r.plan}</span> • {r.city}
                    </p>
                  </div>

                  <div className="text-right shrink-0">
                    <span
                      className={`inline-block text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full ${
                        r.status === "active"
                          ? "bg-emerald-500/10 text-emerald-600 border border-emerald-500/20"
                          : "bg-red-500/10 text-red-600 border border-red-500/20"
                      }`}
                    >
                      {r.status}
                    </span>
                    <p className="text-[10px] text-secondary mt-0.5">
                      {formatDistanceToNow(new Date(r.joinedAt), { addSuffix: true })}
                    </p>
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
