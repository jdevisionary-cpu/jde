import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { trpc } from "@/lib/trpc";
import {
  Clock,
  Package,
  Truck,
  Users,
} from "lucide-react";
import { useState } from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

const COLORS = {
  primary: "oklch(0.55 0.25 27)",
  green: "oklch(0.65 0.2 145)",
  yellow: "oklch(0.80 0.18 85)",
  red: "oklch(0.55 0.25 27)",
  gray: "oklch(0.65 0 0)",
};

function MetricCard({
  title,
  value,
  icon: Icon,
}: {
  title: string;
  value: string | number;
  icon: React.ElementType;
}) {
  return (
    <Card className="metric-card">
      <CardContent className="pt-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-caption">{title}</p>
            <p className="text-3xl font-bold">{value}</p>
          </div>
          <Icon className="h-8 w-8 text-muted-foreground" />
        </div>
      </CardContent>
    </Card>
  );
}

function ChartEmptyState({ height = 300 }: { height?: 300 | 400 }) {
  return (
    <div className={`flex ${height === 400 ? "h-[400px]" : "h-[300px]"} items-center justify-center text-sm text-muted-foreground`}>
      No data is available for this chart.
    </div>
  );
}

export default function Analytics() {
  const [timeRange, setTimeRange] = useState("30d");
  const [activeTab, setActiveTab] = useState("overview");

  // Fetch analytics data from the new endpoints
  const { data: analyticsOverview, isLoading: isLoadingOverview } = trpc.analytics.getOverview.useQuery({ timeRange });
  const { data: deliveryTrends, isLoading: isLoadingTrends } = trpc.analytics.getDeliveryTrends.useQuery({ timeRange });
  const { data: inventoryTrends, isLoading: isLoadingInventory } = trpc.analytics.getInventoryTrends.useQuery({ timeRange });
  const { data: supplierPerformance, isLoading: isLoadingSupplier } = trpc.analytics.getSupplierPerformance.useQuery({ timeRange });
  const { data: alertTrends, isLoading: isLoadingAlerts } = trpc.analytics.getAlertTrends.useQuery({ timeRange });
  const { data: riskDistribution, isLoading: isLoadingRisk } = trpc.analytics.getRiskDistribution.useQuery();

  const isLoading = isLoadingOverview || isLoadingTrends || isLoadingInventory || isLoadingSupplier || isLoadingAlerts || isLoadingRisk;

  const deliveryTrendData = deliveryTrends ?? [];
  const inventoryTrendData = inventoryTrends ?? [];
  const supplierPerformanceData = supplierPerformance ?? [];
  const riskDistributionData = riskDistribution ?? [];
  const alertTrendData = alertTrends ?? [];

  // Calculate metrics from real data
  const onTimeDelivery = analyticsOverview?.deliveryPerformance?.onTimeDeliveryRate || 0;
  const totalInventory = analyticsOverview?.inventory?.total ?? 0;
  const criticalItems = analyticsOverview?.inventory?.critical || 0;
  const atRiskItems = analyticsOverview?.inventory?.atRisk || 0;
  const stockoutRate = (totalInventory ? (criticalItems / totalInventory) * 100 : 0).toFixed(1);
  const avgReliability = analyticsOverview?.suppliers?.avgReliability || 0;

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-start justify-between">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <div className="accent-square-lg" />
              <h1 className="text-3xl font-bold tracking-tight">Analytics</h1>
            </div>
            <p className="text-muted-foreground">
              Current supply-chain performance and purchase order trends
            </p>
          </div>
          <Select value={timeRange} onValueChange={setTimeRange}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Order period" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="7d">Last 7 days</SelectItem>
              <SelectItem value="30d">Last 30 days</SelectItem>
              <SelectItem value="90d">Last 90 days</SelectItem>
              <SelectItem value="1y">Last year</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Key Metrics */}
        <div className="grid gap-4 md:grid-cols-4">
          {isLoading ? (
            <>
              {[1, 2, 3, 4].map((i) => (
                <Skeleton key={i} className="h-32" />
              ))}
            </>
          ) : (
            <>
              <MetricCard title="On-Time Delivery" value={`${onTimeDelivery}%`} icon={Truck} />
              <MetricCard
                title="Avg Supplier Lead Time"
                value={`${analyticsOverview?.suppliers?.avgLeadTimeDays ?? 0} days`}
                icon={Clock}
              />
              <MetricCard title="Stockout Rate" value={`${stockoutRate}%`} icon={Package} />
              <MetricCard title="Supplier Reliability" value={`${avgReliability}%`} icon={Users} />
            </>
          )}
        </div>

        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList>
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="delivery">Delivery Performance</TabsTrigger>
            <TabsTrigger value="inventory">Inventory Health</TabsTrigger>
            <TabsTrigger value="suppliers">Supplier Analysis</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6 mt-4">
            <div className="grid gap-6 lg:grid-cols-2">
              {/* Delivery Trend */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-sm font-semibold">
                    Purchase Order Risk by Order Date
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {deliveryTrendData.length ? (
                    <ResponsiveContainer width="100%" height={300}>
                      <AreaChart data={deliveryTrendData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#e5e5e5" />
                        <XAxis dataKey="date" fontSize={12} minTickGap={20} />
                        <YAxis fontSize={12} allowDecimals={false} />
                        <Tooltip />
                        <Legend />
                        <Area type="monotone" dataKey="onTime" stackId="1" stroke={COLORS.green} fill={COLORS.green} fillOpacity={0.6} name="On track orders" />
                        <Area type="monotone" dataKey="atRisk" stackId="1" stroke={COLORS.yellow} fill={COLORS.yellow} fillOpacity={0.6} name="At-risk orders" />
                        <Area type="monotone" dataKey="delayed" stackId="1" stroke={COLORS.red} fill={COLORS.red} fillOpacity={0.6} name="Delayed orders" />
                      </AreaChart>
                    </ResponsiveContainer>
                  ) : <ChartEmptyState height={400} />}
                </CardContent>
              </Card>

              {/* Risk Distribution */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-sm font-semibold">
                    Current Risk Distribution
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {riskDistributionData.length ? (
                    <ResponsiveContainer width="100%" height={300}>
                      <PieChart>
                        <Pie data={riskDistributionData} cx="50%" cy="50%" innerRadius={60} outerRadius={100} paddingAngle={2} dataKey="value" label={({ name, value }) => `${name}: ${value}%`}>
                          {riskDistributionData.map((entry, index) => <Cell key={`cell-${index}`} fill={entry.color} />)}
                        </Pie>
                        <Tooltip />
                      </PieChart>
                    </ResponsiveContainer>
                  ) : <ChartEmptyState />}
                </CardContent>
              </Card>

              {/* Alert Trend */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-sm font-semibold">
                    Current Alerts by Type
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {alertTrendData.length ? (
                    <ResponsiveContainer width="100%" height={300}>
                      <BarChart data={alertTrendData} layout="vertical" margin={{ left: 12 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#e5e5e5" />
                        <XAxis type="number" allowDecimals={false} fontSize={12} />
                        <YAxis dataKey="type" type="category" width={115} fontSize={12} />
                        <Tooltip />
                        <Bar dataKey="count" fill={COLORS.primary} name="Alerts" />
                      </BarChart>
                    </ResponsiveContainer>
                  ) : <ChartEmptyState />}
                </CardContent>
              </Card>

              {/* Inventory Health */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-sm font-semibold">
                    Inventory Health by Category
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {inventoryTrendData.length ? (
                    <ResponsiveContainer width="100%" height={300}>
                      <BarChart data={inventoryTrendData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#e5e5e5" />
                        <XAxis dataKey="category" fontSize={12} />
                        <YAxis allowDecimals={false} fontSize={12} />
                        <Tooltip />
                        <Legend />
                        <Bar dataKey="healthy" fill={COLORS.green} name="Healthy items" />
                        <Bar dataKey="atRisk" fill={COLORS.yellow} name="At-risk items" />
                        <Bar dataKey="critical" fill={COLORS.red} name="Critical items" />
                      </BarChart>
                    </ResponsiveContainer>
                  ) : <ChartEmptyState />}
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="delivery" className="space-y-6 mt-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-sm font-semibold">
                  Purchase Order Risk by Date
                </CardTitle>
              </CardHeader>
              <CardContent>
                {deliveryTrendData.length ? (
                  <ResponsiveContainer width="100%" height={400}>
                    <AreaChart data={deliveryTrendData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e5e5e5" />
                      <XAxis dataKey="date" fontSize={12} minTickGap={20} />
                      <YAxis fontSize={12} allowDecimals={false} />
                      <Tooltip />
                      <Legend />
                      <Area type="monotone" dataKey="onTime" stackId="1" stroke={COLORS.green} fill={COLORS.green} fillOpacity={0.6} name="On track orders" />
                      <Area type="monotone" dataKey="atRisk" stackId="1" stroke={COLORS.yellow} fill={COLORS.yellow} fillOpacity={0.6} name="At-risk orders" />
                      <Area type="monotone" dataKey="delayed" stackId="1" stroke={COLORS.red} fill={COLORS.red} fillOpacity={0.6} name="Delayed orders" />
                    </AreaChart>
                  </ResponsiveContainer>
                ) : <ChartEmptyState />}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="inventory" className="space-y-6 mt-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-sm font-semibold">
                  Inventory Health Distribution by Category
                </CardTitle>
              </CardHeader>
              <CardContent>
                {inventoryTrendData.length ? (
                  <ResponsiveContainer width="100%" height={400}>
                    <BarChart data={inventoryTrendData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e5e5e5" />
                      <XAxis dataKey="category" fontSize={12} />
                      <YAxis fontSize={12} allowDecimals={false} />
                      <Tooltip />
                      <Legend />
                      <Bar dataKey="healthy" stackId="health" fill={COLORS.green} name="Healthy items" />
                      <Bar dataKey="atRisk" stackId="health" fill={COLORS.yellow} name="At-risk items" />
                      <Bar dataKey="critical" stackId="health" fill={COLORS.red} name="Critical items" />
                    </BarChart>
                  </ResponsiveContainer>
                ) : <ChartEmptyState height={400} />}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="suppliers" className="space-y-6 mt-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-sm font-semibold">
                  Supplier Performance Comparison
                </CardTitle>
              </CardHeader>
              <CardContent>
                {supplierPerformanceData.length ? (
                  <ResponsiveContainer width="100%" height={400}>
                    <BarChart data={supplierPerformanceData} layout="vertical">
                      <CartesianGrid strokeDasharray="3 3" stroke="#e5e5e5" />
                      <XAxis type="number" domain={[0, 100]} fontSize={12} />
                      <YAxis dataKey="name" type="category" width={130} fontSize={12} />
                      <Tooltip />
                      <Legend />
                      <Bar dataKey="reliability" fill={COLORS.primary} name="Reliability %" />
                      <Bar dataKey="quality" fill={COLORS.green} name="Quality %" />
                    </BarChart>
                  </ResponsiveContainer>
                ) : <ChartEmptyState height={400} />}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  );
}
