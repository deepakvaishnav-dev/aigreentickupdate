import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Eye,
  Clock,
  Info,
  Phone,
  Video,
  MessageSquare,
  ArrowLeft,
  MoreVertical,
  CheckCheck,
  Plus,
  Search,
  Filter,
  Calendar,
  Users,
  Send,
  Upload,
  Download,
  Settings,
  UserPlus,
  ChevronLeft,
  ChevronRight,
  Edit,
  Trash2,
  Play,
  Pause,
} from 'lucide-react';
import { ContactFilterModal, FilterCondition } from './ContactFilterModal';

// Enhanced contacts data with attributes
const enhancedContacts = [
  {
    id: 1,
    name: 'KRUSHNA 👑 ♨️',
    phone: '918432482806',
    allowBroadcast: true,
    attributes: {
      channel: 'web',
      source: 'whatsapp',
      type: 'customer',
      priority: 'high',
      leadScore: '85',
    },
  },
  {
    id: 2,
    name: 'Piyush Agrawal',
    phone: '918357950987',
    allowBroadcast: true,
    attributes: {
      channel: 'mobile',
      source: 'manual',
      type: 'lead',
      priority: 'medium',
      leadScore: '72',
    },
  },
  {
    id: 3,
    name: 'Rajat Goyal',
    phone: '919772165018',
    allowBroadcast: true,
    attributes: {
      channel: 'social',
      source: 'wati',
      type: 'test',
      priority: 'low',
      leadScore: '45',
    },
  },
  {
    id: 4,
    name: 'Shri Balaji Message',
    phone: '919784690987',
    allowBroadcast: true,
    attributes: {
      channel: 'referral',
      source: 'whatsapp',
      type: 'prospect',
      priority: 'medium',
      leadScore: '68',
    },
  },
  {
    id: 5,
    name: 'sonu',
    phone: '918379081309',
    allowBroadcast: true,
    attributes: {
      channel: 'web',
      source: 'import',
      type: 'customer',
      priority: 'high',
      leadScore: '90',
    },
  },
];

// Sample data
const sampleTemplate = {
  name: 'welcome_wati_v1',
  components: [
    {
      type: 'HEADER',
      format: 'TEXT',
      text: 'Welcome to WATI! 👋',
    },
    {
      type: 'BODY',
      text: 'Hi {{name}},\n\nThank you for your message.\n\nHow can I help you today?',
    },
    {
      type: 'FOOTER',
      text: "WATI's Chatbot",
    },
    {
      type: 'BUTTONS',
      buttons: [
        { type: 'QUICK_REPLY', text: 'Know the Pricing' },
        { type: 'QUICK_REPLY', text: 'Know how WATI works?' },
        { type: 'QUICK_REPLY', text: 'Get Started' },
      ],
    },
  ],
};

const availableTemplates = [
  {
    id: 1,
    name: 'welcome_wati_v1',
    category: 'welcome',
    template: {
      name: 'welcome_wati_v1',
      components: [
        {
          type: 'HEADER',
          format: 'TEXT',
          text: 'Welcome to WATI! 👋',
        },
        {
          type: 'BODY',
          text: 'Hi {{name}},\n\nThank you for your message.\n\nHow can I help you today?',
        },
        {
          type: 'FOOTER',
          text: "WATI's Chatbot",
        },
        {
          type: 'BUTTONS',
          buttons: [
            { type: 'QUICK_REPLY', text: 'Know the Pricing' },
            { type: 'QUICK_REPLY', text: 'Know how WATI works?' },
            { type: 'QUICK_REPLY', text: 'Get Started' },
          ],
        },
      ],
    },
  },
  {
    id: 2,
    name: 'order_confirmation',
    category: 'transactional',
    template: {
      name: 'order_confirmation',
      components: [
        {
          type: 'HEADER',
          format: 'TEXT',
          text: 'Order Confirmed! ✅',
        },
        {
          type: 'BODY',
          text: 'Hello {{customer_name}},\n\nYour order #{{order_id}} has been confirmed!\n\nOrder Total: {{amount}}\nExpected Delivery: {{delivery_date}}\n\nThank you for shopping with us!',
        },
        {
          type: 'FOOTER',
          text: 'Track your order anytime',
        },
        {
          type: 'BUTTONS',
          buttons: [
            { type: 'QUICK_REPLY', text: 'Track Order' },
            { type: 'QUICK_REPLY', text: 'Contact Support' },
          ],
        },
      ],
    },
  },
];

