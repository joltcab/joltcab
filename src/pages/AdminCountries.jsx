import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import {
  Globe, Plus, Edit, Trash2, CheckCircle, XCircle, 
  DollarSign, Clock, Gift, Users, Search
} from "lucide-react";
import { motion } from "framer-motion";
import { toast } from "react-hot-toast";

export default function AdminCountries() {
  const [searchTerm, setSearchTerm] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingCountry, setEditingCountry] = useState(null);
  const [formData, setFormData] = useState({
    name: "",
    currency: "USD",
    currency_sign: "$",
    country_code: "+1",
    business_status: true,
    bonus_to_user: 150,
    bonus_to_referral: 150,
    referral_max_usage: 10
  });

  const queryClient = useQueryClient();

  // Fetch countries
  const { data: countries = [], isLoading } = useQuery({
    queryKey: ['countries'],
    queryFn: () => base44.entities.Country.list()
  });

  // Create/Update mutation
  const saveMutation = useMutation({
    mutationFn: async (data) => {
      if (editingCountry) {
        return await base44.entities.Country.update(editingCountry.id, data);
      }
      return await base44.entities.Country.create(data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['countries']);
      toast.success(editingCountry ? 'Country updated!' : 'Country created!');
      handleCloseDialog();
    },
    onError: (error) => {
      toast.error(`Error: ${error.message}`);
    }
  });

  // Delete mutation
  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.Country.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries(['countries']);
      toast.success('Country deleted!');
    },
    onError: (error) => {
      toast.error(`Error: ${error.message}`);
    }
  });

  const handleOpenDialog = (country = null) => {
    if (country) {
      setEditingCountry(country);
      setFormData(country);
    } else {
      setEditingCountry(null);
      setFormData({
        name: "",
        currency: "USD",
        currency_sign: "$",
        country_code: "+1",
        business_status: true,
        bonus_to_user: 150,
        bonus_to_referral: 150,
        referral_max_usage: 10
      });
    }
    setDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setDialogOpen(false);
    setEditingCountry(null);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    saveMutation.mutate(formData);
  };

  const handleDelete = (id) => {
    if (confirm('Are you sure you want to delete this country?')) {
      deleteMutation.mutate(id);
    }
  };

  // Filter countries
  const filteredCountries = countries.filter(country =>
    country.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    country.currency?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const currencyOptions = [
    { code: "USD", sign: "$", name: "US Dollar" },
    { code: "EUR", sign: "€", name: "Euro" },
    { code: "GBP", sign: "£", name: "British Pound" },
    { code: "MXN", sign: "$", name: "Mexican Peso" },
    { code: "CAD", sign: "$", name: "Canadian Dollar" },
    { code: "ARS", sign: "$", name: "Argentine Peso" },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Countries</h1>
          <p className="text-gray-600 mt-1">Manage countries and their configurations</p>
        </div>
        <Button onClick={() => handleOpenDialog()} className="bg-[#15B46A]">
          <Plus className="w-4 h-4 mr-2" />
          Add Country
        </Button>
      </div>

      {/* Search */}
      <Card>
        <CardContent className="pt-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <Input
              placeholder="Search countries..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
        </CardContent>
      </Card>

      {/* Countries Table */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Globe className="w-5 h-5 text-[#15B46A]" />
            Countries List ({filteredCountries.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="text-center py-12">
              <div className="inline-block w-8 h-8 border-4 border-[#15B46A] border-t-transparent rounded-full animate-spin"></div>
              <p className="mt-4 text-gray-600">Loading countries...</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Country</TableHead>
                    <TableHead>Currency</TableHead>
                    <TableHead>Country Code</TableHead>
                    <TableHead>User Bonus</TableHead>
                    <TableHead>Referral Bonus</TableHead>
                    <TableHead>Max Usage</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredCountries.map((country) => (
                    <motion.tr
                      key={country.id}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="hover:bg-gray-50"
                    >
                      <TableCell className="font-medium">
                        <div className="flex items-center gap-2">
                          <Globe className="w-4 h-4 text-gray-400" />
                          {country.name}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className="gap-1">
                          <DollarSign className="w-3 h-3" />
                          {country.currency} ({country.currency_sign})
                        </Badge>
                      </TableCell>
                      <TableCell>{country.country_code}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1">
                          <Gift className="w-4 h-4 text-[#15B46A]" />
                          {country.currency_sign}{country.bonus_to_user}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1">
                          <Users className="w-4 h-4 text-blue-500" />
                          {country.currency_sign}{country.bonus_to_referral}
                        </div>
                      </TableCell>
                      <TableCell>{country.referral_max_usage}x</TableCell>
                      <TableCell>
                        {country.business_status ? (
                          <Badge className="bg-green-100 text-green-800">
                            <CheckCircle className="w-3 h-3 mr-1" />
                            Active
                          </Badge>
                        ) : (
                          <Badge variant="destructive">
                            <XCircle className="w-3 h-3 mr-1" />
                            Inactive
                          </Badge>
                        )}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleOpenDialog(country)}
                          >
                            <Edit className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDelete(country.id)}
                            className="text-red-600 hover:text-red-700"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </motion.tr>
                  ))}
                </TableBody>
              </Table>

              {filteredCountries.length === 0 && (
                <div className="text-center py-12">
                  <Globe className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                  <p className="text-gray-600">No countries found</p>
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Add/Edit Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {editingCountry ? 'Edit Country' : 'Add New Country'}
            </DialogTitle>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Basic Info */}
            <div className="space-y-4">
              <h3 className="font-semibold text-lg flex items-center gap-2">
                <Globe className="w-5 h-5 text-[#15B46A]" />
                Basic Information
              </h3>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Country Name *</Label>
                  <Input
                    value={formData.name}
                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                    placeholder="United States"
                    required
                  />
                </div>

                <div>
                  <Label>Country Code *</Label>
                  <Input
                    value={formData.country_code}
                    onChange={(e) => setFormData({...formData, country_code: e.target.value})}
                    placeholder="+1"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Currency *</Label>
                  <Select
                    value={formData.currency}
                    onValueChange={(value) => {
                      const selectedCurrency = currencyOptions.find(c => c.code === value);
                      setFormData({
                        ...formData,
                        currency: value,
                        currency_sign: selectedCurrency?.sign || '$'
                      });
                    }}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {currencyOptions.map(currency => (
                        <SelectItem key={currency.code} value={currency.code}>
                          {currency.sign} {currency.code} - {currency.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label>Currency Sign *</Label>
                  <Input
                    value={formData.currency_sign}
                    onChange={(e) => setFormData({...formData, currency_sign: e.target.value})}
                    placeholder="$"
                    required
                  />
                </div>
              </div>
            </div>

            {/* Referral Configuration */}
            <div className="space-y-4 pt-4 border-t">
              <h3 className="font-semibold text-lg flex items-center gap-2">
                <Gift className="w-5 h-5 text-[#15B46A]" />
                Referral Configuration
              </h3>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <Label>User Bonus</Label>
                  <Input
                    type="number"
                    value={formData.bonus_to_user}
                    onChange={(e) => setFormData({...formData, bonus_to_user: Number(e.target.value)})}
                    min="0"
                  />
                  <p className="text-xs text-gray-500 mt-1">Bonus for new users</p>
                </div>

                <div>
                  <Label>Referral Bonus</Label>
                  <Input
                    type="number"
                    value={formData.bonus_to_referral}
                    onChange={(e) => setFormData({...formData, bonus_to_referral: Number(e.target.value)})}
                    min="0"
                  />
                  <p className="text-xs text-gray-500 mt-1">Bonus for referrer</p>
                </div>

                <div>
                  <Label>Max Usage</Label>
                  <Input
                    type="number"
                    value={formData.referral_max_usage}
                    onChange={(e) => setFormData({...formData, referral_max_usage: Number(e.target.value)})}
                    min="1"
                  />
                  <p className="text-xs text-gray-500 mt-1">Times per user</p>
                </div>
              </div>
            </div>

            {/* Status */}
            <div className="flex items-center justify-between pt-4 border-t">
              <div>
                <Label>Business Status</Label>
                <p className="text-sm text-gray-500">Enable operations in this country</p>
              </div>
              <Switch
                checked={formData.business_status}
                onCheckedChange={(checked) => setFormData({...formData, business_status: checked})}
              />
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={handleCloseDialog}>
                Cancel
              </Button>
              <Button type="submit" className="bg-[#15B46A]" disabled={saveMutation.isPending}>
                {saveMutation.isPending ? 'Saving...' : editingCountry ? 'Update Country' : 'Create Country'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}