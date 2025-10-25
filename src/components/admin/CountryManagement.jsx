
import React, { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Plus, Globe, Loader2, AlertCircle } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Alert, AlertDescription } from "@/components/ui/alert";

export default function CountryManagement() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingCountry, setEditingCountry] = useState(null);
  const [worldCountries, setWorldCountries] = useState([]);
  const [selectedCountryCode, setSelectedCountryCode] = useState("");
  const [loadingWorldCountries, setLoadingWorldCountries] = useState(true);
  const [worldCountriesError, setWorldCountriesError] = useState(null);
  const queryClient = useQueryClient();

  // Cargar países del mundo al montar
  useEffect(() => {
    loadWorldCountries();
  }, []);

  const loadWorldCountries = async () => {
    console.log("🌍 Starting to load world countries...");
    setLoadingWorldCountries(true);
    setWorldCountriesError(null);
    
    try {
      // Intentar con RestCountries API
      console.log("📡 Fetching from RestCountries API...");
      const response = await fetch('https://restcountries.com/v3.1/all');
      
      if (!response.ok) {
        throw new Error(`API returned status ${response.status}`);
      }
      
      const data = await response.json();
      console.log("✅ Received data:", data.length, "countries");
      
      const formattedCountries = data.map(country => {
        const currencies = country.currencies || {};
        const currencyCode = Object.keys(currencies)[0] || 'USD';
        const currencyData = currencies[currencyCode] || {};
        
        const idd = country.idd || {};
        const root = idd.root || '';
        const suffixes = idd.suffixes || [];
        const countryCode = root + (suffixes.length > 0 ? suffixes[0] : '');
        
        return {
          name: country.name.common,
          official_name: country.name.official,
          flag_url: country.flags.png || country.flags.svg || '',
          currency: currencyCode,
          currency_name: currencyData.name || '',
          currency_sign: currencyData.symbol || '$',
          country_code: countryCode,
          alpha2: country.cca2,
          alpha3: country.cca3,
        };
      }).sort((a, b) => a.name.localeCompare(b.name));

      console.log("✅ Formatted", formattedCountries.length, "countries");
      console.log("🔍 Sample country:", formattedCountries[0]);
      
      setWorldCountries(formattedCountries);
      setLoadingWorldCountries(false);
      
    } catch (error) {
      console.error("❌ Error loading world countries:", error);
      setWorldCountriesError(error.message);
      setLoadingWorldCountries(false);
      
      // Fallback: usar países hardcodeados
      console.log("⚠️ Using fallback countries...");
      setWorldCountries([
        {
          name: 'United States',
          flag_url: 'https://flagcdn.com/w320/us.png',
          currency: 'USD',
          currency_sign: '$',
          country_code: '+1',
          alpha2: 'US'
        },
        {
          name: 'United Kingdom',
          flag_url: 'https://flagcdn.com/w320/gb.png',
          currency: 'GBP',
          currency_sign: '£',
          country_code: '+44',
          alpha2: 'GB'
        },
        {
          name: 'Canada',
          flag_url: 'https://flagcdn.com/w320/ca.png',
          currency: 'CAD',
          currency_sign: '$',
          country_code: '+1',
          alpha2: 'CA'
        },
        {
          name: 'Mexico',
          flag_url: 'https://flagcdn.com/w320/mx.png',
          currency: 'MXN',
          currency_sign: '$',
          country_code: '+52',
          alpha2: 'MX'
        },
        {
          name: 'Spain',
          flag_url: 'https://flagcdn.com/w320/es.png',
          currency: 'EUR',
          currency_sign: '€',
          country_code: '+34',
          alpha2: 'ES'
        },
        {
          name: 'France',
          flag_url: 'https://flagcdn.com/w320/fr.png',
          currency: 'EUR',
          currency_sign: '€',
          country_code: '+33',
          alpha2: 'FR'
        },
        {
          name: 'Germany',
          flag_url: 'https://flagcdn.com/w320/de.png',
          currency: 'EUR',
          currency_sign: '€',
          country_code: '+49',
          alpha2: 'DE'
        },
        {
          name: 'Italy',
          flag_url: 'https://flagcdn.com/w320/it.png',
          currency: 'EUR',
          currency_sign: '€',
          country_code: '+39',
          alpha2: 'IT'
        },
        {
          name: 'Brazil',
          flag_url: 'https://flagcdn.com/w320/br.png',
          currency: 'BRL',
          currency_sign: 'R$',
          country_code: '+55',
          alpha2: 'BR'
        },
        {
          name: 'Argentina',
          flag_url: 'https://flagcdn.com/w320/ar.png',
          currency: 'ARS',
          currency_sign: '$',
          country_code: '+54',
          alpha2: 'AR'
        },
        {
          name: 'Colombia',
          flag_url: 'https://flagcdn.com/w320/co.png',
          currency: 'COP',
          currency_sign: '$',
          country_code: '+57',
          alpha2: 'CO'
        },
        {
          name: 'Chile',
          flag_url: 'https://flagcdn.com/w320/cl.png',
          currency: 'CLP',
          currency_sign: '$',
          country_code: '+56',
          alpha2: 'CL'
        },
        {
          name: 'Peru',
          flag_url: 'https://flagcdn.com/w320/pe.png',
          currency: 'PEN',
          currency_sign: 'S/',
          country_code: '+51',
          alpha2: 'PE'
        },
        {
          name: 'Japan',
          flag_url: 'https://flagcdn.com/w320/jp.png',
          currency: 'JPY',
          currency_sign: '¥',
          country_code: '+81',
          alpha2: 'JP'
        },
        {
          name: 'China',
          flag_url: 'https://flagcdn.com/w320/cn.png',
          currency: 'CNY',
          currency_sign: '¥',
          country_code: '+86',
          alpha2: 'CN'
        },
        {
          name: 'India',
          flag_url: 'https://flagcdn.com/w320/in.png',
          currency: 'INR',
          currency_sign: '₹',
          country_code: '+91',
          alpha2: 'IN'
        },
        {
          name: 'Australia',
          flag_url: 'https://flagcdn.com/w320/au.png',
          currency: 'AUD',
          currency_sign: '$',
          country_code: '+61',
          alpha2: 'AU'
        },
        {
          name: 'South Africa',
          flag_url: 'https://flagcdn.com/w320/za.png',
          currency: 'ZAR',
          currency_sign: 'R',
          country_code: '+27',
          alpha2: 'ZA'
        },
      ].sort((a, b) => a.name.localeCompare(b.name)));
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
    console.log("🎯 Selected country code:", countryCode);
    setSelectedCountryCode(countryCode);
    const country = worldCountries.find(c => c.alpha2 === countryCode);
    console.log("🎯 Found country:", country);
    
    if (country) {
      // Auto-llenar el formulario
      const nameInput = document.getElementById('country_name');
      const flagInput = document.getElementById('flag_url');
      const currencyInput = document.getElementById('currency');
      const signInput = document.getElementById('currency_sign');
      const codeInput = document.getElementById('country_code');
      
      if (nameInput) nameInput.value = country.name;
      if (flagInput) flagInput.value = country.flag_url;
      if (currencyInput) currencyInput.value = country.currency;
      if (signInput) signInput.value = country.currency_sign;
      if (codeInput) codeInput.value = country.country_code;
      
      console.log("✅ Form auto-filled");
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
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>{editingCountry ? 'Edit Country' : 'Add New Country'}</DialogTitle>
              </DialogHeader>
              
              <form onSubmit={handleSubmit} className="space-y-4 pt-4">
                {/* DROPDOWN DE PAÍSES */}
                {!editingCountry && (
                  <div>
                    <Label>Select Country from World Map *</Label>
                    
                    {loadingWorldCountries ? (
                      <div className="flex items-center justify-center p-4 border rounded-md text-sm text-gray-600">
                        <Loader2 className="w-4 h-4 animate-spin mr-2" />
                        Loading countries...
                      </div>
                    ) : worldCountriesError ? (
                      <Alert variant="destructive" className="mt-2">
                        <AlertCircle className="h-4 w-4" />
                        <AlertDescription>
                          Error loading countries: {worldCountriesError}. Using fallback list.
                        </AlertDescription>
                      </Alert>
                    ) : null}
                    
                    <Select 
                      value={selectedCountryCode} 
                      onValueChange={handleCountrySelect}
                      disabled={loadingWorldCountries}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder={
                          loadingWorldCountries 
                            ? "Loading countries..." 
                            : `Choose from ${worldCountries.length} countries...`
                        } />
                      </SelectTrigger>
                      <SelectContent className="max-h-[300px]">
                        {worldCountries.map((country) => (
                          <SelectItem key={country.alpha2} value={country.alpha2}>
                            <div className="flex items-center gap-2">
                              <img 
                                src={country.flag_url} 
                                alt={country.name} 
                                className="w-6 h-4 object-cover" 
                                onError={(e) => {
                                  e.target.style.display = 'none'; // Hide broken images
                                }}
                              />
                              <span>{country.name}</span>
                            </div>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    
                    <p className="text-xs text-gray-500 mt-1">
                      {worldCountries.length} countries available
                    </p>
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