// Sample scheduled broadcasts
const scheduledBroadcasts = [
  {
    id: 1,
    name: 'Welcome Campaign Q4',
    template: 'welcome_wati_v1',
    contacts: 1250,
    scheduled: '2025-07-08 10:00 AM',
    status: 'scheduled',
    createdAt: '2025-07-07',
  },
  {
    id: 2,
    name: 'Product Launch Announcement',
    template: 'product_launch_v2',
    contacts: 3500,
    scheduled: '2025-07-09 2:00 PM',
    status: 'scheduled',
    createdAt: '2025-07-07',
  },
];

const ScheduledCampaign = () => {
  const [currentView, setCurrentView] = useState('list'); // 'list' or 'create'
  const [broadcastName, setBroadcastName] = useState('Untitled_070720251429');
  const [selectedTemplate, setSelectedTemplate] = useState('welcome_wati_v1');
  const [selectedContacts, setSelectedContacts] = useState(new Set([1]));
  const [sendOption, setSendOption] = useState('now');
  const [searchTerm, setSearchTerm] = useState('');
  const [showFilterModal, setShowFilterModal] = useState(false);
  const [activeFilters, setActiveFilters] = useState([]);
  const [filteredContacts, setFilteredContacts] = useState(enhancedContacts);
  const [variableValues, setVariableValues] = useState({
    name: 'Peter',
    customer_name: 'Peter',
    order_id: 'ORD123456',
    amount: '$299.99',
    delivery_date: 'July 10, 2025',
    discount: '25',
    promo_code: 'SAVE25',
    expiry_date: 'July 15, 2025',
  });

  // Apply filters to contacts
  const applyFilters = (conditions) => {
    let filtered = enhancedContacts;

    // Apply search filter
    if (searchTerm) {
      filtered = filtered.filter(
        (contact) =>
          contact.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          contact.phone.includes(searchTerm)
      );
    }

    // Apply attribute filters
    conditions.forEach((condition) => {
      filtered = filtered.filter((contact) => {
        const value = contact.attributes[condition.attribute] || '';

        switch (condition.operation) {
          case 'equals':
            return value.toLowerCase() === condition.value.toLowerCase();
          case 'contains':
            return value.toLowerCase().includes(condition.value.toLowerCase());
          case 'notEquals':
            return value.toLowerCase() !== condition.value.toLowerCase();
          case 'greaterThan':
            return parseFloat(value) > parseFloat(condition.value);
          case 'lessThan':
            return parseFloat(value) < parseFloat(condition.value);
          case 'greaterThanOrEqual':
            return parseFloat(value) >= parseFloat(condition.value);
          case 'lessThanOrEqual':
            return parseFloat(value) <= parseFloat(condition.value);
          default:
            return true;
        }
      });
    });

    setFilteredContacts(filtered);
    setActiveFilters(conditions);
  };

  // Handle search
  React.useEffect(() => {
    applyFilters(activeFilters);
  }, [searchTerm]);

  const handleApplyFilters = (conditions) => {
    applyFilters(conditions);
    setShowFilterModal(false);
  };

  const handleContactSelect = (contactId) => {
    const newSelected = new Set(selectedContacts);
    if (newSelected.has(contactId)) {
      newSelected.delete(contactId);
    } else {
      newSelected.add(contactId);
    }
    setSelectedContacts(newSelected);
  };

  const handleSelectAll = () => {
    const eligibleContacts = filteredContacts.filter((c) => c.allowBroadcast);
    if (selectedContacts.size === eligibleContacts.length) {
      setSelectedContacts(new Set());
    } else {
      setSelectedContacts(new Set(eligibleContacts.map((c) => c.id)));
    }
  };

  // Get current template data
  const getCurrentTemplate = () => {
    const templateData = availableTemplates.find(
      (t) => t.name === selectedTemplate
    );
    return templateData ? templateData.template : sampleTemplate;
  };

  // Get template variables
  const getTemplateVariables = () => {
    const currentTemplate = getCurrentTemplate();
    const variables = new Set();

    currentTemplate.components?.forEach((component) => {
      if (component.text) {
        const matches = component.text.match(/{{(\w+)}}/g);
        if (matches) {
          matches.forEach((match) => {
            const variable = match.replace(/[{}]/g, '');
            variables.add(variable);
          });
        }
      }
    });

    return Array.from(variables);
  };

  const replaceVariables = (text) => {
    if (!text) return '';
    let replacedText = text;
    Object.entries(variableValues).forEach(([key, value]) => {
      replacedText = replacedText.replace(
        new RegExp(`{{${key}}}`, 'g'),
        value || `{{${key}}}`
      );
    });
    return replacedText;
  };

  const TemplatePreview = () => {
    const currentTemplate = getCurrentTemplate();
    const headerComponent = currentTemplate.components?.find(
      (c) => c.type === 'HEADER'
    );
    const bodyComponent = currentTemplate.components?.find(
      (c) => c.type === 'BODY'
    );
    const footerComponent = currentTemplate.components?.find(
      (c) => c.type === 'FOOTER'
    );
    const buttonsComponent = currentTemplate.components?.find(
      (c) => c.type === 'BUTTONS'
    );

    return (
      <div className="bg-[#0a7c59] p-4 rounded-t-3xl">
        {/* WhatsApp Header */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-3">
            <ArrowLeft className="w-6 h-6 text-white" />
            <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center">
              <span className="text-green-600 font-bold text-sm">Demo</span>
            </div>
            <div>
              <span className="text-white font-medium block">
                Demo Template
              </span>
              <span className="text-green-100 text-xs">online</span>
            </div>
          </div>
          <div className="flex items-center space-x-4">
            <Phone className="w-5 h-5 text-white" />
            <Video className="w-5 h-5 text-white" />
            <MoreVertical className="w-5 h-5 text-white" />
          </div>
        </div>

        {/* Business Info Banner */}
        <div className="bg-green-100 p-2 rounded-lg mb-3 flex items-center space-x-2">
          <Info className="w-4 h-4 text-green-600" />
          <span className="text-green-700 text-xs">
            This business uses a secure service from Meta to manage this chat.
            Tap to learn more
          </span>
        </div>

        {/* Message Bubble */}
        <div className="bg-white rounded-2xl rounded-bl-sm p-4 shadow-lg max-w-sm ml-auto relative mb-4">
          {/* Header Component */}
          {headerComponent && (
            <div className="mb-3">
              {headerComponent.format === 'IMAGE' &&
                headerComponent.image_url && (
                  <img
                    src={headerComponent.image_url}
                    alt="Header"
                    className="w-full h-32 object-cover rounded-lg mb-2"
                  />
                )}
              {headerComponent.text && (
                <div className="font-bold text-gray-800 text-lg">
                  {replaceVariables(headerComponent.text)}
                </div>
              )}
            </div>
          )}

          {/* Body Component */}
          {bodyComponent && bodyComponent.text && (
            <div className="mb-3 text-gray-700 leading-relaxed">
              {replaceVariables(bodyComponent.text)
                .split('\n')
                .map((line, index) => (
                  <div key={index} className="mb-1">
                    {line}
                  </div>
                ))}
            </div>
          )}

          {/* Footer Component */}
          {footerComponent && footerComponent.text && (
            <div className="text-xs text-gray-500 mb-3 italic">
              {replaceVariables(footerComponent.text)}
            </div>
          )}

          {/* Buttons Component */}
          {buttonsComponent &&
            buttonsComponent.buttons &&
            buttonsComponent.buttons.length > 0 && (
              <div className="space-y-2 mt-3 pt-3 border-t border-gray-100">
                {buttonsComponent.buttons.map((button, index) => (
                  <button
                    key={index}
                    className="w-full p-3 border border-green-500 rounded-lg text-green-600 text-sm font-medium hover:bg-green-50 transition-colors flex items-center justify-center"
                  >
                    {button.text}
                  </button>
                ))}
              </div>
            )}

          {/* Message Status */}
          <div className="flex items-center justify-end mt-3 space-x-1">
            <span className="text-xs text-gray-400">14:29</span>
            <CheckCheck className="w-4 h-4 text-blue-500" />
          </div>

          {/* Message tail */}
          <div className="absolute -bottom-0 right-4 w-0 h-0 border-l-8 border-l-transparent border-r-8 border-r-transparent border-t-8 border-t-white"></div>
        </div>
      </div>
    );
  };

  // Scheduled Broadcasts List View
  const ScheduledBroadcastsList = () => (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <h1 className="text-2xl font-bold text-gray-900">
              Scheduled Broadcast
            </h1>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input placeholder="Search..." className="pl-10 w-64" />
            </div>
          </div>
          <div className="flex items-center space-x-3">
            <div className="flex items-center space-x-2">
              <span className="text-sm text-gray-600">Messaging-Limit -</span>
              <div className="flex items-center space-x-1">
                <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                <Info className="w-4 h-4 text-gray-400" />
              </div>
            </div>
            <Button
              onClick={() => setCurrentView('create')}
              className="bg-green-500 hover:bg-green-600 text-white"
            >
              New Broadcast
            </Button>
          </div>
        </div>
      </div>

      <div className="p-6">
        {/* Table */}
        <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Broadcast name</TableHead>
                <TableHead>Scheduled</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {scheduledBroadcasts.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={3} className="text-center py-12">
                    <div className="flex flex-col items-center space-y-3">
                      <Calendar className="w-12 h-12 text-gray-300" />
                      <div>
                        <h3 className="text-lg font-medium text-gray-500">
                          No scheduled broadcasts
                        </h3>
                        <p className="text-sm text-gray-400 mt-1">
                          Create your first broadcast to get started
                        </p>
                      </div>
                      <Button
                        onClick={() => setCurrentView('create')}
                        className="bg-green-500 hover:bg-green-600 text-white"
                      >
                        Create Broadcast
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ) : (
                scheduledBroadcasts.map((broadcast) => (
                  <TableRow key={broadcast.id}>
                    <TableCell>
                      <div>
                        <div className="font-medium text-gray-900">
                          {broadcast.name}
                        </div>
                        <div className="text-sm text-gray-500">
                          Template: {broadcast.template} • {broadcast.contacts}{' '}
                          contacts
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center space-x-2">
                        <Calendar className="w-4 h-4 text-gray-400" />
                        <span className="text-sm text-gray-700">
                          {broadcast.scheduled}
                        </span>
                      </div>
                      <div className="flex items-center space-x-2 mt-1">
                        <Badge
                          variant={
                            broadcast.status === 'scheduled'
                              ? 'default'
                              : 'secondary'
                          }
                          className={
                            broadcast.status === 'scheduled'
                              ? 'bg-green-100 text-green-800'
                              : 'bg-yellow-100 text-yellow-800'
                          }
                        >
                          {broadcast.status.charAt(0).toUpperCase() +
                            broadcast.status.slice(1)}
                        </Badge>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center space-x-2">
                        <Button variant="ghost" size="sm">
                          <Edit className="w-4 h-4" />
                        </Button>
                        <Button variant="ghost" size="sm">
                          {broadcast.status === 'scheduled' ? (
                            <Pause className="w-4 h-4" />
                          ) : (
                            <Play className="w-4 h-4" />
                          )}
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-red-500 hover:text-red-700"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </div>
    </div>
  );

  // Create Broadcast View
  const CreateBroadcastView = () => (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Form Section */}
      <div className="flex-1 overflow-y-auto scrollbar-hide">
        <div className="p-6 space-y-6">
          {/* Header */}
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setCurrentView('list')}
              >
                <ArrowLeft className="w-5 h-5 text-gray-600" />
              </Button>
              <h1 className="text-2xl font-bold text-gray-900">
                New Broadcast
              </h1>
            </div>
            <div className="flex space-x-3">
              <Button
                variant="outline"
                className="text-red-500 border-red-200 hover:bg-red-50"
                onClick={() => setCurrentView('list')}
              >
                Discard
              </Button>
              <Button className="bg-green-500 hover:bg-green-600 text-white">
                Add Broadcast
              </Button>
            </div>
          </div>

          {/* Broadcast Form */}
          <div className="space-y-6 pb-20">
            {/* Message Section */}
            <Card>
              <CardHeader>
                <CardTitle>What message do you want to send?</CardTitle>
                <p className="text-sm text-gray-500">
                  Add broadcast name and template below
                </p>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <label className="text-sm font-medium text-gray-700 block mb-2">
                    Broadcast name
                  </label>
                  <Input
                    value={broadcastName}
                    onChange={(e) => setBroadcastName(e.target.value)}
                    className="max-w-md"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700 block mb-2">
                    Select template message
                  </label>
                  <div className="flex items-center space-x-3">
                    <Select
                      value={selectedTemplate}
                      onValueChange={setSelectedTemplate}
                    >
                      <SelectTrigger className="max-w-md">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {availableTemplates.map((template) => (
                          <SelectItem key={template.id} value={template.name}>
                            {template.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <Button variant="link" className="text-green-500">
                      +Add New Template
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Recipients Section */}
            <Card>
              <CardHeader>
                <CardTitle>Who do you want to send it to?</CardTitle>
                <div className="flex items-center space-x-3">
                  <span className="text-sm text-gray-500">
                    Select contacts below or
                  </span>
                  <Button variant="link" className="text-blue-500 p-0">
                    Download sample format for contact upload
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    className="border-green-300 text-green-700"
                  >
                    Import Contacts
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {/* Search and Filter */}
                  <div className="flex items-center space-x-3">
                    <div className="relative flex-1 max-w-md">
                      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                      <Input
                        placeholder="Search..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="pl-10"
                      />
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setShowFilterModal(true)}
                      className={`${
                        activeFilters.length > 0
                          ? 'bg-green-500 text-white border-green-500'
                          : ''
                      }`}
                    >
                      <Filter className="w-4 h-4 mr-2" />
                      Filter contacts
                      {activeFilters.length > 0 && (
                        <Badge className="ml-2 bg-white text-green-600">
                          {activeFilters.length}
                        </Badge>
                      )}
                    </Button>
                  </div>

                  {/* Active Filters Display */}
                  {activeFilters.length > 0 && (
                    <div className="p-3 bg-blue-50 rounded-lg">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm font-medium text-blue-900">
                          Active Filters:
                        </span>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            setActiveFilters([]);
                            applyFilters([]);
                          }}
                          className="text-blue-600 hover:text-blue-800 h-6 text-xs"
                        >
                          Clear all
                        </Button>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {activeFilters.map((filter) => (
                          <Badge
                            key={filter.id}
                            variant="outline"
                            className="bg-white border-blue-200 text-blue-800"
                          >
                            {filter.attribute} {filter.operation} "
                            {filter.value}"
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Selection Info */}
                  <div className="flex items-center justify-between">
                    <div className="text-sm text-gray-600">
                      Selected:{' '}
                      <span className="font-medium text-green-600">
                        {selectedContacts.size}
                      </span>{' '}
                      /
                      <span className="font-medium text-gray-900">
                        {
                          filteredContacts.filter((c) => c.allowBroadcast)
                            .length
                        }
                      </span>{' '}
                      Contacts remaining
                    </div>
                    <div className="text-sm text-gray-500">
                      Current limits:{' '}
                      <span className="font-medium">
                        250 unique contacts/24 hours
                      </span>
                    </div>
                  </div>

                  {/* Contacts Table */}
                  <div className="border border-gray-200 rounded-lg overflow-hidden">
                    <table className="w-full">
                      <thead className="bg-gray-50 border-b">
                        <tr>
                          <th className="px-4 py-3 text-left">
                            <Checkbox
                              checked={
                                selectedContacts.size ===
                                filteredContacts.filter((c) => c.allowBroadcast)
                                  .length
                              }
                              onCheckedChange={handleSelectAll}
                            />
                          </th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                            Name
                          </th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                            Phone
                          </th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                            Allow broadcast
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-200">
                        {filteredContacts.map((contact) => (
                          <tr key={contact.id} className="hover:bg-gray-50">
                            <td className="px-4 py-3">
                              <Checkbox
                                checked={selectedContacts.has(contact.id)}
                                onCheckedChange={() =>
                                  handleContactSelect(contact.id)
                                }
                                disabled={!contact.allowBroadcast}
                              />
                            </td>
                            <td className="px-4 py-3 text-sm font-medium text-gray-900">
                              {contact.name}
                            </td>
                            <td className="px-4 py-3 text-sm text-gray-900">
                              {contact.phone}
                            </td>
                            <td className="px-4 py-3">
                              <Badge
                                variant={
                                  contact.allowBroadcast
                                    ? 'default'
                                    : 'secondary'
                                }
                                className={
                                  contact.allowBroadcast
                                    ? 'bg-green-100 text-green-800'
                                    : ''
                                }
                              >
                                {contact.allowBroadcast ? 'TRUE' : 'FALSE'}
                              </Badge>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  <div className="flex items-center justify-between text-sm text-gray-500">
                    <span>Rows per page: 5</span>
                    <span>1-5 of {filteredContacts.length}</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Scheduling Section */}
            <Card>
              <CardHeader>
                <CardTitle>When do you want to send it?</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center space-x-3">
                    <div className="flex items-center">
                      <div className="w-4 h-4 rounded-full border-2 border-green-500 bg-green-500 flex items-center justify-center mr-3">
                        <div className="w-2 h-2 rounded-full bg-white"></div>
                      </div>
                      <label className="text-sm font-medium text-gray-900">
                        Send now
                      </label>
                    </div>
                  </div>
                  <div className="flex items-center space-x-3">
                    <div className="flex items-center">
                      <div className="w-4 h-4 rounded-full border-2 border-gray-300 mr-3"></div>
                      <label className="text-sm font-medium text-gray-500">
                        Schedule for a specific time
                      </label>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {/* Preview Section */}
      <div className="w-96 bg-gray-50 border-l border-gray-200 overflow-y-auto scrollbar-hide">
        <div className="p-6 pb-20">
          <Eye className="w-5 h-5 text-gray-600" />
          <h3 className="text-lg font-semibold text-gray-900">Preview</h3>
        </div>

        {/* Phone Mockup */}
        <div className="bg-black rounded-[2.5rem] p-2 shadow-2xl">
          <div className="bg-white rounded-[2rem] overflow-hidden">
            {/* Phone Status Bar */}
            <div className="bg-gray-900 h-6 flex items-center justify-center rounded-t-[2rem]">
              <div className="w-16 h-1 bg-gray-600 rounded-full"></div>
            </div>

            {/* WhatsApp Content */}
            <div
              className="bg-[#e5ddd5] min-h-[500px] relative"
              style={{
                backgroundImage: `url("data:image/svg+xml,%3Csvg width='40' height='40' viewBox='0 0 40 40' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='%23ffffff' fill-opacity='0.03'%3E%3Cpath d='m0 40l40-40h-40v40zm10-10l30-30h-30v30z'/%3E%3C/g%3E%3C/svg%3E")`,
              }}
            >
              <TemplatePreview />
            </div>

            {/* Phone Bottom */}
            <div className="bg-white h-6 rounded-b-[2rem]"></div>
          </div>
        </div>

        {/* Template Variables */}
        <Card className="mt-6">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">
              Template Variables
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="space-y-3">
              {getTemplateVariables().map((variable) => (
                <div key={variable} className="space-y-1">
                  <label className="text-xs font-medium text-gray-700 flex items-center">
                    <Badge variant="outline" className="text-xs mr-2">
                      {variable}
                    </Badge>
                    Sample Value
                  </label>
                  <Input
                    placeholder={`Enter ${variable} value`}
                    value={variableValues[variable] || ''}
                    onChange={(e) =>
                      setVariableValues((prev) => ({
                        ...prev,
                        [variable]: e.target.value,
                      }))
                    }
                    className="text-xs h-8"
                  />
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );

  return currentView === 'list' ? (
    <ScheduledBroadcastsList />
  ) : (
    <CreateBroadcastView />
  );
};

export default ScheduledCampaign;
