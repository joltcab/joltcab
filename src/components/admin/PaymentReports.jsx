import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { DollarSign, Download, Calendar, TrendingUp, CreditCard, Search } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export default function PaymentReports() {
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");

  const { data: transactions = [] } = useQuery({
    queryKey: ['transactions'],
    queryFn: () => base44.entities.Transaction.list('-created_date', 100),
  });

  const { data: users = [] } = useQuery({
    queryKey: ['users'],
    queryFn: () => base44.entities.User.list(),
  });

  // Filter transactions
  const filteredTransactions = transactions.filter(tx => {
    const dateMatch = (!startDate || new Date(tx.created_date) >= new Date(startDate)) &&
                     (!endDate || new Date(tx.created_date) <= new Date(endDate));
    const methodMatch = paymentMethod === "all" || tx.payment_method === paymentMethod;
    const searchMatch = tx.user_email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                       tx.description?.toLowerCase().includes(searchTerm.toLowerCase());
    return dateMatch && methodMatch && searchMatch;
  });

  // Calculate statistics
  const totalRevenue = filteredTransactions
    .filter(tx => tx.status === 'completed' && tx.type === 'ride_payment')
    .reduce((sum, tx) => sum + (tx.amount || 0), 0);

  const totalDeposits = filteredTransactions
    .filter(tx => tx.status === 'completed' && tx.type === 'deposit')
    .reduce((sum, tx) => sum + (tx.amount || 0), 0);

  const totalWithdrawals = filteredTransactions
    .filter(tx => tx.status === 'completed' && tx.type === 'withdrawal')
    .reduce((sum, tx) => sum + (tx.amount || 0), 0);

  const totalCommissions = filteredTransactions
    .filter(tx => tx.status === 'completed' && tx.type === 'commission')
    .reduce((sum, tx) => sum + (tx.amount || 0), 0);

  const exportToCSV = () => {
    const csvContent = [
      ['Date', 'User', 'Type', 'Amount', 'Payment Method', 'Status', 'Description'].join(','),
      ...filteredTransactions.map(tx => [
        new Date(tx.created_date).toLocaleDateString(),
        tx.user_email,
        tx.type,
        tx.amount,
        tx.payment_method || 'N/A',
        tx.status,
        tx.description || 'N/A'
      ].join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `payment-report-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-foreground">Payment Reports</h2>
          <p className="text-muted-foreground mt-1">View and export financial transaction reports</p>
        </div>
        <Button className="bg-brand hover:bg-brand-dark" onClick={exportToCSV}>
          <Download className="w-4 h-4 mr-2" />
          Export CSV
        </Button>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-2">
              <DollarSign className="w-8 h-8 text-green-600 dark:text-green-400" />
              <TrendingUp className="w-5 h-5 text-green-600 dark:text-green-400" />
            </div>
            <p className="text-3xl font-bold text-green-600 dark:text-green-400">${totalRevenue.toFixed(2)}</p>
            <p className="text-sm text-muted-foreground">Total Revenue</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-2">
              <CreditCard className="w-8 h-8 text-blue-600 dark:text-blue-400" />
            </div>
            <p className="text-3xl font-bold text-blue-600 dark:text-blue-400">${totalDeposits.toFixed(2)}</p>
            <p className="text-sm text-muted-foreground">Total Deposits</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-2">
              <CreditCard className="w-8 h-8 text-red-600 dark:text-red-400" />
            </div>
            <p className="text-3xl font-bold text-red-600 dark:text-red-400">${totalWithdrawals.toFixed(2)}</p>
            <p className="text-sm text-muted-foreground">Total Withdrawals</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-2">
              <DollarSign className="w-8 h-8 text-purple-600 dark:text-purple-400" />
            </div>
            <p className="text-3xl font-bold text-purple-600 dark:text-purple-400">${totalCommissions.toFixed(2)}</p>
            <p className="text-sm text-muted-foreground">Total Commissions</p>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-6">
          <div className="grid md:grid-cols-4 gap-4">
            <div>
              <Label>Start Date</Label>
              <Input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
              />
            </div>

            <div>
              <Label>End Date</Label>
              <Input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
              />
            </div>

            <div>
              <Label>Payment Method</Label>
              <Select value={paymentMethod} onValueChange={setPaymentMethod}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Methods</SelectItem>
                  <SelectItem value="stripe">Stripe</SelectItem>
                  <SelectItem value="paypal">PayPal</SelectItem>
                  <SelectItem value="cash">Cash</SelectItem>
                  <SelectItem value="wallet">Wallet</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label>Search</Label>
              <div className="relative">
                <Search className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="Search..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Transactions Table */}
      <Card>
        <CardHeader>
          <CardTitle>Transactions ({filteredTransactions.length})</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-muted/50 border-b">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-muted-foreground uppercase">Date</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-muted-foreground uppercase">User</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-muted-foreground uppercase">Type</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-muted-foreground uppercase">Amount</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-muted-foreground uppercase">Method</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-muted-foreground uppercase">Status</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-muted-foreground uppercase">Description</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {filteredTransactions.map((tx) => (
                  <tr key={tx.id} className="hover:bg-muted/50">
                    <td className="px-6 py-4 text-sm text-foreground">
                      {new Date(tx.created_date).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 text-sm text-foreground">{tx.user_email}</td>
                    <td className="px-6 py-4">
                      <Badge variant="outline" className="capitalize">
                        {tx.type?.replace('_', ' ')}
                      </Badge>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`font-semibold ${
                        tx.type === 'withdrawal' ? 'text-red-600 dark:text-red-400' : 'text-green-600 dark:text-green-400'
                      }`}>
                        ${tx.amount?.toFixed(2)}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-muted-foreground capitalize">
                      {tx.payment_method || 'N/A'}
                    </td>
                    <td className="px-6 py-4">
                      {tx.status === 'completed' ? (
                        <Badge className="bg-green-100 dark:bg-green-500/15 text-green-800">Completed</Badge>
                      ) : tx.status === 'pending' ? (
                        <Badge className="bg-yellow-100 text-yellow-800">Pending</Badge>
                      ) : tx.status === 'failed' ? (
                        <Badge className="bg-red-100 dark:bg-red-500/15 text-red-800">Failed</Badge>
                      ) : (
                        <Badge className="bg-muted text-gray-800">{tx.status}</Badge>
                      )}
                    </td>
                    <td className="px-6 py-4 text-sm text-muted-foreground">
                      {tx.description || '-'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {filteredTransactions.length === 0 && (
              <div className="text-center py-12">
                <DollarSign className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <p className="text-muted-foreground">No transactions found</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}