import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { 
  MessageSquare, Send, Server, CheckCircle, AlertCircle, 
  Loader2, Eye, EyeOff, TestTube, Edit, Save, X
} from "lucide-react";
import { motion } from "framer-motion";

export default function SMSSettings() {
  const [testPhone, setTestPhone] = useState("");
  const [testStatus, setTestStatus] = useState(null);
  const [editingTemplate, setEditingTemplate] = useState(null);
  const queryClient = useQueryClient();

  const { data: templates = [], isLoading } = useQuery({
    queryKey: ['smsTemplates'],
    queryFn: () => base44.asServiceRole.entities.SMSTemplate.list(),
  });

  const updateTemplateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.asServiceRole.entities.SMSTemplate.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['smsTemplates'] });
      setEditingTemplate(null);
    },
  });

  const createTemplateMutation = useMutation({
    mutationFn: (data) => base44.asServiceRole.entities.SMSTemplate.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['smsTemplates'] });
    },
  });

  const sendTestSMS = async () => {
    if (!testPhone) return;
    
    setTestStatus('sending');
    try {
      const { data } = await base44.asServiceRole.functions.invoke('sendSMS', {
        to: testPhone,
        message: '✅ JoltCab SMS Test - Configuration successful! Your Twilio integration is working perfectly.'
      });

      if (data.success) {
        setTestStatus('success');
      } else {
        setTestStatus('error');
      }
    } catch (error) {
      setTestStatus('error');
    }
  };

  const handleSaveTemplate = (template) => {
    const charCount = template.message.length;
    const data = {
      ...template,
      char_count: charCount
    };

    if (template.id) {
      updateTemplateMutation.mutate({ id: template.id, data });
    } else {
      createTemplateMutation.mutate(data);
    }
  };

  // Create default templates if none exist
  useEffect(() => {
    if (templates.length === 0 && !isLoading) {
      const defaultTemplates = [
        {
          template_key: 'phone_verification',
          message: 'Your JoltCab verification code is: {{code}}. Valid for 10 minutes. Do not share this code.',
          category: 'authentication',
          variables: ['code'],
          is_active: true
        },
        {
          template_key: 'ride_accepted',
          message: '🚗 Your ride has been accepted! Driver {{driver_name}} is on the way. Track: {{tracking_link}}',
          category: 'rides',
          variables: ['driver_name', 'tracking_link'],
          is_active: true
        },
        {
          template_key: 'driver_arrived',
          message: '📍 Your driver {{driver_name}} has arrived at the pickup location.',
          category: 'rides',
          variables: ['driver_name'],
          is_active: true
        },
        {
          template_key: 'ride_completed',
          message: '✅ Ride completed! Total: ${{amount}}. Thanks for using JoltCab! Rate your driver: {{rating_link}}',
          category: 'rides',
          variables: ['amount', 'rating_link'],
          is_active: true
        },
        {
          template_key: 'payment_receipt',
          message: '💰 Payment of ${{amount}} received. Receipt: {{receipt_link}}',
          category: 'payments',
          variables: ['amount', 'receipt_link'],
          is_active: true
        }
      ];

      defaultTemplates.forEach(template => {
        createTemplateMutation.mutate(template);
      });
    }
  }, [templates, isLoading]);

  const TemplateCard = ({ template }) => {
    const isEditing = editingTemplate?.id === template.id;
    const [editedMessage, setEditedMessage] = useState(template.message);

    const categoryColors = {
      authentication: 'bg-purple-100 text-purple-800',
      rides: 'bg-blue-100 text-blue-800',
      payments: 'bg-green-100 text-green-800',
      notifications: 'bg-orange-100 text-orange-800'
    };

    return (
      <Card className="hover:shadow-lg transition-shadow">
        <CardHeader>
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <CardTitle className="text-lg flex items-center gap-2">
                <MessageSquare className="w-5 h-5 text-[#15B46A]" />
                {template.template_key.replace(/_/g, ' ').toUpperCase()}
              </CardTitle>
              <CardDescription className="mt-2 flex items-center gap-2">
                <Badge className={categoryColors[template.category]}>
                  {template.category}
                </Badge>
                <Badge variant="outline">
                  {template.char_count || template.message.length} chars
                </Badge>
              </CardDescription>
            </div>
            <div className="flex items-center gap-2">
              <Switch
                checked={template.is_active}
                onCheckedChange={(checked) => handleSaveTemplate({ ...template, is_active: checked })}
              />
              {!isEditing ? (
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => {
                    setEditingTemplate(template);
                    setEditedMessage(template.message);
                  }}
                >
                  <Edit className="w-4 h-4" />
                </Button>
              ) : (
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => setEditingTemplate(null)}
                >
                  <X className="w-4 h-4" />
                </Button>
              )}
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {isEditing ? (
            <div className="space-y-4">
              <Textarea
                value={editedMessage}
                onChange={(e) => setEditedMessage(e.target.value)}
                rows={4}
                className="font-mono text-sm"
              />
              <div className="flex items-center justify-between">
                <p className="text-sm text-gray-500">
                  Characters: {editedMessage.length} | 
                  SMS Count: {Math.ceil(editedMessage.length / 160)}
                </p>
                <Button
                  onClick={() => handleSaveTemplate({ ...template, message: editedMessage })}
                  disabled={updateTemplateMutation.isPending}
                  className="bg-[#15B46A] hover:bg-[#0F9456]"
                >
                  {updateTemplateMutation.isPending ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <>
                      <Save className="w-4 h-4 mr-2" />
                      Save
                    </>
                  )}
                </Button>
              </div>
            </div>
          ) : (
            <>
              <p className="text-sm text-gray-700 font-mono bg-gray-50 p-4 rounded-lg whitespace-pre-wrap">
                {template.message}
              </p>
              {template.variables && template.variables.length > 0 && (
                <div className="mt-4 pt-4 border-t">
                  <p className="text-xs text-gray-500 mb-2">Available variables:</p>
                  <div className="flex flex-wrap gap-2">
                    {template.variables.map((variable, idx) => (
                      <Badge key={idx} variant="outline" className="font-mono">
                        {`{{${variable}}}`}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </CardContent>
      </Card>
    );
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center p-12">
        <Loader2 className="w-8 h-8 animate-spin text-[#15B46A]" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold text-gray-900">SMS Settings</h2>
        <p className="text-gray-600 mt-1">Configure Twilio and manage SMS templates</p>
      </div>

      <Tabs defaultValue="templates" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="templates">SMS Templates</TabsTrigger>
          <TabsTrigger value="test">Test SMS</TabsTrigger>
        </TabsList>

        <TabsContent value="templates" className="space-y-4 mt-6">
          <Alert>
            <MessageSquare className="h-4 w-4" />
            <AlertDescription>
              Edit your SMS templates here. Use {`{{variable}}`} syntax for dynamic content.
              Each SMS is 160 characters. Longer messages will be split into multiple SMS.
            </AlertDescription>
          </Alert>

          <div className="grid gap-4">
            {templates.map((template) => (
              <TemplateCard key={template.id} template={template} />
            ))}
          </div>
        </TabsContent>

        <TabsContent value="test" className="space-y-6 mt-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TestTube className="w-5 h-5" />
                Send Test SMS
              </CardTitle>
              <CardDescription>
                Verify your Twilio configuration by sending a test message
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label>Phone Number (with country code)</Label>
                <Input
                  type="tel"
                  placeholder="+1 (555) 123-4567"
                  value={testPhone}
                  onChange={(e) => setTestPhone(e.target.value)}
                />
                <p className="text-xs text-gray-500 mt-1">
                  Format: +1234567890 (include country code)
                </p>
              </div>

              <Button
                onClick={sendTestSMS}
                disabled={!testPhone || testStatus === 'sending'}
                className="w-full bg-[#15B46A] hover:bg-[#0F9456]"
              >
                {testStatus === 'sending' ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Sending...
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4 mr-2" />
                    Send Test SMS
                  </>
                )}
              </Button>

              {testStatus === 'success' && (
                <Alert className="bg-green-50 border-green-200">
                  <CheckCircle className="h-4 w-4 text-green-600" />
                  <AlertDescription className="text-green-800">
                    Test SMS sent successfully! Check your phone.
                  </AlertDescription>
                </Alert>
              )}

              {testStatus === 'error' && (
                <Alert className="bg-red-50 border-red-200">
                  <AlertCircle className="h-4 w-4 text-red-600" />
                  <AlertDescription className="text-red-800">
                    Failed to send SMS. Please check your Twilio configuration in Integration Settings.
                  </AlertDescription>
                </Alert>
              )}

              <Alert>
                <Server className="h-4 w-4" />
                <AlertDescription>
                  <strong>Twilio Configuration Required:</strong><br/>
                  Go to <strong>Integration Settings → SMS</strong> to configure your Twilio credentials:
                  <ul className="list-disc list-inside mt-2 space-y-1">
                    <li>TWILIO_ACCOUNT_SID</li>
                    <li>TWILIO_AUTH_TOKEN</li>
                    <li>TWILIO_PHONE_NUMBER</li>
                  </ul>
                </AlertDescription>
              </Alert>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}