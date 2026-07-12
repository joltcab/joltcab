import React, { useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";
import { PieChart as PieIcon, Users, Building2, Hotel } from "lucide-react";
import moment from "moment";

const PLATFORM_COMMISSION_RATE = 0.15; // 15% platform commission for drivers & corporate
// Hotels earn their own commission (commission_rate) per job they send — that's the hotel's payout, not the platform's.

const SEGMENTS = [
  {
    key: "drivers",
    label: "Drivers",
    color: "#F2D516",
    Icon: Users,
  },
  {
    key: "corporate",
    label: "Corporate",
    color: "#1A2053",
    Icon: Building2,
  },
  {
    key: "hotels",
    label: "Hotels",
    color: "#3B82F6",
    Icon: Hotel,
  },
];

export default function ProviderBreakdown({ rides = [], hotelProfiles = [], corporateProfiles = [] }) {
  const data = useMemo(() => {
    const hotelEmails = new Set(hotelProfiles.map(h => h.user_email).filter(Boolean));
    const corporateEmails = new Set(corporateProfiles.map(c => c.user_email).filter(Boolean));

    // Build a map of hotel email -> commission rate (as decimal)
    const hotelCommission = {};
    hotelProfiles.forEach(h => {
      if (h.user_email) {
        hotelCommission[h.user_email] = (h.commission_rate ?? 10) / 100;
      }
    });

    const totals = {
      drivers: { revenue: 0, rides: 0, commission: 0 },
      corporate: { revenue: 0, rides: 0, commission: 0 },
      hotels: { revenue: 0, rides: 0, commission: 0 },
    };

    rides
      .filter(r => r.status === "completed")
      .forEach(r => {
        const amount = r.agreed_price ?? r.passenger_offer ?? 0;
        let segment = "drivers";
        if (hotelEmails.has(r.passenger_email)) segment = "hotels";
        else if (corporateEmails.has(r.passenger_email)) segment = "corporate";

        totals[segment].revenue += amount;
        totals[segment].rides += 1;

        if (segment === "hotels") {
          // Hotel earns the commission for referring the job
          const hotelRate = hotelCommission[r.passenger_email] ?? 0.10;
          totals[segment].commission += amount * hotelRate;
        } else {
          // Platform earns 15% from drivers & corporate
          totals[segment].commission += amount * PLATFORM_COMMISSION_RATE;
        }
      });

    const grandTotal = Object.values(totals).reduce((s, t) => s + t.revenue, 0) || 1;
    // Platform commission = drivers + corporate only (hotel commission is paid TO hotels)
    const totalPlatformCommission = totals.drivers.commission + totals.corporate.commission;
    const totalHotelCommission = totals.hotels.commission;

    return {
      chartData: SEGMENTS.map(seg => {
        const isHotel = seg.key === "hotels";
        return {
          name: seg.label,
          key: seg.key,
          value: Number(totals[seg.key].revenue.toFixed(2)),
          revenue: totals[seg.key].revenue,
          rides: totals[seg.key].rides,
          commission: totals[seg.key].commission,
          percent: (totals[seg.key].revenue / grandTotal) * 100,
          commissionLabel: isHotel ? "Hotel earns" : "Platform earns",
        };
      }),
      grandTotal,
      totalPlatformCommission,
      totalHotelCommission,
    };
  }, [rides, hotelProfiles, corporateProfiles]);

  const { chartData, grandTotal, totalPlatformCommission, totalHotelCommission } = data;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <PieIcon className="w-5 h-5 text-primary" />
          Revenue by Provider
        </CardTitle>
        <p className="text-sm text-muted-foreground">
          Percentage of total flow and platform commission earned per provider
        </p>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-center">
          {/* Donut chart */}
          <div className="relative">
            <ResponsiveContainer width="100%" height={260}>
              <PieChart>
                <Pie
                  data={chartData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={70}
                  outerRadius={100}
                  paddingAngle={3}
                  stroke="none"
                >
                  {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={SEGMENTS[index].color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    borderRadius: '12px',
                    border: '1px solid #E5E7EB',
                    fontSize: '13px',
                  }}
                  formatter={(value, name, props) => [
                    `$${Number(value).toFixed(2)} (${props.payload.percent.toFixed(1)}%)`,
                    name,
                  ]}
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <span className="text-2xl font-bold text-foreground">
                ${grandTotal.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 0 })}
              </span>
              <span className="text-xs text-muted-foreground">Total Revenue</span>
            </div>
          </div>

          {/* Legend with breakdown */}
          <div className="space-y-3">
            {chartData.map((entry, idx) => {
              const Seg = SEGMENTS[idx];
              const Icon = Seg.Icon;
              return (
                <div key={Seg.key} className="flex items-center gap-3 p-3 rounded-xl bg-muted/40">
                  <div
                    className="w-10 h-10 rounded-lg flex items-center justify-center shrink-0"
                    style={{ backgroundColor: `${Seg.color}22` }}
                  >
                    <Icon className="w-5 h-5" style={{ color: Seg.color }} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-foreground text-sm">{Seg.label}</span>
                      <span className="text-sm font-bold" style={{ color: Seg.color }}>
                        {entry.percent.toFixed(1)}%
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-2 mt-0.5">
                      <span className="text-xs text-muted-foreground">
                        {entry.rides} rides · ${entry.revenue.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 0 })}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        {entry.commissionLabel}: ${entry.commission.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 0 })}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
            <div className="flex items-center justify-between pt-2 border-t border-border">
              <span className="text-sm font-semibold text-foreground">Platform Commission</span>
              <span className="text-sm font-bold text-primary">
                ${totalPlatformCommission.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 0 })}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Hotel Payouts (commission earned by hotels)</span>
              <span className="text-sm font-semibold text-blue-500">
                ${totalHotelCommission.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 0 })}
              </span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}