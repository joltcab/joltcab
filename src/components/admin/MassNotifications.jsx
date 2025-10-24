import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { 
  Send, Users, Car, Briefcase, Hotel, Radio, Bell, Mail, 
  MessageSquare, Loader2, CheckCircle, AlertCircle, Filter,
  Globe, MapPin
} from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { motion, AnimatePresence } from "framer-motion";

export default function MassNotifications() {
  const [recipientType, setRecipientType] = useState("user");
  const [filterCountry, setFilterCountry] = useState("all");
  const [filterCity, setFilterCity] = useState("all");
  const [channels, setChannels] = useState({
    push: true,
    email: false,
    sms: false
  });
  const [message, setMessage] = useState("");
  const [title, setTitle] = useState("");
  const [selectedUsers, setSelectedUsers] = useState(new Set());
  const [selectAll, setSelectAll] = useState(false);
  const [sendStatus, setSendStatus] = useState(null);

  // Fetch countries
  const { data: countries = [] } = useQuery({
    queryKey: ['countries'],
    queryFn: () => base44.asServiceRole.entities.Country.filter({ business_status: true }),
  });

  // Fetch cities
  const { data: cities = [] } = useQuery({
    queryKey: ['cities', filterCountry],
    queryFn: () => {
      if (filterCountry === 'all') {
        return base44.asServiceRole.entities.City.filter({ business_status: true });
      }
      return base44.asServiceRole.entities.City.filter({ 
        country_id: filterCountry,
        business_status: true 
      });
    },
  });

  // Fetch users based on filters
  const { data: users = [], isLoading: loadingUsers } = useQuery({
    queryKey: ['massNotificationUsers', recipientType, filterCountry, filterCity],
    queryFn: async () => {
      let allUsers = [];
      
      if (recipientType === "user") {
        allUsers = await base44.asServiceRole.entities.User.filter({ role: "user" });
      } else if (recipientType === "driver") {
        allUsers = await base44.asServiceRole.entities.User.filter({ role: "driver" });
      } else if (recipientType === "corporate") {
        allUsers = await base44.asServiceRole.entities.User.filter({ role: "corporate" });
      } else if (recipientType === "hotel") {
        allUsers = await base44.asServiceRole.entities.User.filter({ role: "hotel" });
      } else if (recipientType === "dispatcher") {
        allUsers = await base44.asServiceRole.entities.User.filter({ role: "dispatcher" });
      } else if (recipientType === "all") {
        allUsers = await base44.asServiceRole.entities.User.list();
      }

      // Filter by country/city if needed
      if (filterCountry !== 'all') {
        allUsers = allUsers.filter(u => u.country === filterCountry);
      }
      if (filterCity !== 'all') {
        allUsers = allUsers.filter(u => u.city === filterCity);
      }

      return allUsers;
    },
  });

  const sendMassNotificationMutation = useMutation({
    mutationFn: async (data) => {
      const response = await base44.asServiceRole.functions.invoke('sendMassNotification', data);
      return response.data;
    },
    onSuccess: (data) => {
      setSendStatus('success');
      setMessage("");
      setTitle("");
      setSelectedUsers(new Set());
      setSelectAll(false);
    },
    onError: () => {
      setSendStatus('error');
    },
  });

  const handleToggleUser = (userId) => {
    const newSelected = new Set(selectedUsers);
    if (newSelected.has(userId)) {
      newSelected.delete(userId);
    } else {
      newSelected.add(userId);
    }
    setSelectedUsers(newSelected);
    setSelectAll(newSelected.size === users.length);
  };

  const handleSelectAll = (checked) => {
    setSelectAll(checked);
    if (checked) {
      setSelectedUsers(new Set(users.map(u => u.id)));
    } else {
      setSelectedUsers(new Set());
    }
  };

  const handleSend = () => {
    if (!title.trim() || !message.trim()) {
      alert("Please enter title and message");
      return;
    }

    if (selectedUsers.size === 0) {
      alert("Please select at least one recipient");
      return;
    }

    if (!channels.push && !channels.email && !channels.sms) {
      alert("Please select at least one notification channel");
      return;
    }

    const recipientEmails = users
      .filter(u => selectedUsers.has(u.id))
      .map(u => u.email);

    sendMassNotificationMutation.mutate({
      recipient_emails: recipientEmails,
      title,
      message,
      channels: {
        push: channels.push,
        email: channels.email,
        sms: channels.sms
      }
    });
  };

  const getRecipientIcon = () => {
    const icons = {
      user: Users,
      driver: Car,
      corporate: Briefcase,
      hotel: Hotel,
      dispatcher: Radio,
      all: Globe
    };
    return icons[recipientType] || Users;
  };

  const RecipientIcon = getRecipientIcon();

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold text-gray-900">Mass Notifications</h2>
        <p className="text-gray-600 mt-1">Send notifications to multiple users at once</p>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Left Panel - Configuration */}
        <div className="lg:col-span-2 space-y-6">
          {/* Recipient Type */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <RecipientIcon className="w-5 h-5" />
                Select Recipients
              </CardTitle>
              <CardDescription>Choose who will receive this notification</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                {[
                  { value: "user", label: "Passengers", icon: Users },
                  { value: "driver", label: "Drivers", icon: Car },
                  { value: "corporate", label: "Corporate", icon: Briefcase },
                  { value: "hotel", label: "Hotels", icon: Hotel },
                  { value: "dispatcher", label: "Dispatchers", icon: Radio },
                  { value: "all", label: "All Users", icon: Globe }
                ].map(({ value, label, icon: Icon }) => (
                  <button
                    key={value}
                    onClick={() => setRecipientType(value)}
                    className={`p-4 rounded-xl border-2 transition-all ${
                      recipientType === value
                        ? 'border-[#15B46A] bg-green-50'
                        : 'border-gray-200 hover:border-[#15B46A]'
                    }`}
                  >
                    <Icon className={`w-6 h-6 mx-auto mb-2 ${
                      recipientType === value ? 'text-[#15B46A]' : 'text-gray-400'
                    }`} />
                    <p className={`text-sm font-semibold ${
                      recipientType === value ? 'text-[#15B46A]' : 'text-gray-600'
                    }`}>
                      {label}
                    </p>
                  </button>
                ))}
              </div>

              {/* Filters */}
              <div className="grid md:grid-cols-2 gap-4 pt-4 border-t">
                <div>
                  <Label className="flex items-center gap-2 mb-2">
                    <Globe className="w-4 h-4" />
                    Filter by Country
                  </Label>
                  <Select value={filterCountry} onValueChange={setFilterCountry}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Countries</SelectItem>
                      {countries.map(country => (
                        <SelectItem key={country.id} value={country.id}>
                          {country.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label className="flex items-center gap-2 mb-2">
                    <MapPin className="w-4 h-4" />
                    Filter by City
                  </Label>
                  <Select value={filterCity} onValueChange={setFilterCity}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Cities</SelectItem>
                      {cities.map(city => (
                        <SelectItem key={city.id} value={city.id}>
                          {city.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Notification Channels */}
          <Card>
            <CardHeader>
              <CardTitle>Notification Channels</CardTitle>
              <CardDescription>Select how to deliver this notification</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid md:grid-cols-3 gap-4">
                <div className={`p-4 rounded-xl border-2 transition-all cursor-pointer ${
                  channels.push ? 'border-[#15B46A] bg-green-50' : 'border-gray-200'
                }`} onClick={() => setChannels({...channels, push: !channels.push})}>
                  <div className="flex items-center gap-3">
                    <Checkbox checked={channels.push} />
                    <div>
                      <div className="flex items-center gap-2">
                        <Bell className="w-4 h-4" />
                        <p className="font-semibold">Push</p>
                      </div>
                      <p className="text-xs text-gray-600">Mobile notifications</p>
                    </div>
                  </div>
                </div>

                <div className={`p-4 rounded-xl border-2 transition-all cursor-pointer ${
                  channels.email ? 'border-[#15B46A] bg-green-50' : 'border-gray-200'
                }`} onClick={() => setChannels({...channels, email: !channels.email})}>
                  <div className="flex items-center gap-3">
                    <Checkbox checked={channels.email} />
                    <div>
                      <div className="flex items-center gap-2">
                        <Mail className="w-4 h-4" />
                        <p className="font-semibold">Email</p>
                      </div>
                      <p className="text-xs text-gray-600">Email notifications</p>
                    </div>
                  </div>
                </div>

                <div className={`p-4 rounded-xl border-2 transition-all cursor-pointer ${
                  channels.sms ? 'border-[#15B46A] bg-green-50' : 'border-gray-200'
                }`} onClick={() => setChannels({...channels, sms: !channels.sms})}>
                  <div className="flex items-center gap-3">
                    <Checkbox checked={channels.sms} />
                    <div>
                      <div className="flex items-center gap-2">
                        <MessageSquare className="w-4 h-4" />
                        <p className="font-semibold">SMS</p>
                      </div>
                      <p className="text-xs text-gray-600">Text messages</p>
                    </div>
                  </div>
                </div>
              </div>

              <Alert>
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>
                  <strong>Note:</strong> SMS notifications will incur additional costs. 
                  Make sure you have configured Twilio in Integration Settings.
                </AlertDescription>
              </Alert>
            </CardContent>
          </Card>

          {/* Message Composer */}
          <Card>
            <CardHeader>
              <CardTitle>Compose Message</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label>Notification Title</Label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Enter notification title"
                  className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-[#15B46A]"
                  maxLength={100}
                />
                <p className="text-xs text-gray-500 mt-1">{title.length}/100 characters</p>
              </div>

              <div>
                <Label>Message</Label>
                <Textarea
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Type your message here..."
                  rows={6}
                  maxLength={500}
                />
                <p className="text-xs text-gray-500 mt-1">
                  {message.length}/500 characters
                  {channels.sms && ` • ${Math.ceil(message.length / 160)} SMS`}
                </p>
              </div>

              <Button
                onClick={handleSend}
                disabled={sendMassNotificationMutation.isPending || selectedUsers.size === 0}
                className="w-full bg-[#15B46A] hover:bg-[#0F9456] h-12 text-lg"
              >
                {sendMassNotificationMutation.isPending ? (
                  <>
                    <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                    Sending to {selectedUsers.size} users...
                  </>
                ) : (
                  <>
                    <Send className="w-5 h-5 mr-2" />
                    Send to {selectedUsers.size} Selected User{selectedUsers.size !== 1 ? 's' : ''}
                  </>
                )}
              </Button>

              {sendStatus === 'success' && (
                <Alert className="bg-green-50 border-green-200">
                  <CheckCircle className="h-4 w-4 text-green-600" />
                  <AlertDescription className="text-green-800">
                    Notifications sent successfully!
                  </AlertDescription>
                </Alert>
              )}

              {sendStatus === 'error' && (
                <Alert className="bg-red-50 border-red-200">
                  <AlertCircle className="h-4 w-4 text-red-600" />
                  <AlertDescription className="text-red-800">
                    Failed to send notifications. Please try again.
                  </AlertDescription>
                </Alert>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Right Panel - User List */}
        <div>
          <Card className="sticky top-6">
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span>Recipients</span>
                <Badge className="bg-[#15B46A]">
                  {selectedUsers.size} / {users.length}
                </Badge>
              </CardTitle>
              <CardDescription>
                {loadingUsers ? "Loading users..." : `Select recipients from ${users.length} total`}
              </CardDescription>
            </CardHeader>
            <CardContent>
              {loadingUsers ? (
                <div className="flex items-center justify-center py-12">
                  <Loader2 className="w-8 h-8 animate-spin text-[#15B46A]" />
                </div>
              ) : (
                <>
                  <div className="flex items-center gap-2 p-3 bg-gray-50 rounded-lg mb-4">
                    <Checkbox
                      checked={selectAll}
                      onCheckedChange={handleSelectAll}
                      id="select-all"
                    />
                    <Label htmlFor="select-all" className="cursor-pointer font-semibold">
                      Select All ({users.length})
                    </Label>
                  </div>

                  <div className="space-y-2 max-h-96 overflow-y-auto">
                    {users.length === 0 ? (
                      <div className="text-center py-8 text-gray-500">
                        <Users className="w-12 h-12 mx-auto mb-2 text-gray-300" />
                        <p>No users match the selected filters</p>
                      </div>
                    ) : (
                      users.map((user) => (
                        <div
                          key={user.id}
                          className={`p-3 rounded-lg border transition-all cursor-pointer ${
                            selectedUsers.has(user.id)
                              ? 'border-[#15B46A] bg-green-50'
                              : 'border-gray-200 hover:border-[#15B46A]'
                          }`}
                          onClick={() => handleToggleUser(user.id)}
                        >
                          <div className="flex items-center gap-3">
                            <Checkbox checked={selectedUsers.has(user.id)} />
                            <div className="flex-1 min-w-0">
                              <p className="font-semibold text-sm truncate">
                                {user.full_name || "No name"}
                              </p>
                              <p className="text-xs text-gray-600 truncate">{user.email}</p>
                            </div>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}