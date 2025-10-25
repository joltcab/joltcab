import React, { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Plus, Globe, Loader2 } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export default function CountryManagement() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingCountry, setEditingCountry] = useState(null);
  const [worldCountries, setWorldCountries] = useState([]);
  const [selectedCountryCode, setSelectedCountryCode] = useState("");
  const queryClient = useQueryClient();

  // Cargar países del mundo al montar
  useEffect(() => {
    loadWorldCountries();
  }, []);

  const loadWorldCountries = async () => {
    try {
      const response = await fetch('https://restcountries.com/v3.1/all');
      const data = await response.json();
      
      const formattedCountries = data.map(country => ({
        name: country.name.common,
        flag_url: country.flags.png,
        currency: country.currencies ? Object.keys(country.currencies)[0] : 'USD',
        currency_sign: country.currencies ? Object.values(country.currencies)[0].symbol : '$',
        country_code: country.idd.root + (country.idd.suffixes ? country.idd.suffixes[0] : ''),
        alpha2: country.cca2,
      })).sort((a, b) => a.name.localeCompare(b.name));

      setWorldCountries(formattedCountries);
    } catch (error) {
      console.error('Error loading countries:', error);
    }
  };

  const { data: countries = [], isLoading } = useQuery({
    queryKey: ['countries'],
    queryFn: () => base44.entities.Country.list('-created_date'),
  });

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.Country.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['countries'] });
      setIsDialogOpen(false);
      setEditingCountry(null);
      setSelectedCountryCode("");
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.Country.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['countries'] });
      setIsDialogOpen(false);
      setEditingCountry(null);
      setSelectedCountryCode("");
    },
  });

  // Cuando se selecciona un país del dropdown
  const handleCountrySelect = (countryCode) => {
    setSelectedCountryCode(countryCode);
    const country = worldCountries.find(c => c.alpha2 === countryCode);
    if (country) {
      // Auto-llenar el formulario
      document.getElementById('country_name').value = country.name;
      document.getElementById('flag_url').value = country.flag_url;
      document.getElementById('currency').value = country.currency;
      document.getElementById('currency_sign').value = country.currency_sign;
      document.getElementById('country_code').value = country.country_code;
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    
    const data = {
      name: formData.get('name'),
      currency: formData.get('currency'),
      currency_sign: formData.get('currency_sign'),
      country_code: formData.get('country_code'),
      business_status: formData.get('business_status') === 'on',
      bonus_to_user: parseFloat(formData.get('bonus_to_user')) || 150,
      bonus_to_referral: parseFloat(formData.get('bonus_to_referral')) || 150,
      referral_max_usage: parseInt(formData.get('referral_max_usage')) || 10,
      flag_url: formData.get('flag_url') || '',
    };

    if (editingCountry) {
      updateMutation.mutate({ id: editingCountry.id, data });
    } else {
      createMutation.mutate(data);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center p-12">
        <Loader2 className="w-8 h-8 animate-spin text-[#15B46A]" />
      </div>
    );
  }

  return (
    <div className="space-y-6 p-6">
      {/* Panel con botón centrado */}
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex justify-center">
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button 
                className="bg-[#5cb85c] hover:bg-[#4cae4c] text-white font-normal"
                onClick={() => {
                  setEditingCountry(null);
                  setSelectedCountryCode("");
                }}
              >
                <Plus className="w-4 h-4 mr-2" />
                Add New Country
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>{editingCountry ? 'Edit Country' : 'Add New Country'}</DialogTitle>
              </DialogHeader>
              
              <form onSubmit={handleSubmit} className="space-y-4 pt-4">
                {/* DROPDOWN DE PAÍSES - Solo visible cuando NO está editando */}
                {!editingCountry && (
                  <div>
                    <Label>Select Country from World Map *</Label>
                    <Select value={selectedCountryCode} onValueChange={handleCountrySelect}>
                      <SelectTrigger>
                        <SelectValue placeholder="Choose a country..." />
                      </SelectTrigger>
                      <SelectContent className="max-h-[300px]">
                        {worldCountries.map((country) => (
                          <SelectItem key={country.alpha2} value={country.alpha2}>
                            <div className="flex items-center gap-2">
                              <img src={country.flag_url} alt={country.name} className="w-6 h-4 object-cover" />
                              <span>{country.name}</span>
                            </div>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                )}

                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <Label>Country Name *</Label>
                    <Input
                      id="country_name"
                      name="name"
                      defaultValue={editingCountry?.name}
                      placeholder="e.g., United States"
                      required
                    />
                  </div>

                  <div>
                    <Label>Flag URL</Label>
                    <Input
                      id="flag_url"
                      name="flag_url"
                      defaultValue={editingCountry?.flag_url}
                      placeholder="https://..."
                    />
                  </div>

                  <div>
                    <Label>Currency *</Label>
                    <Input
                      id="currency"
                      name="currency"
                      defaultValue={editingCountry?.currency}
                      placeholder="e.g., USD"
                      required
                    />
                  </div>

                  <div>
                    <Label>Currency Sign *</Label>
                    <Input
                      id="currency_sign"
                      name="currency_sign"
                      defaultValue={editingCountry?.currency_sign}
                      placeholder="e.g., $"
                      required
                    />
                  </div>

                  <div>
                    <Label>Country Phone Code *</Label>
                    <Input
                      id="country_code"
                      name="country_code"
                      defaultValue={editingCountry?.country_code}
                      placeholder="e.g., +1"
                      required
                    />
                  </div>

                  <div>
                    <Label>Referral Bonus to User</Label>
                    <Input
                      name="bonus_to_user"
                      type="number"
                      step="0.01"
                      defaultValue={editingCountry?.bonus_to_user || 150}
                      placeholder="150"
                    />
                  </div>

                  <div>
                    <Label>Bonus to User Referral</Label>
                    <Input
                      name="bonus_to_referral"
                      type="number"
                      step="0.01"
                      defaultValue={editingCountry?.bonus_to_referral || 150}
                      placeholder="150"
                    />
                  </div>

                  <div>
                    <Label>User Referral Max Use</Label>
                    <Input
                      name="referral_max_usage"
                      type="number"
                      defaultValue={editingCountry?.referral_max_usage || 10}
                      placeholder="10"
                    />
                  </div>
                </div>

                <div className="flex items-center gap-2 pt-4">
                  <Switch
                    name="business_status"
                    defaultChecked={editingCountry?.business_status !== false}
                  />
                  <Label>Country Business (ON/OFF)</Label>
                </div>

                <div className="flex justify-center gap-3 pt-4 border-t">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      setIsDialogOpen(false);
                      setEditingCountry(null);
                      setSelectedCountryCode("");
                    }}
                  >
                    Cancel
                  </Button>
                  <Button type="submit" className="bg-[#5cb85c] hover:bg-[#4cae4c]">
                    {editingCountry ? 'Update' : 'Create'} Country
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Grid de países (sin cambios) */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {countries.length === 0 ? (
          <div className="col-span-full">
            <div className="bg-white rounded-lg shadow p-12 text-center">
              <Globe className="w-16 h-16 mx-auto mb-4 text-gray-300" />
              <p className="text-gray-600 mb-4">No countries configured yet</p>
            </div>
          </div>
        ) : (
          countries.map((country) => (
            <div key={country.id} className="col-span-1">
              <div className="bg-white rounded-lg shadow border border-gray-200">
                <div className="p-6 text-center">
                  <div className="mb-4">
                    {country.flag_url ? (
                      <img 
                        src={country.flag_url} 
                        alt={country.name}
                        style={{ border: 'none', borderRadius: '0px', height: '65px', margin: '0 auto' }}
                      />
                    ) : (
                      <div className="flex items-center justify-center" style={{ height: '65px' }}>
                        <Globe className="w-12 h-12 text-gray-400" />
                      </div>
                    )}
                  </div>
                  <div className="font-bold text-lg text-gray-900">{country.name}</div>
                </div>

                <div className="px-4 pb-4">
                  <ul className="border-b border-gray-200 mb-4">
                    <li className="flex justify-between items-center py-2 px-3 border-t border-gray-200">
                      <span className="text-gray-700">Currency</span>
                      <Badge variant="secondary" className="bg-gray-200 text-gray-800">{country.currency}</Badge>
                    </li>
                    <li className="flex justify-between items-center py-2 px-3 border-t border-gray-200">
                      <span className="text-gray-700">Sign</span>
                      <Badge className="bg-[#f0ad4e] text-white hover:bg-[#ec971f]">{country.currency_sign}</Badge>
                    </li>
                    <li className="flex justify-between items-center py-2 px-3 border-t border-gray-200">
                      <span className="text-gray-700">Country Code</span>
                      <Badge className="bg-[#5bc0de] text-white hover:bg-[#31b0d5]">{country.country_code}</Badge>
                    </li>
                    <li className="flex justify-between items-center py-2 px-3 border-t border-gray-200">
                      <span className="text-gray-700">Country Business</span>
                      {country.business_status ? (
                        <Badge className="bg-[#5cb85c] text-white hover:bg-[#4cae4c]">ON</Badge>
                      ) : (
                        <Badge className="bg-[#f0ad4e] text-white hover:bg-[#ec971f]">OFF</Badge>
                      )}
                    </li>
                    <li className="flex justify-between items-center py-2 px-3 border-t border-gray-200">
                      <span className="text-gray-700">Referral Bonus to User</span>
                      <Badge variant="secondary" className="bg-gray-200 text-gray-800">{country.bonus_to_user}</Badge>
                    </li>
                    <li className="flex justify-between items-center py-2 px-3 border-t border-gray-200">
                      <span className="text-gray-700">Bonus to User Referral</span>
                      <Badge variant="secondary" className="bg-gray-200 text-gray-800">{country.bonus_to_referral}</Badge>
                    </li>
                    <li className="flex justify-between items-center py-2 px-3 border-t border-gray-200">
                      <span className="text-gray-700">User Referral Max Use</span>
                      <Badge variant="secondary" className="bg-gray-200 text-gray-800">{country.referral_max_usage}</Badge>
                    </li>
                  </ul>

                  <form className="text-center">
                    <Button
                      type="button"
                      className="bg-[#337ab7] hover:bg-[#286090] text-white"
                      style={{ width: '80px' }}
                      onClick={() => {
                        setEditingCountry(country);
                        setIsDialogOpen(true);
                      }}
                    >
                      Edit
                    </Button>
                  </form>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}