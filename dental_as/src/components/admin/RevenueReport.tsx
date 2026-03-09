"use client";

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "../ui/card";
import { DollarSign, TrendingUp, Calendar, CheckCircle2 } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { getRevenueStats } from "@/lib/actions/revenue";
import {
  ChartContainer,
  ChartTooltip,
} from "../ui/chart";
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

export default function RevenueReport() {
  const { data: revenueStats, isLoading } = useQuery({
    queryKey: ["revenueStats"],
    queryFn: getRevenueStats,
  });

  if (isLoading) {
    return (
      <Card className="border-border/50">
        <CardHeader>
          <CardTitle>Revenue Forecast</CardTitle>
          <CardDescription>Expected revenue based on confirmed appointments</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center h-64">
            <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!revenueStats) {
    return null;
  }

  const stats = [
    {
      title: "This Month (Confirmed)",
      value: formatCurrency(revenueStats.currentMonth.confirmed),
      description: "Expected from confirmed appointments",
      icon: Calendar,
      color: "text-blue-500",
      bgColor: "bg-blue-500/10",
    },
    {
      title: "This Month (Completed)",
      value: formatCurrency(revenueStats.currentMonth.completed),
      description: "Revenue from completed appointments",
      icon: CheckCircle2,
      color: "text-green-500",
      bgColor: "bg-green-500/10",
    },
    {
      title: "This Month (Total)",
      value: formatCurrency(revenueStats.currentMonth.total),
      description: "Total expected revenue this month",
      icon: DollarSign,
      color: "text-primary",
      bgColor: "bg-primary/10",
    },
    {
      title: "This Year (Total)",
      value: formatCurrency(revenueStats.currentYear.total),
      description: "Total revenue for the year",
      icon: TrendingUp,
      color: "text-purple-500",
      bgColor: "bg-purple-500/10",
    },
  ];

  // Prepare chart data
  const chartData = revenueStats.monthlyBreakdown.map((month) => ({
    name: month.month,
    Confirmed: month.confirmed,
    Completed: month.completed,
    Total: month.total,
  }));

  return (
    <div className="space-y-6">
      {/* Revenue Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <Card key={stat.title} className="border-border/50">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  {stat.title}
                </CardTitle>
                <div className={`${stat.bgColor} p-2 rounded-lg`}>
                  <Icon className={`w-4 h-4 ${stat.color}`} />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stat.value}</div>
                <p className="text-xs text-muted-foreground mt-1">
                  {stat.description}
                </p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Monthly Revenue Chart */}
      <Card className="border-border/50">
        <CardHeader>
          <CardTitle>Monthly Revenue Breakdown</CardTitle>
          <CardDescription>
            Revenue forecast by month from December 23, 2025 to December 31, 2026
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ChartContainer
            config={{
              confirmed: {
                label: "Confirmed",
                color: "hsl(var(--chart-1))",
              },
              completed: {
                label: "Completed",
                color: "hsl(var(--chart-2))",
              },
            }}
            className="h-80 w-full"
          >
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis
                dataKey="name"
                tick={{ fontSize: 12 }}
                angle={-45}
                textAnchor="end"
                height={80}
              />
              <YAxis
                tick={{ fontSize: 12 }}
                tickFormatter={(value) => `$${value}`}
              />
              <ChartTooltip
                content={({ active, payload }) => {
                  if (active && payload && payload.length) {
                    return (
                      <div className="rounded-lg border bg-background p-2 shadow-sm">
                        <div className="grid gap-2">
                          {payload.map((entry, index) => (
                            <div key={index} className="flex items-center gap-2">
                              <div
                                className="h-2 w-2 rounded-full"
                                style={{ backgroundColor: entry.color }}
                              />
                              <span className="text-sm font-medium">
                                {entry.name}:
                              </span>
                              <span className="text-sm font-bold">
                                {formatCurrency(Number(entry.value))}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  }
                  return null;
                }}
              />
              <Bar
                dataKey="Confirmed"
                fill="hsl(var(--chart-1))"
                radius={[4, 4, 0, 0]}
              />
              <Bar
                dataKey="Completed"
                fill="hsl(var(--chart-2))"
                radius={[4, 4, 0, 0]}
              />
            </BarChart>
          </ChartContainer>
        </CardContent>
      </Card>

      {/* Revenue Summary Table */}
      <Card className="border-border/50">
        <CardHeader>
          <CardTitle>Monthly Revenue Summary</CardTitle>
          <CardDescription>
            Detailed breakdown of expected and completed revenue by month
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b">
                  <th className="text-left p-2 font-semibold">Month</th>
                  <th className="text-right p-2 font-semibold">Confirmed</th>
                  <th className="text-right p-2 font-semibold">Completed</th>
                  <th className="text-right p-2 font-semibold">Total</th>
                </tr>
              </thead>
              <tbody>
                {revenueStats.monthlyBreakdown
                  .filter((month) => month.total > 0)
                  .map((month, index) => (
                    <tr key={index} className="border-b hover:bg-muted/50">
                      <td className="p-2 font-medium">{month.month}</td>
                      <td className="p-2 text-right text-blue-600">
                        {formatCurrency(month.confirmed)}
                      </td>
                      <td className="p-2 text-right text-green-600">
                        {formatCurrency(month.completed)}
                      </td>
                      <td className="p-2 text-right font-semibold">
                        {formatCurrency(month.total)}
                      </td>
                    </tr>
                  ))}
                {revenueStats.monthlyBreakdown.filter((month) => month.total > 0).length === 0 && (
                  <tr>
                    <td colSpan={4} className="p-8 text-center text-muted-foreground">
                      No revenue data available for this year
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

