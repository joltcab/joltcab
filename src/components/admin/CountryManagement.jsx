import React, { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Plus, Edit, Globe, Loader2, Search, Check } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";

export default function CountryManagement() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingCountry, setEditingCountry] = useState(null);
  const [worldCountries, setWorldCountries] = useState([]);
  const [selectedWorldCountry, setSelectedWorldCountry] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [showCountrySelector, setShowCountrySelector] = useState(true);
  const queryClient = useQueryClient();

  // Cargar países del mundo al montar el componente
  useEffect(() => {
    loadWorldCountries();
  }, []);

  const loadWorldCountries = async () => {
    try {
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
      console.log('✅ Loaded', formattedCountries.length, 'countries from world database');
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
      setShowCountrySelector(true);
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.Country.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['countries'] });
      setIsDialogOpen(false);
      setEditingCountry(null);
      setSelectedWorldCountry(null);
      setShowCountrySelector(true);
    },
  });

  const handleWorldCountrySelect = (country) => {
    setSelectedWorldCountry(country);
    setShowCountrySelector(false);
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
    setShowCountrySelector(true);
    setSearchQuery("");
    setIsDialogOpen(true);
  };

  const filteredWorldCountries = worldCountries.filter(country =>
    country.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    country.capital.toLowerCase().includes(searchQuery.toLowerCase()) ||
    country.region.toLowerCase().includes(searchQuery.toLowerCase())
  );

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
            <DialogContent className="max-w-5xl max-h-[90vh]">
              <DialogHeader>
                <DialogTitle>
                  {editingCountry ? 'Edit Country' : showCountrySelector ? 'Select Country from World Map' : 'Configure Country'}
                </DialogTitle>
              </DialogHeader>
              
              {/* SELECTOR DE PAÍSES DEL MUNDO - Solo cuando NO está editando */}
              {!editingCountry && showCountrySelector && (
                <div className="space-y-4">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <Input
                      placeholder="Search countries by name, capital, or region..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="pl-10"
                    />
                  </div>

                  <div className="bg-gray-50 rounded-lg p-4">
                    <div className="flex items-center justify-between mb-3">
                      <p className="text-sm text-gray-600">
                        {worldCountries.length} countries available
                      </p>
                      <p className="text-sm font-semibold text-[#15B46A]">
                        {filteredWorldCountries.length} showing
                      </p>
                    </div>

                    <ScrollArea className="h-[450px] pr-4">
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                        {filteredWorldCountries.map((country) => (
                          <button
                            key={country.alpha2}
                            onClick={() => handleWorldCountrySelect(country)}
                            className="flex items-center gap-3 p-3 bg-white rounded-lg border-2 border-gray-200 hover:border-[#15B46A] hover:shadow-md transition-all text-left group"
                          >
                            <img 
                              src={country.flag_url} 
                              alt={country.name}
                              className="w-12 h-8 object-cover rounded shadow-sm"
                            />
                            <div className="flex-1 min-w-0">
                              <div className="font-semibold text-gray-900 truncate group-hover:text-[#15B46A]">
                                {country.name}
                              </div>
                              <div className="text-xs text-gray-500 truncate">
                                {country.capital} • {country.currency}
                              </div>
                            </div>
                            <Check className="w-5 h-5 text-[#15B46A] opacity-0 group-hover:opacity-100 transition-opacity" />
                          </button>
                        ))}
                      </div>
                    </ScrollArea>
                  </div>
                </div>
              )}

              {/* FORMULARIO - Solo cuando se selecciona un país o está editando */}
              {(!showCountrySelector || editingCountry) && (
                <form onSubmit={handleSubmit} className="space-y-6">
                  {selectedWorldCountry && !editingCountry && (
                    <div className="bg-gradient-to-r from-[#15B46A]/10 to-blue-50 border-2 border-[#15B46A] rounded-lg p-4">
                      <div className="flex items-center gap-4">
                        <img 
                          src={selectedWorldCountry.flag_url} 
                          alt={selectedWorldCountry.name}
                          className="w-20 h-14 object-cover rounded-lg shadow-md"
                        />
                        <div className="flex-1">
                          <h3 className="text-xl font-bold text-gray-900">{selectedWorldCountry.name}</h3>
                          <div className="grid grid-cols-2 gap-x-4 gap-y-1 mt-2 text-sm">
                            <div><strong>Capital:</strong> {selectedWorldCountry.capital}</div>
                            <div><strong>Region:</strong> {selectedWorldCountry.region}</div>
                            <div><strong>Currency:</strong> {selectedWorldCountry.currency}</div>
                            <div><strong>Phone Code:</strong> {selectedWorldCountry.country_code}</div>
                          </div>
                        </div>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            setSelectedWorldCountry(null);
                            setShowCountrySelector(true);
                          }}
                        >
                          Change
                        </Button>
                      </div>
                    </div>
                  )}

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
                        setShowCountrySelector(true);
                      }}
                    >
                      Cancel
                    </Button>
                    <Button type="submit" className="bg-[#5cb85c] hover:bg-[#4cae4c]">
                      {editingCountry ? 'Update' : 'Create'} Country
                    </Button>
                  </div>
                </form>
              )}
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Grid de países configurados */}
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
                        setShowCountrySelector(false);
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