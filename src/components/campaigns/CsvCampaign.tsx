import React, { useState, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import {
  Upload,
  FileSpreadsheet,
  Calendar,
  Send,
  X,
  Settings,
  MessageSquare,
  Database,
} from 'lucide-react';

function CsvCampaign() {
  const [template, setTemplate] = useState('');
  const [campaignName, setCampaignName] = useState('');
  const [country, setCountry] = useState('India');
  const [message, setMessage] = useState('');
  const [mobileColumn, setMobileColumn] = useState('');
  const [uploadedFile, setUploadedFile] = useState(null);
  const [isDragOver, setIsDragOver] = useState(false);
  const fileInputRef = useRef(null);

  // Mock data
  const templates = [
    { id: '1', name: 'Welcome Message Template' },
    { id: '2', name: 'Promotional Offer Template' },
    { id: '3', name: 'Event Reminder Template' },
    { id: '4', name: 'Follow-up Message Template' },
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

  const columnOptions = [
    { value: 'A', label: 'Column A - Phone Number' },
    { value: 'B', label: 'Column B - Name' },
    { value: 'C', label: 'Column C - Email' },
    { value: 'D', label: 'Column D - Company' },
    { value: 'E', label: 'Column E - Custom Field' },
  ];

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragOver(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragOver(false);
    const files = e.dataTransfer.files;
    if (files && files[0]) {
      setUploadedFile(files[0]);
    }
  };

  const handleFileSelect = (e) => {
    const files = e.target.files;
    if (files && files[0]) {
      setUploadedFile(files[0]);
    }
  };

  const handleRemoveFile = () => {
    setUploadedFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const isFormValid =
    template && campaignName && message && uploadedFile && mobileColumn;

  return (
    <div className="min-h-screen  p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header Section */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-4">
            <div className="bg-primary p-3 rounded-xl">
              <FileSpreadsheet className="h-8 w-8 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-4xl font-bold text-foreground">
                WhatsApp CSV Campaign
              </h1>
              <p className="text-lg text-muted-foreground mt-1">
                Send dynamic messages using CSV/Excel files
              </p>
            </div>
          </div>
          <Card className="bg-card border-border">
            <CardContent className="p-4">
              <div className="flex items-center gap-6 text-sm">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 bg-primary rounded-full"></div>
                  <span className="text-muted-foreground">Official API</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 bg-chart-2 rounded-full"></div>
                  <span className="text-muted-foreground">Bulk Messaging</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 bg-chart-3 rounded-full"></div>
                  <span className="text-muted-foreground">Dynamic Content</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Instructions */}
          <Card className="bg-accent border-accent mt-4">
            <CardContent className="p-6">
              <h3 className="font-semibold text-accent-foreground mb-4 flex items-center gap-2">
                <Settings className="h-4 w-4" />
                Quick Setup Instructions
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 text-sm">
                <div className="flex items-start gap-3">
                  <div className="bg-primary text-primary-foreground rounded-full w-6 h-6 flex items-center justify-center text-xs font-bold">
                    1
                  </div>
                  <div>
                    <p className="font-medium text-accent-foreground">
                      Choose Template
                    </p>
                    <p className="text-muted-foreground">
                      Select a pre-designed message template
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="bg-primary text-primary-foreground rounded-full w-6 h-6 flex items-center justify-center text-xs font-bold">
                    2
                  </div>
                  <div>
                    <p className="font-medium text-accent-foreground">
                      Upload CSV/Excel
                    </p>
                    <p className="text-muted-foreground">
                      Include phone numbers and dynamic data
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="bg-primary text-primary-foreground rounded-full w-6 h-6 flex items-center justify-center text-xs font-bold">
                    3
                  </div>
                  <div>
                    <p className="font-medium text-accent-foreground">
                      Customize Message
                    </p>
                    <p className="text-muted-foreground">
                      Use variables like {'{ name }'} for personalization
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="bg-primary text-primary-foreground rounded-full w-6 h-6 flex items-center justify-center text-xs font-bold">
                    4
                  </div>
                  <div>
                    <p className="font-medium text-accent-foreground">
                      Send or Schedule
                    </p>
                    <p className="text-muted-foreground">
                      Launch immediately or set future date
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
          {/* Left Column - Configuration */}
          <div className="xl:col-span-2 space-y-6">
            {/* Campaign Settings */}
            <Card className="shadow-lg border-0 bg-card">
              <CardHeader>
                <div className="flex items-center gap-2">
                  <Settings className="h-5 w-5 text-primary" />
                  <CardTitle className="text-xl font-semibold text-card-foreground">
                    Campaign Configuration
                  </CardTitle>
                </div>
              </CardHeader>
              <CardContent className="p-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label
                      htmlFor="template"
                      className="text-sm font-medium text-card-foreground"
                    >
                      Message Template
                    </Label>
                    <Select value={template} onValueChange={setTemplate}>
                      <SelectTrigger
                        id="template"
                        className="h-12 bg-card border-input text-card-foreground"
                      >
                        <SelectValue placeholder="Choose your template..." />
                      </SelectTrigger>
                      <SelectContent className="bg-popover border-border">
                        {templates.map((temp) => (
                          <SelectItem
                            key={temp.id}
                            value={temp.id}
                            className="text-popover-foreground"
                          >
                            {temp.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label
                      htmlFor="campaign"
                      className="text-sm font-medium text-card-foreground"
                    >
                      Campaign Name
                    </Label>
                    <Input
                      id="campaign"
                      value={campaignName}
                      onChange={(e) => setCampaignName(e.target.value)}
                      placeholder="Enter campaign name..."
                      className="h-12 bg-card border-input text-card-foreground"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label
                      htmlFor="country"
                      className="text-sm font-medium text-card-foreground"
                    >
                      Target Country
                    </Label>
                    <Select value={country} onValueChange={setCountry}>
                      <SelectTrigger
                        id="country"
                        className="h-12 bg-card border-input text-card-foreground"
                      >
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="bg-popover border-border">
                        {countries.map((countryOption) => (
                          <SelectItem
                            key={countryOption}
                            value={countryOption}
                            className="text-popover-foreground"
                          >
                            {countryOption}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label
                      htmlFor="column"
                      className="text-sm font-medium text-card-foreground"
                    >
                      Mobile Number Column{' '}
                      <span className="text-destructive">*</span>
                    </Label>
                    <Select
                      value={mobileColumn}
                      onValueChange={setMobileColumn}
                    >
                      <SelectTrigger
                        id="column"
                        className="h-12 bg-card border-input text-card-foreground"
                      >
                        <SelectValue placeholder="Select column..." />
                      </SelectTrigger>
                      <SelectContent className="bg-popover border-border">
                        {columnOptions.map((option) => (
                          <SelectItem
                            key={option.value}
                            value={option.value}
                            className="text-popover-foreground"
                          >
                            {option.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* File Upload */}
            <Card className="shadow-lg border-0 bg-card">
              <CardHeader>
                <div className="flex items-center gap-2">
                  <Database className="h-5 w-5 text-primary" />
                  <CardTitle className="text-xl font-semibold text-card-foreground">
                    Data Source
                  </CardTitle>
                </div>
              </CardHeader>
              <CardContent className="p-6">
                <div
                  className={`border-2 border-dashed rounded-xl p-12 text-center transition-all duration-300 ${
                    isDragOver
                      ? 'border-primary bg-accent scale-105'
                      : uploadedFile
                      ? 'border-primary bg-accent'
                      : 'border-border bg-muted hover:border-muted-foreground'
                  }`}
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                >
                  {uploadedFile ? (
                    <div className="space-y-4">
                      <div className="bg-accent p-4 rounded-full w-fit mx-auto">
                        <FileSpreadsheet className="h-12 w-12 text-primary" />
                      </div>
                      <div>
                        <div className="flex items-center justify-center gap-3 mb-2">
                          <Badge
                            variant="outline"
                            className="bg-accent text-accent-foreground border-border px-4 py-2"
                          >
                            {uploadedFile.name}
                          </Badge>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={handleRemoveFile}
                            className="h-8 w-8 p-0 text-destructive hover:text-destructive hover:bg-accent"
                          >
                            <X className="h-4 w-4" />
                          </Button>
                        </div>
                        <p className="text-primary font-medium">
                          File uploaded successfully!
                        </p>
                        <p className="text-sm text-muted-foreground mt-1">
                          Ready for processing
                        </p>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      <div className="bg-muted p-4 rounded-full w-fit mx-auto">
                        <Upload className="h-12 w-12 text-muted-foreground" />
                      </div>
                      <div>
                        <h3 className="text-lg font-semibold text-foreground mb-2">
                          Upload Your Excel File
                        </h3>
                        <p className="text-muted-foreground mb-4">
                          Drag and drop your CSV/Excel file here, or click to
                          browse
                        </p>
                        <Button
                          variant="outline"
                          onClick={() => fileInputRef.current?.click()}
                          className="h-12 px-8 text-primary border-primary hover:bg-accent"
                        >
                          <Upload className="h-4 w-4 mr-2" />
                          Choose File
                        </Button>
                        <p className="text-xs text-muted-foreground mt-2">
                          Supports: .xlsx, .xls, .csv files
                        </p>
                        <div className="mt-4 p-3 bg-muted rounded-lg border border-border">
                          <p className="text-xs text-foreground font-medium mb-1">
                            💡 Tips for best results:
                          </p>
                          <ul className="text-xs text-muted-foreground space-y-1">
                            <li>
                              • Ensure phone numbers include country code (+91
                              for India)
                            </li>
                            <li>
                              • Use clear column headers (name, phone, company,
                              etc.)
                            </li>
                            <li>• Remove any duplicate phone numbers</li>
                            <li>• Test with a small file first</li>
                          </ul>
                        </div>
                      </div>
                    </div>
                  )}
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".xlsx,.xls,.csv"
                    onChange={handleFileSelect}
                    className="hidden"
                  />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Right Column - Message & Actions */}
          <div className="space-y-6">
            {/* Message Composition */}
            <Card className="shadow-lg border-0 bg-card">
              <CardHeader>
                <div className="flex items-center gap-2">
                  <MessageSquare className="h-5 w-5 text-primary" />
                  <CardTitle className="text-xl font-semibold text-card-foreground">
                    Message Content
                  </CardTitle>
                </div>
              </CardHeader>
              <CardContent className="p-6">
                <div className="space-y-2">
                  <Label
                    htmlFor="message"
                    className="text-sm font-medium text-card-foreground"
                  >
                    Your Message
                  </Label>
                  <Textarea
                    id="message"
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Enter your message here... Use variables like {name}, {company} for dynamic content."
                    className="min-h-[280px] resize-none bg-card border-input text-card-foreground focus:border-primary"
                  />
                  <p className="text-xs text-muted-foreground">
                    Tip: Use column headers as variables in your message
                  </p>
                  <div className="mt-3 p-3 bg-accent rounded-lg border border-border">
                    <p className="text-xs text-accent-foreground font-medium mb-1">
                      🔧 Dynamic Variables:
                    </p>
                    <div className="text-xs text-muted-foreground space-y-1">
                      <p>• Use {'{name}'} for personalized names</p>
                      <p>• Use {'{company}'} for company names</p>
                      <p>• Use {'{phone}'} for phone numbers</p>
                      <p>
                        Example: "Hi {'{name}'}, welcome to {'{company}'}!"
                      </p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Action Panel */}
            <Card className="shadow-lg border-0 bg-card">
              <CardContent className="p-6">
                <div className="space-y-4">
                  <div className="flex gap-3">
                    <Button
                      className="flex-1 bg-primary hover:bg-primary/90 text-primary-foreground h-12 text-base font-medium"
                      disabled={!isFormValid}
                    >
                      <Send className="h-5 w-5 mr-2" />
                      Send Now
                    </Button>

                    <Button
                      variant="outline"
                      className="flex-1 h-12 text-base font-medium border-border hover:bg-accent text-foreground"
                      disabled={!isFormValid}
                    >
                      <Calendar className="h-5 w-5 mr-2" />
                      Schedule
                    </Button>
                  </div>

                  {!isFormValid && (
                    <div className="bg-secondary border border-border rounded-lg p-3">
                      <p className="text-sm text-secondary-foreground font-medium">
                        ⚠️ Please complete all required fields to proceed
                      </p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Campaign Summary */}
            {uploadedFile && campaignName && (
              <Card className="shadow-lg border-0 bg-accent">
                <CardContent className="p-6">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <h3 className="font-semibold text-accent-foreground text-lg">
                        Campaign Summary
                      </h3>
                      <Badge className="bg-primary text-primary-foreground border-border">
                        Ready to Deploy
                      </Badge>
                    </div>
                    <div className="h-px bg-border my-2"></div>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-muted-foreground font-medium">
                          Campaign:
                        </span>
                        <span className="text-accent-foreground">
                          {campaignName}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground font-medium">
                          File:
                        </span>
                        <span className="text-accent-foreground">
                          {uploadedFile.name}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground font-medium">
                          Country:
                        </span>
                        <span className="text-accent-foreground">
                          {country}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground font-medium">
                          Est. Recipients:
                        </span>
                        <span className="text-accent-foreground font-semibold">
                          {Math.floor(Math.random() * 5000) + 500}
                        </span>
                      </div>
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

export default CsvCampaign;
