import React, { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Plus, Edit, Globe, Loader2, Search } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

export default function CountryManagement() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingCountry, setEditingCountry] = useState(null);
  const [worldCountries, setWorldCountries] = useState([]);
  const [selectedWorldCountry, setSelectedWorldCountry] = useState(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const queryClient = useQueryClient();

  // Cargar países del mundo al montar el componente
  useEffect(() => {
    loadWorldCountries();
  }, []);

  const loadWorldCountries = async () => {
    try {
      // Usar API pública de países
      const response = await fetch('https://restcountries.com/v3.1/all');
      const data = await response.json();
      
      const formattedCountries = data.map(country => ({
        name: country.name.common,
        official_name: country.name.official,
        flag_url: country.flags.png,
        flag_svg: country.flags.svg,
        currency: country.currencies ? Object.keys(country.currencies)[0] : 'USD',
        currency_name: country.currencies ? Object.values(country.currencies)[0].name : '',
        currency_sign: country.currencies ? Object.values(country.currencies)[0].symbol : '$',
        country_code: country.idd.root + (country.idd.suffixes ? country.idd.suffixes[0] : ''),
        alpha2: country.cca2,
        alpha3: country.cca3,
        region: country.region,
        subregion: country.subregion,
        capital: country.capital ? country.capital[0] : '',
        population: country.population,
        languages: country.languages ? Object.values(country.languages).join(', ') : '',
        timezones: country.timezones,
        lat: country.latlng ? country.latlng[0] : 0,
        lng: country.latlng ? country.latlng[1] : 0
      })).sort((a, b) => a.name.localeCompare(b.name));

      setWorldCountries(formattedCountries);
      console.log('✅ Loaded', formattedCountries.length, 'countries from API');
    } catch (error) {
      console.error('Error loading world countries:', error);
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
      setSelectedWorldCountry(null);
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.Country.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['countries'] });
      setIsDialogOpen(false);
      setEditingCountry(null);
      setSelectedWorldCountry(null);
    },
  });

  const handleWorldCountrySelect = (country) => {
    setSelectedWorldCountry(country);
    setSearchOpen(false);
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

  const handleOpenDialog = () => {
    setEditingCountry(null);
    setSelectedWorldCountry(null);
    setIsDialogOpen(true);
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
                onClick={handleOpenDialog}
              >
                <Plus className="w-4 h-4 mr-2" />
                Add New Country
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>{editingCountry ? 'Edit Country' : 'Add New Country'}</DialogTitle>
              </DialogHeader>
              
              <form onSubmit={handleSubmit} className="space-y-6 pt-4">
                {/* Solo mostrar selector si NO está editando */}
                {!editingCountry && (
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                    <Label className="mb-2 block font-semibold text-blue-900">
                      🌍 Search Country from World Database
                    </Label>
                    <Popover open={searchOpen} onOpenChange={setSearchOpen}>
                      <PopoverTrigger asChild>
                        <Button
                          variant="outline"
                          role="combobox"
                          className="w-full justify-between"
                        >
                          {selectedWorldCountry ? (
                            <div className="flex items-center gap-2">
                              <img src={selectedWorldCountry.flag_url} alt="" className="w-6 h-4" />
                              <span>{selectedWorldCountry.name}</span>
                            </div>
                          ) : (
                            <span className="text-gray-500">Select a country...</span>
                          )}
                          <Search className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-[500px] p-0" align="start">
                        <Command>
                          <CommandInput placeholder="Search country..." />
                          <CommandEmpty>No country found.</CommandEmpty>
                          <CommandGroup className="max-h-[300px] overflow-auto">
                            {worldCountries.map((country) => (
                              <CommandItem
                                key={country.alpha2}
                                onSelect={() => handleWorldCountrySelect(country)}
                                className="flex items-center gap-3 cursor-pointer"
                              >
                                <img src={country.flag_url} alt="" className="w-8 h-5 object-cover" />
                                <div className="flex-1">
                                  <div className="font-medium">{country.name}</div>
                                  <div className="text-xs text-gray-500">
                                    {country.capital} • {country.currency} • {country.country_code}
                                  </div>
                                </div>
                              </CommandItem>
                            ))}
                          </CommandGroup>
                        </Command>
                      </PopoverContent>
                    </Popover>
                    
                    {selectedWorldCountry && (
                      <div className="mt-4 p-4 bg-white rounded border border-gray-200">
                        <div className="flex items-start gap-4">
                          <img 
                            src={selectedWorldCountry.flag_url} 
                            alt={selectedWorldCountry.name}
                            className="w-16 h-12 object-cover rounded"
                          />
                          <div className="flex-1">
                            <h4 className="font-bold text-lg">{selectedWorldCountry.name}</h4>
                            <div className="grid grid-cols-2 gap-2 mt-2 text-sm">
                              <div><strong>Currency:</strong> {selectedWorldCountry.currency}</div>
                              <div><strong>Sign:</strong> {selectedWorldCountry.currency_sign}</div>
                              <div><strong>Code:</strong> {selectedWorldCountry.country_code}</div>
                              <div><strong>Capital:</strong> {selectedWorldCountry.capital}</div>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* Formulario */}
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <Label>Country Name *</Label>
                    <Input
                      name="name"
                      defaultValue={editingCountry?.name}
                      value={selectedWorldCountry?.name}
                      placeholder="e.g., United States"
                      required
                      readOnly={!!selectedWorldCountry}
                    />
                  </div>

                  <div>
                    <Label>Flag URL</Label>
                    <Input
                      name="flag_url"
                      defaultValue={editingCountry?.flag_url}
                      value={selectedWorldCountry?.flag_url}
                      placeholder="https://..."
                      readOnly={!!selectedWorldCountry}
                    />
                  </div>

                  <div>
                    <Label>Currency *</Label>
                    <Input
                      name="currency"
                      defaultValue={editingCountry?.currency}
                      value={selectedWorldCountry?.currency}
                      placeholder="e.g., USD"
                      required
                      readOnly={!!selectedWorldCountry}
                    />
                  </div>

                  <div>
                    <Label>Currency Sign *</Label>
                    <Input
                      name="currency_sign"
                      defaultValue={editingCountry?.currency_sign}
                      value={selectedWorldCountry?.currency_sign}
                      placeholder="e.g., $"
                      required
                      readOnly={!!selectedWorldCountry}
                    />
                  </div>

                  <div>
                    <Label>Country Phone Code *</Label>
                    <Input
                      name="country_code"
                      defaultValue={editingCountry?.country_code}
                      value={selectedWorldCountry?.country_code}
                      placeholder="e.g., +1"
                      required
                      readOnly={!!selectedWorldCountry}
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
                      setSelectedWorldCountry(null);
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

      {/* Grid de países */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {countries.length === 0 ? (
          <div className="col-span-full">
            <Card>
              <CardContent className="p-12 text-center">
                <Globe className="w-16 h-16 mx-auto mb-4 text-gray-300" />
                <p className="text-gray-600 mb-4">No countries configured yet</p>
              </CardContent>
            </Card>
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
                        style={{ 
                          border: 'none', 
                          borderRadius: '0px',
                          height: '65px',
                          margin: '0 auto'
                        }}
                      />
                    ) : (
                      <div className="flex items-center justify-center" style={{ height: '65px' }}>
                        <Globe className="w-12 h-12 text-gray-400" />
                      </div>
                    )}
                  </div>
                  
                  <div>
                    <div className="font-bold text-lg text-gray-900">
                      {country.name}
                    </div>
                  </div>
                </div>

                <div className="px-4 pb-4">
                  <div>
                    <ul className="border-b border-gray-200 mb-4">
                      <li className="flex justify-between items-center py-2 px-3 border-t border-gray-200">
                        <span className="text-gray-700">Currency</span>
                        <Badge variant="secondary" className="bg-gray-200 text-gray-800">
                          {country.currency}
                        </Badge>
                      </li>

                      <li className="flex justify-between items-center py-2 px-3 border-t border-gray-200">
                        <span className="text-gray-700">Sign</span>
                        <Badge className="bg-[#f0ad4e] text-white hover:bg-[#ec971f]">
                          {country.currency_sign}
                        </Badge>
                      </li>

                      <li className="flex justify-between items-center py-2 px-3 border-t border-gray-200">
                        <span className="text-gray-700">Country Code</span>
                        <Badge className="bg-[#5bc0de] text-white hover:bg-[#31b0d5]">
                          {country.country_code}
                        </Badge>
                      </li>

                      <li className="flex justify-between items-center py-2 px-3 border-t border-gray-200">
                        <span className="text-gray-700">Country Business</span>
                        {country.business_status ? (
                          <Badge className="bg-[#5cb85c] text-white hover:bg-[#4cae4c]">
                            ON
                          </Badge>
                        ) : (
                          <Badge className="bg-[#f0ad4e] text-white hover:bg-[#ec971f]">
                            OFF
                          </Badge>
                        )}
                      </li>

                      <li className="flex justify-between items-center py-2 px-3 border-t border-gray-200">
                        <span className="text-gray-700">Referral Bonus to User</span>
                        <Badge variant="secondary" className="bg-gray-200 text-gray-800">
                          {country.bonus_to_user}
                        </Badge>
                      </li>

                      <li className="flex justify-between items-center py-2 px-3 border-t border-gray-200">
                        <span className="text-gray-700">Bonus to User Referral</span>
                        <Badge variant="secondary" className="bg-gray-200 text-gray-800">
                          {country.bonus_to_referral}
                        </Badge>
                      </li>

                      <li className="flex justify-between items-center py-2 px-3 border-t border-gray-200">
                        <span className="text-gray-700">User Referral Max Use</span>
                        <Badge variant="secondary" className="bg-gray-200 text-gray-800">
                          {country.referral_max_usage}
                        </Badge>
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
            </div>
          ))
        )}
      </div>
    </div>
  );
}