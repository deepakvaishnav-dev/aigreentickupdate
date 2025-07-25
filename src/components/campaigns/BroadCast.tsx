import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import {
  Send,
  Calendar,
  Radio,
  Users,
  MessageSquare,
  Settings,
  Info,
  Clock,
  CheckCircle,
} from 'lucide-react';

function Broadcast() {
  const [selectedTemplate, setSelectedTemplate] = useState('');
  const [campaignName, setCampaignName] = useState('');
  const [selectedCountry, setSelectedCountry] = useState('India');
  const [numbers, setNumbers] = useState('');
  const [message, setMessage] = useState('');
  const [currentStep, setCurrentStep] = useState(1);

  // Mock data for templates
  const templates = [
    { id: '1', name: 'Welcome Message', category: 'Onboarding' },
    { id: '2', name: 'Promotional Offer', category: 'Marketing' },
    { id: '3', name: 'Event Reminder', category: 'Notifications' },
    { id: '4', name: 'Follow-up Message', category: 'Support' },
  ];

  const countries = [
    'India',
    'United States',
    'United Kingdom',
    'Canada',
    'Australia',
    'Germany',
    'France',
  ];

  const steps = [
    { id: 1, title: 'Template & Campaign', icon: Settings },
    { id: 2, title: 'Recipients', icon: Users },
    { id: 3, title: 'Message Content', icon: MessageSquare },
    { id: 4, title: 'Review & Send', icon: Send },
  ];

  const recipientCount = numbers.split(/[\n,]/).filter((n) => n.trim()).length;
  const isFormValid = selectedTemplate && campaignName && numbers && message;

  return (
    <div className="min-h-screen p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header Section */}
        <div className="space-y-2">
          <div className="flex gap-3 items-center">
            <div className="bg-primary p-3 rounded-xl">
              <Radio className="h-8 w-8 text-primary-foreground" />
            </div>
            <div className="flex flex-col gap-1">
              <h1 className="text-3xl font-bold text-foreground">
                WhatsApp Broadcast Campaign
              </h1>
              <p className="text-muted-foreground">
                Send official template messages to multiple recipients
              </p>
            </div>
          </div>
        </div>

        {/* Progress Steps */}
        <Card className="shadow-lg border-0 bg-card">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              {steps.map((step, index) => {
                const StepIcon = step.icon;
                const isActive = currentStep === step.id;
                const isCompleted = currentStep > step.id;

                return (
                  <div key={step.id} className="flex items-center">
                    <div className="flex flex-col items-center">
                      <div
                        className={`w-12 h-12 rounded-full flex items-center justify-center border-2 ${
                          isCompleted
                            ? 'bg-primary text-primary-foreground border-primary'
                            : isActive
                            ? 'bg-primary text-primary-foreground border-primary'
                            : 'bg-muted text-muted-foreground border-border'
                        }`}
                      >
                        {isCompleted ? (
                          <CheckCircle className="h-6 w-6" />
                        ) : (
                          <StepIcon className="h-6 w-6" />
                        )}
                      </div>
                      <span
                        className={`text-xs mt-2 font-medium ${
                          isActive ? 'text-primary' : 'text-muted-foreground'
                        }`}
                      >
                        {step.title}
                      </span>
                    </div>
                    {index < steps.length - 1 && (
                      <div
                        className={`w-16 h-0.5 mx-4 ${
                          isCompleted ? 'bg-primary' : 'bg-border'
                        }`}
                      />
                    )}
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Campaign Setup */}
            <Card className="shadow-lg border-0 bg-card">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg text-card-foreground">
                  <Settings className="h-5 w-5" />
                  Campaign Configuration
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label className="text-sm font-medium text-card-foreground">
                      Template Selection *
                    </Label>
                    <Select
                      value={selectedTemplate}
                      onValueChange={setSelectedTemplate}
                    >
                      <SelectTrigger className="bg-card border-input text-card-foreground">
                        <SelectValue placeholder="Choose an approved template" />
                      </SelectTrigger>
                      <SelectContent className="bg-popover border-border">
                        {templates.map((template) => (
                          <SelectItem
                            key={template.id}
                            value={template.id}
                            className="text-popover-foreground"
                          >
                            <div className="flex flex-col">
                              <span>{template.name}</span>
                              <span className="text-xs text-muted-foreground">
                                {template.category}
                              </span>
                            </div>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <p className="text-xs text-muted-foreground">
                      Only pre-approved templates can be used for official
                      messages
                    </p>
                  </div>

                  <div className="space-y-2">
                    <Label className="text-sm font-medium text-card-foreground">
                      Campaign Name *
                    </Label>
                    <Input
                      placeholder="e.g., New Year Promotion 2025"
                      value={campaignName}
                      onChange={(e) => setCampaignName(e.target.value)}
                      className="bg-card border-input text-card-foreground"
                    />
                    <p className="text-xs text-muted-foreground">
                      Internal name for tracking and analytics
                    </p>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label className="text-sm font-medium text-card-foreground">
                    Target Country
                  </Label>
                  <Select
                    value={selectedCountry}
                    onValueChange={setSelectedCountry}
                  >
                    <SelectTrigger className="bg-card border-input text-card-foreground max-w-xs">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-popover border-border">
                      {countries.map((country) => (
                        <SelectItem
                          key={country}
                          value={country}
                          className="text-popover-foreground"
                        >
                          {country}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </CardContent>
            </Card>

            {/* Recipients */}
            <Card className="shadow-lg border-0 bg-card">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg text-card-foreground">
                  <Users className="h-5 w-5" />
                  Recipient List
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label className="text-sm font-medium text-card-foreground">
                      Phone Numbers *
                    </Label>
                    <Textarea
                      placeholder="Enter phone numbers in the following formats:&#10;+91 9876543210&#10;+91 8765432109&#10;+1 555-123-4567&#10;&#10;• One number per line&#10;• Include country code&#10;• Support multiple formats"
                      value={numbers}
                      onChange={(e) => setNumbers(e.target.value)}
                      className="min-h-[140px] bg-card border-input text-card-foreground"
                    />
                    <div className="flex flex-wrap gap-4 text-xs text-muted-foreground">
                      <span>• One number per line or comma-separated</span>
                      <span>• Include country codes (+91, +1, etc.)</span>
                      <span>• Maximum 1000 recipients per campaign</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Message Content */}
            <Card className="shadow-lg border-0 bg-card">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg text-card-foreground">
                  <MessageSquare className="h-5 w-5" />
                  Message Content
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label className="text-sm font-medium text-card-foreground">
                      Message Body *
                    </Label>
                    <Textarea
                      placeholder="Write your message here...&#10;&#10;You can use variables like:&#10;{{name}} - Recipient's name&#10;{{company}} - Company name&#10;{{date}} - Current date&#10;&#10;Keep it concise and engaging!"
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      className="min-h-[200px] bg-card border-input text-card-foreground"
                    />
                    <div className="flex justify-between text-xs text-muted-foreground">
                      <span>Maximum 1024 characters for template messages</span>
                      <span>{message.length}/1024 characters</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Campaign Summary */}
            <Card className="shadow-lg border-0 bg-accent">
              <CardHeader>
                <CardTitle className="text-lg text-accent-foreground">
                  Campaign Summary
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">
                      Template:
                    </span>
                    <Badge
                      variant="secondary"
                      className="bg-secondary text-secondary-foreground"
                    >
                      {selectedTemplate
                        ? templates.find((t) => t.id === selectedTemplate)?.name
                        : 'Not selected'}
                    </Badge>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">
                      Campaign:
                    </span>
                    <span className="text-sm font-medium text-accent-foreground">
                      {campaignName || 'Unnamed'}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">
                      Country:
                    </span>
                    <span className="text-sm font-medium text-accent-foreground">
                      {selectedCountry}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">
                      Recipients:
                    </span>
                    <Badge
                      variant="outline"
                      className="bg-primary text-primary-foreground border-border"
                    >
                      {recipientCount > 0 ? recipientCount : 0}
                    </Badge>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Important Notes */}
            <Card className="shadow-lg border-0 bg-card">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg text-card-foreground">
                  <Info className="h-5 w-5" />
                  Important Notes
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-sm text-muted-foreground">
                <div className="flex gap-2">
                  <span>•</span>
                  <span>
                    Only use pre-approved templates to avoid account
                    restrictions
                  </span>
                </div>
                <div className="flex gap-2">
                  <span>•</span>
                  <span>Recipients must have opted-in to receive messages</span>
                </div>
                <div className="flex gap-2">
                  <span>•</span>
                  <span>
                    Messages are sent immediately and cannot be recalled
                  </span>
                </div>
                <div className="flex gap-2">
                  <span>•</span>
                  <span>Monitor delivery reports in Campaign History</span>
                </div>
              </CardContent>
            </Card>

            {/* Action Buttons */}
            <Card className="shadow-lg border-0 bg-card">
              <CardContent className="pt-6">
                <div className="space-y-3">
                  <Button
                    className="w-full bg-primary hover:bg-primary/90 text-primary-foreground"
                    disabled={!isFormValid}
                  >
                    <Send className="h-4 w-4 mr-2" />
                    Send Campaign Now
                  </Button>

                  <Button
                    variant="outline"
                    className="w-full bg-secondary text-secondary-foreground hover:bg-secondary/80 border-border"
                    disabled={!isFormValid}
                  >
                    <Clock className="h-4 w-4 mr-2" />
                    Schedule for Later
                  </Button>

                  <Button
                    variant="ghost"
                    className="w-full text-muted-foreground hover:bg-accent hover:text-accent-foreground"
                  >
                    Save as Draft
                  </Button>
                </div>

                {!isFormValid && (
                  <div className="mt-4 p-3 bg-muted rounded-lg">
                    <p className="text-xs text-muted-foreground flex items-center gap-2">
                      <Info className="h-3 w-3" />
                      Complete all required fields to proceed
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Estimated Reach */}
            {recipientCount > 0 && (
              <Card className="shadow-lg bg-accent border-border">
                <CardContent className="pt-6">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-accent-foreground">
                      {recipientCount}
                    </div>
                    <div className="text-sm text-accent-foreground mb-2">
                      Recipients Ready
                    </div>
                    <div className="text-xs text-muted-foreground">
                      Estimated delivery: 2-5 minutes
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default Broadcast;
