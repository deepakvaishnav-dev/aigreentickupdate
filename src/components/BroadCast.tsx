import React, { useState, useEffect } from 'react';
import {
  Radio,
  MessageSquare,
  FileText,
  History,
  Calendar,
  Search,
  Download,
  Upload,
  Play,
  Copy,
  Eye,
  Plus,
  X,
  Type,
  MousePointer,
  ChevronDown,
  Save,
  ArrowLeft,
  Smartphone,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useAppDispatch , useAppSelector } from '@/redux/store';
interface Template {
  name: string;
  category: string;
  status: string;
  language: string;
  lastUpdated: string;
}

interface TemplateComponent {
  id: string;
  type: 'HEADER' | 'BODY' | 'FOOTER' | 'BUTTONS';
  format?: 'TEXT' | 'IMAGE' | 'VIDEO' | 'DOCUMENT';
  text?: string;
  image_url?: string;
  buttons?: Array<{
    type: 'QUICK_REPLY' | 'URL' | 'PHONE_NUMBER';
    text: string;
    url?: string;
    phone_number?: string;
  }>;
}

interface NewTemplate {
  name: string;
  category: string;
  language: string;
  components: TemplateComponent[];
}

const BroadcastPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<string>('Your Templates');
  const [sortBy, setSortBy] = useState<string>('latest');
  const [showTemplateForm, setShowTemplateForm] = useState<boolean>(false);
  const [newTemplate, setNewTemplate] = useState<NewTemplate>({
    name: '',
    category: 'MARKETING',
    language: 'en',
    components: [],
  });
  const [selectedComponent, setSelectedComponent] = useState<string>('');
  const [variables, setVariables] = useState<string[]>([]);

  const sidebarItems = [
    { icon: MessageSquare, label: 'Template Messages', active: false },
    { icon: FileText, label: 'Template Library', active: false },
    { icon: Radio, label: 'Your Templates', active: true },
    { icon: History, label: 'Broadcast History', active: false },
    { icon: Calendar, label: 'Scheduled Broadcasts', active: false },
  ];

  const templates: Template[] = [
    {
      name: 'gas',
      category: 'Utility',
      status: 'Approved',
      language: 'Hindi',
      lastUpdated: '11/02/2025',
    },
    {
      name: 'welcome_wati_v2',
      category: 'Marketing',
      status: 'Approved',
      language: 'English (US)',
      lastUpdated: '27/10/2023',
    },
    {
      name: 'welcome_wati_v1',
      category: 'Marketing',
      status: 'Approved',
      language: 'English (US)',
      lastUpdated: '27/10/2023',
    },
  ];

  const addComponent = (type: 'HEADER' | 'BODY' | 'FOOTER' | 'BUTTONS') => {
    const newComponent: TemplateComponent = {
      id: Date.now().toString(),
      type,
      format: type === 'HEADER' ? 'TEXT' : undefined,
      text: '',
      buttons: type === 'BUTTONS' ? [] : undefined,
    };

    setNewTemplate((prev) => ({
      ...prev,
      components: [...prev.components, newComponent],
    }));
  };

  const updateComponent = (id: string, updates: Partial<TemplateComponent>) => {
    setNewTemplate((prev) => ({
      ...prev,
      components: prev.components.map((comp) =>
        comp.id === id ? { ...comp, ...updates } : comp
      ),
    }));
  };

  const removeComponent = (id: string) => {
    setNewTemplate((prev) => ({
      ...prev,
      components: prev.components.filter((comp) => comp.id !== id),
    }));
  };

  const addVariable = (componentId: string) => {
    const variableIndex = variables.length + 1;
    const variablePlaceholder = `{{${variableIndex}}}`;
    setVariables((prev) => [...prev, variablePlaceholder]);

    const component = newTemplate.components.find((c) => c.id === componentId);
    if (component) {
      updateComponent(componentId, {
        text: (component.text || '') + variablePlaceholder,
      });
    }
  };

  const renderPreview = () => {
    const headerComponent = newTemplate.components.find(
      (c) => c.type === 'HEADER'
    );
    const bodyComponent = newTemplate.components.find((c) => c.type === 'BODY');
    const footerComponent = newTemplate.components.find(
      (c) => c.type === 'FOOTER'
    );
    const buttonsComponent = newTemplate.components.find(
      (c) => c.type === 'BUTTONS'
    );

    return (
      <div className="bg-[#0a7c59] p-4 rounded-t-3xl">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-white rounded-full"></div>
            <span className="text-white font-medium">Demo Template</span>
          </div>
          <span className="text-white text-sm">2:18 PM</span>
        </div>

        <div className="bg-white rounded-lg p-4 shadow-lg max-w-sm">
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
                  {headerComponent.text}
                </div>
              )}
            </div>
          )}

          {bodyComponent && bodyComponent.text && (
            <div className="mb-3 text-gray-700 leading-relaxed">
              {bodyComponent.text.split('\n').map((line, index) => (
                <div key={index} className="mb-1">
                  {line}
                </div>
              ))}
            </div>
          )}

          {footerComponent && footerComponent.text && (
            <div className="text-xs text-gray-500 mb-3">
              {footerComponent.text}
            </div>
          )}

          {buttonsComponent &&
            buttonsComponent.buttons &&
            buttonsComponent.buttons.length > 0 && (
              <div className="space-y-2">
                {buttonsComponent.buttons.map((button, index) => (
                  <button
                    key={index}
                    className="w-full p-2 border border-gray-300 rounded-lg text-blue-600 text-sm font-medium hover:bg-gray-50 transition-colors"
                  >
                    {button.text}
                  </button>
                ))}
              </div>
            )}

          <div className="mt-3 text-xs text-gray-400 text-right">04:32 PM</div>
        </div>
      </div>
    );
  };

  if (showTemplateForm) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="flex">
          {/* Sidebar */}
          <div className="w-64 bg-white border-r border-gray-200 min-h-screen">
            <div className="p-4 space-y-2">
              {sidebarItems.map((item) => {
                const Icon = item.icon;
                return (
                  <Button
                    key={item.label}
                    variant={item.active ? 'secondary' : 'ghost'}
                    className={`w-full justify-start ${
                      item.active
                        ? 'bg-green-50 text-green-600 border-r-2 border-green-500'
                        : 'text-gray-600 hover:text-gray-900'
                    }`}
                    onClick={() => setActiveTab(item.label)}
                  >
                    <Icon className="w-4 h-4 mr-2" />
                    {item.label}
                  </Button>
                );
              })}
            </div>
          </div>

          {/* Template Form */}
          <div className="flex-1 flex">
            <div className="flex-1 p-6 overflow-y-auto">
              <div className="max-w-4xl mx-auto">
                {/* Header */}
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center space-x-4">
                    <Button
                      variant="ghost"
                      onClick={() => setShowTemplateForm(false)}
                      className="p-2"
                    >
                      <ArrowLeft className="w-4 h-4" />
                    </Button>
                    <div>
                      <h1 className="text-2xl font-semibold text-gray-900">
                        Create New Template
                      </h1>
                      <p className="text-gray-600">
                        Design your WhatsApp business template
                      </p>
                    </div>
                  </div>
                  <Button
                    className="bg-green-600 hover:bg-green-700 text-white"
                    onClick={() => console.log('Save template:', newTemplate)}
                  >
                    <Save className="w-4 h-4 mr-2" />
                    Save Template
                  </Button>
                </div>

                {/* Template Configuration */}
                <Card className="mb-6">
                  <CardHeader>
                    <CardTitle className="text-lg">
                      Template Configuration
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div>
                        <Label htmlFor="templateName">Template Name</Label>
                        <Input
                          id="templateName"
                          placeholder="e.g., welcome_message"
                          value={newTemplate.name}
                          onChange={(e) =>
                            setNewTemplate((prev) => ({
                              ...prev,
                              name: e.target.value,
                            }))
                          }
                          className="mt-1"
                        />
                      </div>
                      <div>
                        <Label htmlFor="language">Language</Label>
                        <Select
                          value={newTemplate.language}
                          onValueChange={(value) =>
                            setNewTemplate((prev) => ({
                              ...prev,
                              language: value,
                            }))
                          }
                        >
                          <SelectTrigger className="mt-1">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="en">English</SelectItem>
                            <SelectItem value="hi">Hindi</SelectItem>
                            <SelectItem value="es">Spanish</SelectItem>
                            <SelectItem value="fr">French</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <Label htmlFor="category">Category</Label>
                        <Select
                          value={newTemplate.category}
                          onValueChange={(value) =>
                            setNewTemplate((prev) => ({
                              ...prev,
                              category: value,
                            }))
                          }
                        >
                          <SelectTrigger className="mt-1">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="MARKETING">Marketing</SelectItem>
                            <SelectItem value="UTILITY">Utility</SelectItem>
                            <SelectItem value="AUTHENTICATION">
                              Authentication
                            </SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Template Components */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">
                      Template Components
                    </CardTitle>
                    <div className="flex space-x-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => addComponent('HEADER')}
                        disabled={newTemplate.components.some(
                          (c) => c.type === 'HEADER'
                        )}
                      >
                        <Type className="w-4 h-4 mr-2" />
                        Header
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => addComponent('BODY')}
                        disabled={newTemplate.components.some(
                          (c) => c.type === 'BODY'
                        )}
                      >
                        <FileText className="w-4 h-4 mr-2" />
                        Body
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => addComponent('FOOTER')}
                        disabled={newTemplate.components.some(
                          (c) => c.type === 'FOOTER'
                        )}
                      >
                        <Type className="w-4 h-4 mr-2" />
                        Footer
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => addComponent('BUTTONS')}
                        disabled={newTemplate.components.some(
                          (c) => c.type === 'BUTTONS'
                        )}
                      >
                        <MousePointer className="w-4 h-4 mr-2" />
                        Buttons
                      </Button>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {newTemplate.components.map((component) => (
                      <Card
                        key={component.id}
                        className="border-l-4 border-l-green-500"
                      >
                        <CardContent className="p-4">
                          <div className="flex items-center justify-between mb-3">
                            <div className="flex items-center space-x-2">
                              <Badge variant="secondary">
                                {component.type}
                              </Badge>
                              {component.type === 'HEADER' && (
                                <Select
                                  value={component.format}
                                  onValueChange={(value) =>
                                    updateComponent(component.id, {
                                      format: value as any,
                                    })
                                  }
                                >
                                  <SelectTrigger className="w-32">
                                    <SelectValue />
                                  </SelectTrigger>
                                  <SelectContent>
                                    <SelectItem value="TEXT">Text</SelectItem>
                                    <SelectItem value="IMAGE">Image</SelectItem>
                                    <SelectItem value="VIDEO">Video</SelectItem>
                                    <SelectItem value="DOCUMENT">
                                      Document
                                    </SelectItem>
                                  </SelectContent>
                                </Select>
                              )}
                            </div>
                            <div className="flex items-center space-x-2">
                              {component.type === 'BODY' && (
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => addVariable(component.id)}
                                >
                                  <Plus className="w-4 h-4 mr-1" />
                                  Variable
                                </Button>
                              )}
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => removeComponent(component.id)}
                              >
                                <X className="w-4 h-4" />
                              </Button>
                            </div>
                          </div>

                          {component.format === 'IMAGE' && (
                            <div className="mb-3">
                              <Label>Image URL</Label>
                              <Input
                                placeholder="https://example.com/image.jpg"
                                value={component.image_url || ''}
                                onChange={(e) =>
                                  updateComponent(component.id, {
                                    image_url: e.target.value,
                                  })
                                }
                                className="mt-1"
                              />
                            </div>
                          )}

                          {(component.format === 'TEXT' ||
                            component.type !== 'HEADER' ||
                            !component.format) &&
                            component.type !== 'BUTTONS' && (
                              <div>
                                <Label>Text Content</Label>
                                <Textarea
                                  placeholder={`Enter ${component.type.toLowerCase()} text...`}
                                  value={component.text || ''}
                                  onChange={(e) =>
                                    updateComponent(component.id, {
                                      text: e.target.value,
                                    })
                                  }
                                  className="mt-1"
                                  rows={component.type === 'BODY' ? 4 : 2}
                                />
                              </div>
                            )}

                          {component.type === 'BUTTONS' && (
                            <div className="space-y-3">
                              <Label>Buttons</Label>
                              {component.buttons?.map((button, index) => (
                                <div
                                  key={index}
                                  className="flex items-center space-x-2"
                                >
                                  <Select
                                    value={button.type}
                                    onValueChange={(value) => {
                                      const newButtons = [
                                        ...(component.buttons || []),
                                      ];
                                      newButtons[index] = {
                                        ...button,
                                        type: value as any,
                                      };
                                      updateComponent(component.id, {
                                        buttons: newButtons,
                                      });
                                    }}
                                  >
                                    <SelectTrigger className="w-40">
                                      <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                      <SelectItem value="QUICK_REPLY">
                                        Quick Reply
                                      </SelectItem>
                                      <SelectItem value="URL">URL</SelectItem>
                                      <SelectItem value="PHONE_NUMBER">
                                        Phone
                                      </SelectItem>
                                    </SelectContent>
                                  </Select>
                                  <Input
                                    placeholder="Button text"
                                    value={button.text}
                                    onChange={(e) => {
                                      const newButtons = [
                                        ...(component.buttons || []),
                                      ];
                                      newButtons[index] = {
                                        ...button,
                                        text: e.target.value,
                                      };
                                      updateComponent(component.id, {
                                        buttons: newButtons,
                                      });
                                    }}
                                  />
                                  {button.type === 'URL' && (
                                    <Input
                                      placeholder="https://example.com"
                                      value={button.url || ''}
                                      onChange={(e) => {
                                        const newButtons = [
                                          ...(component.buttons || []),
                                        ];
                                        newButtons[index] = {
                                          ...button,
                                          url: e.target.value,
                                        };
                                        updateComponent(component.id, {
                                          buttons: newButtons,
                                        });
                                      }}
                                    />
                                  )}
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => {
                                      const newButtons =
                                        component.buttons?.filter(
                                          (_, i) => i !== index
                                        ) || [];
                                      updateComponent(component.id, {
                                        buttons: newButtons,
                                      });
                                    }}
                                  >
                                    <X className="w-4 h-4" />
                                  </Button>
                                </div>
                              ))}
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => {
                                  const newButtons = [
                                    ...(component.buttons || []),
                                    { type: 'QUICK_REPLY' as const, text: '' },
                                  ];
                                  updateComponent(component.id, {
                                    buttons: newButtons,
                                  });
                                }}
                              >
                                <Plus className="w-4 h-4 mr-2" />
                                Add Button
                              </Button>
                            </div>
                          )}
                        </CardContent>
                      </Card>
                    ))}

                    {newTemplate.components.length === 0 && (
                      <div className="text-center py-8 text-gray-500">
                        <MessageSquare className="w-12 h-12 mx-auto mb-4 opacity-50" />
                        <p>
                          No components added yet. Start by adding a header,
                          body, or footer.
                        </p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>
            </div>

            {/* Live Preview */}
            <div className="w-80 bg-gray-100 border-l border-gray-200 p-6 sticky top-0 h-screen overflow-y-auto">
              <div className="flex items-center space-x-2 mb-6">
                <Smartphone className="w-5 h-5 text-gray-600" />
                <h3 className="text-lg font-semibold text-gray-900">
                  Live Preview
                </h3>
              </div>

              <div className="bg-white rounded-3xl shadow-lg overflow-hidden">
                <div className="bg-gray-800 h-6 rounded-t-3xl flex items-center justify-center">
                  <div className="w-16 h-1 bg-gray-600 rounded-full"></div>
                </div>
                {renderPreview()}
                <div className="bg-white h-8 rounded-b-3xl"></div>
              </div>

              {variables.length > 0 && (
                <Card className="mt-6">
                  <CardHeader>
                    <CardTitle className="text-sm">Variables</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      {variables.map((variable, index) => (
                        <div
                          key={index}
                          className="flex items-center space-x-2"
                        >
                          <Badge variant="outline" className="text-xs">
                            {variable}
                          </Badge>
                          <span className="text-xs text-gray-500">
                            Variable {index + 1}
                          </span>
                        </div>
                      ))}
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

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="flex">
        {/* Sidebar */}
        <div className="w-64 bg-white border-r border-gray-200 min-h-screen">
          <div className="p-4 space-y-2">
            {sidebarItems.map((item) => {
              const Icon = item.icon;
              return (
                <Button
                  key={item.label}
                  variant={item.active ? 'secondary' : 'ghost'}
                  className={`w-full justify-start transition-all duration-200 ${
                    item.active
                      ? 'bg-green-50 text-green-600 border-r-2 border-green-500'
                      : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                  }`}
                  onClick={() => setActiveTab(item.label)}
                >
                  <Icon className="w-4 h-4 mr-2" />
                  {item.label}
                </Button>
              );
            })}
          </div>
        </div>

        {/* Main Content */}
        <div className="flex-1 p-6">
          <div className="max-w-7xl mx-auto">
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
              <div>
                <h1 className="text-2xl font-semibold text-gray-900 mb-2">
                  Your Templates
                </h1>
                <p className="text-gray-600">
                  Select or create your template and submit it for WhatsApp
                  approval. All templates must adhere to{' '}
                  <a
                    href="#"
                    className="text-green-600 underline hover:text-green-700"
                  >
                    WhatsApp's guidelines
                  </a>
                  .
                </p>
              </div>
              <div className="flex items-center space-x-3">
                <Button
                  size="sm"
                  className="bg-green-600 hover:bg-green-700 text-white transition-all duration-200 hover:scale-105"
                  onClick={() => setShowTemplateForm(true)}
                >
                  <Plus className="w-4 h-4 mr-2" />
                  New Template Message
                </Button>
              </div>
            </div>

            {/* Controls */}
            <Card className="mb-6">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    <div className="relative">
                      <Search className="w-4 h-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                      <Input
                        placeholder="Search templates..."
                        className="pl-10 w-64"
                      />
                    </div>
                    <div className="flex items-center space-x-2">
                      <div className="w-12 h-12 bg-green-500 rounded-lg flex items-center justify-center relative">
                        <span className="text-white font-bold">3</span>
                        <div className="absolute -top-1 -right-1 w-4 h-4 bg-orange-500 rounded-full flex items-center justify-center">
                          <span className="text-white text-xs">1</span>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <span className="text-sm text-gray-600">
                          Sorted by:
                        </span>
                        <Select value={sortBy} onValueChange={setSortBy}>
                          <SelectTrigger className="w-32">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="latest">Latest</SelectItem>
                            <SelectItem value="oldest">Oldest</SelectItem>
                            <SelectItem value="name">Name</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Button
                      variant="outline"
                      size="sm"
                      className="hover:bg-gray-50"
                    >
                      <Download className="w-4 h-4 mr-2" />
                      Export
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      className="hover:bg-gray-50"
                    >
                      <Upload className="w-4 h-4 mr-2" />
                      Import
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Templates Table */}
            <Card>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-gray-200">
                      <th className="text-left py-3 px-4 font-medium text-gray-700">
                        Template Name
                      </th>
                      <th className="text-left py-3 px-4 font-medium text-gray-700">
                        Category
                      </th>
                      <th className="text-left py-3 px-4 font-medium text-gray-700">
                        Status
                      </th>
                      <th className="text-left py-3 px-4 font-medium text-gray-700">
                        Language
                      </th>
                      <th className="text-left py-3 px-4 font-medium text-gray-700">
                        Last Updated
                      </th>
                      <th className="text-left py-3 px-4 font-medium text-gray-700 w-24">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {templates.map((template, index) => (
                      <tr
                        key={index}
                        className="border-b border-gray-100 hover:bg-gray-50 transition-colors duration-150"
                      >
                        <td className="py-3 px-4">
                          <span className="text-blue-600 font-medium cursor-pointer hover:underline transition-colors duration-150">
                            {template.name}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-gray-700">
                          {template.category}
                        </td>
                        <td className="py-3 px-4">
                          <Badge
                            variant="secondary"
                            className="bg-green-100 text-green-800"
                          >
                            {template.status}
                          </Badge>
                        </td>
                        <td className="py-3 px-4 text-gray-700">
                          {template.language}
                        </td>
                        <td className="py-3 px-4 text-gray-700">
                          {template.lastUpdated}
                        </td>
                        <td className="py-3 px-4">
                          <div className="flex items-center space-x-2">
                            <Button
                              variant="ghost"
                              size="sm"
                              className="hover:bg-gray-100 transition-colors duration-150"
                            >
                              <Copy className="w-4 h-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="hover:bg-gray-100 transition-colors duration-150"
                            >
                              <Eye className="w-4 h-4" />
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          </div>
        </div>
      </div>

      {/* Chat Widget */}
      <div className="fixed bottom-4 right-4">
        <Button className="rounded-full w-12 h-12 bg-green-600 hover:bg-green-700 shadow-lg transition-all duration-200 hover:scale-110">
          <MessageSquare className="w-6 h-6" />
        </Button>
      </div>
    </div>
  );
};

export default BroadcastPage;
