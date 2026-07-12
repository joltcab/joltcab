import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { TrendingUp, TrendingDown, Calendar, DollarSign, BarChart3 } from "lucide-react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Cell
} from 'recharts';
import moment from 'moment';

export default function GrowthReports({ rides = [], transactions = [] }) {
  // Weekly ride growth — last 8 weeks
  const getWeeklyRideData = () => {
    const weeks = [];
    for (let i = 7; i >= 0; i--) {
      const weekStart = moment().subtract(i, 'weeks').startOf('week');
      const weekEnd = moment().subtract(i, 'weeks').endOf('week');
      const weekRides = rides.filter(r =>
        r.status === 'completed' &&
        moment(r.created_date).isBetween(weekStart, weekEnd, null, '[]')
      );
      weeks.push({
        label: weekStart.format('MMM DD'),
        rides: weekRides.length,
      });
    }
    return weeks.map((w, idx) => {
      const prev = idx > 0 ? weeks[idx - 1].rides : 0;
      const growth = prev > 0 ? ((w.rides - prev) / prev * 100) : 0;
      return { ...w, growth: Number(growth.toFixed(1)) };
    });
  };

  const weeklyData = getWeeklyRideData();

  // Monthly earnings — last 6 months
  const getMonthlyEarnings = () => {
    const months = [];
    for (let i = 5; i >= 0; i--) {
      const monthStart = moment().subtract(i, 'months').startOf('month');
      const monthEnd = moment().subtract(i, 'months').endOf('month');
      const monthRevenue = transactions
        .filter(t =>
          t.status === 'completed' &&
          t.type === 'ride_payment' &&
          moment(t.created_date).isBetween(monthStart, monthEnd, null, '[]')
        )
        .reduce((sum, t) => sum + (t.amount || 0), 0);
      months.push({
        label: monthStart.format('MMM YYYY'),
        earnings: Number(monthRevenue.toFixed(2)),
      });
    }
    return months;
  };

  const monthlyData = getMonthlyEarnings();

  const currentMonthEarnings = monthlyData[monthlyData.length - 1]?.earnings || 0;
  const prevMonthEarnings = monthlyData[monthlyData.length - 2]?.earnings || 0;
  const earningsGrowth = prevMonthEarnings > 0
    ? ((currentMonthEarnings - prevMonthEarnings) / prevMonthEarnings * 100)
    : 0;

  const lastWeekRides = weeklyData[weeklyData.length - 1]?.rides || 0;
  const prevWeekRides = weeklyData[weeklyData.length - 2]?.rides || 0;
  const rideGrowth = prevWeekRides > 0
    ? ((lastWeekRides - prevWeekRides) / prevWeekRides * 100)
    : 0;

  const earningsUp = earningsGrowth >= 0;
  const ridesUp = rideGrowth >= 0;

  return (
    <div className="space-y-6">
      {/* Section header */}
      <div className="flex items-center gap-3 pt-2">
        <div className="w-10 h-10 bg-primary/15 rounded-xl flex items-center justify-center">
          <BarChart3 className="w-5 h-5 text-primary" />
        </div>
        <div>
          <h3 className="text-2xl font-bold text-foreground dark:text-white">Visual Growth Reports</h3>
          <p className="text-sm text-muted-foreground">Weekly ride growth and monthly earnings overview</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Weekly Ride Growth */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span className="flex items-center gap-2">
                <Calendar className="w-5 h-5 text-primary" />
                Weekly Ride Growth
              </span>
              <span
                className={`flex items-center gap-1 text-sm font-semibold px-2.5 py-1 rounded-full ${
                  ridesUp
                    ? 'bg-green-100 text-green-700 dark:bg-green-500/15 dark:text-green-400'
                    : 'bg-red-100 text-red-700 dark:bg-red-500/15 dark:text-red-400'
                }`}
              >
                {ridesUp ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
                {rideGrowth >= 0 ? '+' : ''}{rideGrowth.toFixed(1)}%
              </span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="mb-4 flex items-baseline gap-2">
              <p className="text-3xl font-bold text-foreground">{lastWeekRides}</p>
              <p className="text-sm text-muted-foreground">rides last week</p>
            </div>
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={weeklyData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" className="dark:opacity-20" />
                <XAxis dataKey="label" stroke="#6B7280" style={{ fontSize: '12px' }} />
                <YAxis stroke="#6B7280" style={{ fontSize: '12px' }} allowDecimals={false} />
                <Tooltip
                  contentStyle={{
                    borderRadius: '12px',
                    border: '1px solid #E5E7EB',
                    fontSize: '13px',
                  }}
                />
                <Bar dataKey="rides" radius={[8, 8, 0, 0]} name="Completed Rides">
                  {weeklyData.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={entry.growth >= 0 ? '#F2D516' : '#EF4444'}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Monthly Total Earnings */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span className="flex items-center gap-2">
                <DollarSign className="w-5 h-5 text-primary" />
                Monthly Total Earnings
              </span>
              <span
                className={`flex items-center gap-1 text-sm font-semibold px-2.5 py-1 rounded-full ${
                  earningsUp
                    ? 'bg-green-100 text-green-700 dark:bg-green-500/15 dark:text-green-400'
                    : 'bg-red-100 text-red-700 dark:bg-red-500/15 dark:text-red-400'
                }`}
              >
                {earningsUp ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
                {earningsGrowth >= 0 ? '+' : ''}{earningsGrowth.toFixed(1)}%
              </span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="mb-4 flex items-baseline gap-2">
              <p className="text-3xl font-bold text-foreground">${currentMonthEarnings.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
              <p className="text-sm text-muted-foreground">this month</p>
            </div>
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={monthlyData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" className="dark:opacity-20" />
                <XAxis dataKey="label" stroke="#6B7280" style={{ fontSize: '12px' }} />
                <YAxis stroke="#6B7280" style={{ fontSize: '12px' }} />
                <Tooltip
                  contentStyle={{
                    borderRadius: '12px',
                    border: '1px solid #E5E7EB',
                    fontSize: '13px',
                  }}
                  formatter={(value) => [`$${Number(value).toFixed(2)}`, 'Earnings']}
                />
                <Bar dataKey="earnings" radius={[8, 8, 0, 0]} name="Earnings">
                  {monthlyData.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={index === monthlyData.length - 1 ? '#F2D516' : '#1A2053'}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}