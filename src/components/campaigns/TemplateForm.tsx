import React, { useState, useRef, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '@/store'; // Adjust import path

import {
  ArrowLeft,
  Save,
  Upload,
  Plus,
  X,
  Bold,
  Italic,
  Strikethrough,
  Smile,
  Loader2,
  Edit,
  Trash2,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';

// Redux imports
import {
  fetchAllLanguages,
  selectLanguages,
  selectLanguagesLoading,
  Language,
} from '@/redux/languageSlice';
import { uploadMedia, clearMedia, selectMediaData } from '@/redux/mediaSlice';

// Import the separate preview component
import TemplatePreview from './TemplatePreview';

// Types
interface TemplateButton {
  id: string;
  type: 'QUICK_REPLY' | 'PHONE_NUMBER' | 'URL';
  text: string;
  url?: string;
  phone_number?: string;
}

interface Template {
  name: string;
  category: string;
  language: string;
  components: any[];
}

// API Functions
const createTemplate = async (templatePayload: any) => {
  try {
    const response = await fetch('/api/create-template', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(templatePayload),
    });
    const result = await response.json();
    return result;
  } catch (error) {
    console.error('Template creation failed:', error);
    throw error;
  }
};

// Variable Content Modal Component
const VariableContentModal = ({
  isOpen,
  onClose,
  onSave,
  variableName,
  currentContent,
}: {
  isOpen: boolean;
  onClose: () => void;
  onSave: (variableName: string, content: string) => void;
  variableName: string;
  currentContent: string;
}) => {
  const [content, setContent] = useState(currentContent || '');

  const handleSave = () => {
    onSave(variableName, content);
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Variable Content: {variableName}</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <div>
            <Label htmlFor="content">Content for variable {variableName}</Label>
            <Input
              id="content"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder={`Enter content for ${variableName}`}
              className="mt-2"
            />
          </div>
          <p className="text-sm text-muted-foreground">
            This content will be used in API example: {`{{${variableName}}}`} →{' '}
            {content || 'content'}
          </p>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={handleSave}>Save Content</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default function TemplateForm({
  onBack = () => {},
}: {
  onBack?: () => void;
}) {
  const dispatch = useDispatch<AppDispatch>();

  // Redux selectors
  const languages = useSelector(selectLanguages);
  const languagesLoading = useSelector(selectLanguagesLoading);
  const mediaData = useSelector(selectMediaData);

  // Component state
  const [template, setTemplate] = useState<Template>({
    name: '',
    category: 'MARKETING',
    language: 'en',
    components: [],
  });

  const [broadcastType, setBroadcastType] = useState('none');
  const [headerText, setHeaderText] = useState('');
  const [bodyText, setBodyText] = useState('');
  const [footerText, setFooterText] = useState('');
  const [buttons, setButtons] = useState<TemplateButton[]>([]);
  const [variables, setVariables] = useState<Record<string, string>>({}); // Object to store variable content
  const [isSaving, setIsSaving] = useState(false);

  // Variable modal state
  const [variableModal, setVariableModal] = useState({
    isOpen: false,
    variableName: '',
    currentContent: '',
  });

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Available variables for dropdown
  const availableVariables = [
    { key: '1', label: 'Variable 1' },
    { key: '2', label: 'Variable 2' },
    { key: '3', label: 'Variable 3' },
    { key: 'name', label: 'Name' },
    { key: 'email', label: 'Email' },
    { key: 'phone', label: 'Phone' },
    { key: 'company', label: 'Company' },
    { key: 'companyMobile', label: 'Company Mobile' },
  ];

  const categories = ['MARKETING', 'UTILITY', 'AUTHENTICATION'];

  useEffect(() => {
    dispatch(fetchAllLanguages());
  }, [dispatch]);

  // Variable insertion function
  const insertVariable = (variableKey: string) => {
    const variableText = `{{${variableKey}}}`;
    setBodyText((prev) => prev + variableText);

    // Open modal for content input
    setVariableModal({
      isOpen: true,
      variableName: variableKey,
      currentContent: variables[variableKey] || '',
    });
  };

  // Save variable content
  const saveVariableContent = (variableName: string, content: string) => {
    setVariables((prev) => ({
      ...prev,
      [variableName]: content,
    }));
  };

  // NEW: Remove variable function
  const removeVariable = (variableName: string) => {
    // Remove from variables object
    setVariables((prev) => {
      const newVariables = { ...prev };
      delete newVariables[variableName];
      return newVariables;
    });

    // Remove from body text
    const variablePattern = new RegExp(`\\{\\{${variableName}\\}\\}`, 'g');
    setBodyText((prev) => prev.replace(variablePattern, ''));
  };

  // NEW: Edit variable function
  const editVariable = (variableName: string) => {
    setVariableModal({
      isOpen: true,
      variableName,
      currentContent: variables[variableName] || '',
    });
  };

  // File upload handler
  const handleFileUpload = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      await dispatch(uploadMedia(file)).unwrap();
    } catch (error) {
      console.error('Upload failed:', error);
      alert('File upload failed. Please try again.');
    }
  };

  // Button management
  const addButton = (type: TemplateButton['type'] = 'QUICK_REPLY') => {
    const newButton: TemplateButton = {
      id: Date.now().toString(),
      type: type,
      text: '',
      url: type === 'URL' ? 'https://' : undefined,
      phone_number: type === 'PHONE_NUMBER' ? '+91' : undefined,
    };
    setButtons([...buttons, newButton]);
  };

  const updateButton = (
    buttonId: string,
    field: keyof TemplateButton,
    value: string
  ) => {
    setButtons(
      buttons.map((button) =>
        button.id === buttonId ? { ...button, [field]: value } : button
      )
    );
  };

  const removeButton = (buttonId: string) => {
    setButtons(buttons.filter((button) => button.id !== buttonId));
  };

  // Build API payload
  const buildTemplatePayload = () => {
    const components = [];

    // Header component
    if (broadcastType !== 'none') {
      const headerComponent: any = {
        type: 'HEADER',
        format: broadcastType.toUpperCase(),
      };

      if (broadcastType === 'image' && mediaData.handle) {
        headerComponent.example = {
          header_handle: [mediaData.handle],
        };
      } else if (broadcastType === 'video' && mediaData.handle) {
        headerComponent.example = {
          header_handle: [mediaData.handle],
        };
      } else if (broadcastType === 'document' && mediaData.handle) {
        headerComponent.example = {
          header_handle: [mediaData.handle],
        };
      } else if (broadcastType === 'text' && headerText) {
        headerComponent.text = headerText;
      }

      components.push(headerComponent);
    }

    // Body component
    if (bodyText && bodyText.trim()) {
      const bodyComponent: any = {
        type: 'BODY',
        text: bodyText,
      };

      // Add example if variables are found
      const variableMatches = bodyText.match(/\{\{(\w+|\d+)\}\}/g);
      if (variableMatches) {
        const exampleValues = variableMatches.map((match) => {
          const varName = match.replace(/[{}]/g, '');
          const content = variables[varName];
          return content ? [content] : [varName];
        });
        bodyComponent.example = {
          body_text: exampleValues,
        };
      }

      components.push(bodyComponent);
    }

    // Footer component
    if (footerText) {
      components.push({
        type: 'FOOTER',
        text: footerText,
      });
    }

    // Buttons component
    if (buttons.length > 0) {
      const validButtons = buttons.filter((button) => button.text.trim());
      if (validButtons.length > 0) {
        const buttonsComponent = {
          type: 'BUTTONS',
          buttons: validButtons.map((button) => {
            const buttonData: any = {
              type: button.type,
              text: button.text,
            };

            if (button.type === 'URL' && button.url) {
              buttonData.url = button.url;
            } else if (button.type === 'PHONE_NUMBER' && button.phone_number) {
              buttonData.phone_number = button.phone_number;
            }

            return buttonData;
          }),
        };
        components.push(buttonsComponent);
      }
    }

    return {
      name: template.name,
      language: template.language, // This will be the language code
      category: template.category,
      components,
    };
  };

  // Save template
  const handleSaveTemplate = async () => {
    if (!template.name.trim()) {
      alert('Please enter template name');
      return;
    }

    if (!bodyText.trim()) {
      alert('Please enter body text');
      return;
    }

    setIsSaving(true);
    try {
      const payload = buildTemplatePayload();
      console.log('Template Payload:', JSON.stringify(payload, null, 2));

      const result = await createTemplate(payload);
      console.log('Template created:', result);
      alert('Template saved successfully!');

      // Optionally reset form or navigate back
      // onBack();
    } catch (error) {
      console.error('Save failed:', error);
      alert('Failed to save template. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  // Build template for preview
  const buildTemplateForPreview = () => {
    const components = [];

    if (broadcastType !== 'none') {
      const headerComponent: any = {
        type: 'HEADER',
        format: broadcastType.toUpperCase(),
      };

      if (
        broadcastType === 'image' &&
        (mediaData.publicUrl || mediaData.handle)
      ) {
        headerComponent.previewUrl = mediaData.publicUrl;
        headerComponent.example = { header_handle: [mediaData.handle] };
      } else if (
        broadcastType === 'video' &&
        (mediaData.publicUrl || mediaData.handle)
      ) {
        headerComponent.previewUrl = mediaData.publicUrl;
        headerComponent.example = { header_handle: [mediaData.handle] };
      } else if (
        broadcastType === 'document' &&
        (mediaData.publicUrl || mediaData.handle)
      ) {
        headerComponent.previewUrl = mediaData.publicUrl;
        headerComponent.example = { header_handle: [mediaData.handle] };
      } else if (broadcastType === 'text' && headerText) {
        headerComponent.text = headerText;
      }

      components.push(headerComponent);
    }

    if (bodyText && bodyText.trim()) {
      components.push({
        type: 'BODY',
        text: bodyText,
      });
    }

    if (footerText) {
      components.push({
        type: 'FOOTER',
        text: footerText,
      });
    }

    if (buttons.length > 0) {
      const validButtons = buttons.filter((button) => button.text.trim());
      if (validButtons.length > 0) {
        components.push({
          type: 'BUTTONS',
          buttons: validButtons,
        });
      }
    }

    return {
      ...template,
      components,
    };
  };

  // Get selected language name for display
  const getSelectedLanguageName = () => {
    const selectedLang = languages.find(
      (lang) => lang.code === template.language
    );
    return selectedLang ? selectedLang.name : template.language;
  };

  return (
    <div className="flex h-screen bg-gray-50">
      {/* Variable Content Modal */}
      <VariableContentModal
        isOpen={variableModal.isOpen}
        onClose={() =>
          setVariableModal({
            isOpen: false,
            variableName: '',
            currentContent: '',
          })
        }
        onSave={saveVariableContent}
        variableName={variableModal.variableName}
        currentContent={variableModal.currentContent}
      />

      {/* Main Content */}
      <div className="flex-1 flex flex-col">
        {/* Header */}
        <div className="bg-white border-b border-gray-200 px-6 py-4 flex-shrink-0">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Button variant="ghost" onClick={onBack} size="sm">
                <ArrowLeft className="w-4 h-4" />
              </Button>
              <div>
                <h1 className="text-xl font-semibold text-gray-900">
                  New Template
                </h1>
              </div>
            </div>
            <Button
              className="bg-green-600 hover:bg-green-700"
              onClick={handleSaveTemplate}
              disabled={isSaving}
            >
              {isSaving ? (
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              ) : (
                <Save className="w-4 h-4 mr-2" />
              )}
              {isSaving ? 'Saving...' : 'Save Template'}
            </Button>
          </div>
        </div>

        {/* Form and Preview Layout */}
        <div className="flex flex-1 min-h-0">
          {/* Form Content */}
          <div className="flex-1 overflow-y-auto">
            <div className="p-6">
              <div className="max-w-4xl mx-auto space-y-6 pb-8">
                <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 space-y-8">
                  {/* Basic Template Info */}
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="templateName">Template Name *</Label>
                        <Input
                          id="templateName"
                          value={template.name}
                          onChange={(e) =>
                            setTemplate({ ...template, name: e.target.value })
                          }
                          placeholder="e.g., welcome_message"
                          required
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Category</Label>
                        <Select
                          value={template.category}
                          onValueChange={(value) =>
                            setTemplate({ ...template, category: value })
                          }
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {categories.map((category) => (
                              <SelectItem key={category} value={category}>
                                {category}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label>Language</Label>
                        <Select
                          value={template.language}
                          onValueChange={(value) =>
                            setTemplate({ ...template, language: value })
                          }
                        >
                          <SelectTrigger>
                            <SelectValue>
                              {languagesLoading
                                ? 'Loading...'
                                : getSelectedLanguageName()}
                            </SelectValue>
                          </SelectTrigger>
                          <SelectContent>
                            {languages.map((language) => (
                              <SelectItem
                                key={language.id}
                                value={language.code}
                              >
                                {language.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                  </div>

                  {/* Header Section */}
                  <div className="space-y-4">
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900 flex items-center">
                        Header
                        <Badge variant="secondary" className="ml-2">
                          Optional
                        </Badge>
                      </h3>
                      <p className="text-sm text-muted-foreground">
                        Add media or text to make your message stand out
                      </p>
                    </div>

                    <RadioGroup
                      value={broadcastType}
                      onValueChange={setBroadcastType}
                      className="flex flex-wrap gap-6"
                    >
                      {[
                        { value: 'none', label: 'None' },
                        { value: 'text', label: 'Text' },
                        { value: 'image', label: 'Image' },
                        { value: 'video', label: 'Video' },
                        { value: 'document', label: 'Document' },
                      ].map(({ value, label }) => (
                        <div
                          key={value}
                          className="flex items-center space-x-2"
                        >
                          <RadioGroupItem value={value} id={value} />
                          <Label htmlFor={value} className="cursor-pointer">
                            {label}
                          </Label>
                        </div>
                      ))}
                    </RadioGroup>

                    {broadcastType === 'text' && (
                      <div className="space-y-3">
                        <Input
                          placeholder="Enter header text"
                          value={headerText}
                          onChange={(e) => setHeaderText(e.target.value)}
                          maxLength={60}
                        />
                        <p className="text-xs text-muted-foreground">
                          Max 60 characters
                        </p>
                      </div>
                    )}

                    {(broadcastType === 'image' ||
                      broadcastType === 'video' ||
                      broadcastType === 'document') && (
                      <div className="space-y-3">
                        <p className="text-sm text-blue-600">
                          {broadcastType === 'image' &&
                            '(Supported: .jpeg, .png)'}
                          {broadcastType === 'video' &&
                            '(Supported: .mp4, .3gp)'}
                          {broadcastType === 'document' &&
                            '(Supported: .pdf, .doc, .docx)'}
                        </p>

                        <div className="border-2 border-dashed border-gray-300 rounded-lg p-4">
                          <div className="text-center">
                            <Button
                              variant="outline"
                              onClick={() => fileInputRef.current?.click()}
                              className="border-green-500 text-green-600 hover:bg-green-50"
                              disabled={mediaData.loading}
                            >
                              {mediaData.loading ? (
                                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                              ) : (
                                <Upload className="w-4 h-4 mr-2" />
                              )}
                              {mediaData.loading
                                ? 'Uploading...'
                                : `Upload ${broadcastType}`}
                            </Button>
                            <input
                              ref={fileInputRef}
                              type="file"
                              accept={
                                broadcastType === 'image'
                                  ? 'image/*'
                                  : broadcastType === 'video'
                                  ? 'video/*'
                                  : broadcastType === 'document'
                                  ? '.pdf,.doc,.docx'
                                  : '*'
                              }
                              onChange={handleFileUpload}
                              className="hidden"
                            />
                          </div>

                          {mediaData.publicUrl && (
                            <div className="mt-4 p-2 bg-green-50 border border-green-200 rounded-md">
                              <div className="flex items-center justify-between">
                                <div className="flex items-center space-x-2">
                                  <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                                  <span className="text-sm text-green-700">
                                    File uploaded successfully
                                  </span>
                                </div>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => dispatch(clearMedia())}
                                  className="text-red-500 hover:text-red-700"
                                >
                                  <X className="w-4 h-4" />
                                </Button>
                              </div>
                              {broadcastType === 'image' && (
                                <img
                                  src={mediaData.publicUrl}
                                  alt="Preview"
                                  className="mt-2 max-h-32 rounded border"
                                />
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Body Section */}
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <h3 className="text-lg font-semibold text-gray-900">
                        Body *
                      </h3>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button
                            variant="outline"
                            size="sm"
                            className="text-green-600 border-green-200 hover:bg-green-50"
                          >
                            <Plus className="w-4 h-4 mr-1" />
                            Add Variable
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent>
                          {availableVariables.map((variable) => (
                            <DropdownMenuItem
                              key={variable.key}
                              onClick={() => insertVariable(variable.key)}
                              className="cursor-pointer"
                            >
                              <div className="flex flex-col">
                                <span className="font-mono text-sm">
                                  {'{{' + variable.key + '}}'}
                                </span>
                                <span className="text-xs text-muted-foreground">
                                  {variable.label}
                                </span>
                              </div>
                            </DropdownMenuItem>
                          ))}
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>

                    <p className="text-sm text-muted-foreground">
                      Enter your message content. Use variables like{' '}
                      <code className="text-green-600 bg-green-50 px-1 rounded">
                        {'{{name}}'}
                      </code>{' '}
                      to personalize messages.
                    </p>

                    <div className="space-y-2">
                      <div className="flex items-center justify-between p-2 bg-muted rounded-md">
                        <div className="flex items-center space-x-1">
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-8 w-8 p-0"
                          >
                            <Bold className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-8 w-8 p-0"
                          >
                            <Italic className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-8 w-8 p-0"
                          >
                            <Strikethrough className="w-4 h-4" />
                          </Button>
                          <div className="w-px h-6 bg-gray-300 mx-2"></div>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-8 w-8 p-0"
                          >
                            <Smile className="w-4 h-4" />
                          </Button>
                        </div>
                        <Badge variant="outline">
                          {bodyText.length || 0}/1024
                        </Badge>
                      </div>

                      <Textarea
                        value={bodyText}
                        onChange={(e) => setBodyText(e.target.value)}
                        placeholder="Enter your message body..."
                        className="min-h-[120px] resize-none"
                        maxLength={1024}
                        required
                      />
                    </div>

                    {/* UPDATED: Variables Preview with Remove/Edit Actions */}
                    {Object.keys(variables).length > 0 && (
                      <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
                        <h4 className="text-sm font-medium text-blue-900 mb-2">
                          Variable Contents:
                        </h4>
                        <div className="space-y-2">
                          {Object.entries(variables).map(([key, value]) => (
                            <div
                              key={key}
                              className="flex items-center justify-between p-2 bg-white rounded border border-blue-100"
                            >
                              <div className="flex items-center space-x-2 flex-1 min-w-0">
                                <span className="text-sm font-mono text-blue-700 flex-shrink-0">
                                  {'{{' + key + '}}'}
                                </span>
                                <span className="text-sm text-blue-600 truncate">
                                  → {value || 'No content'}
                                </span>
                              </div>
                              <div className="flex items-center space-x-1 flex-shrink-0">
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => editVariable(key)}
                                  className="h-6 w-6 p-0 text-blue-600 hover:text-blue-700 hover:bg-blue-100"
                                  title="Edit variable"
                                >
                                  <Edit className="w-3 h-3" />
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => removeVariable(key)}
                                  className="h-6 w-6 p-0 text-red-500 hover:text-red-700 hover:bg-red-100"
                                  title="Remove variable"
                                >
                                  <Trash2 className="w-3 h-3" />
                                </Button>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Footer Section */}
                  <div className="space-y-4">
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900 flex items-center">
                        Footer
                        <Badge variant="secondary" className="ml-2">
                          Optional
                        </Badge>
                      </h3>
                      <p className="text-sm text-muted-foreground">
                        Add a short line of text to the bottom of your message
                        template.
                      </p>
                    </div>
                    <Input
                      value={footerText}
                      onChange={(e) => setFooterText(e.target.value)}
                      placeholder="Footer text (optional)"
                      maxLength={60}
                    />
                    <p className="text-xs text-muted-foreground">
                      Max 60 characters
                    </p>
                  </div>

                  {/* Buttons Section */}
                  <div className="space-y-4">
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900 flex items-center">
                        Buttons
                        <Badge variant="secondary" className="ml-2">
                          Optional
                        </Badge>
                      </h3>
                      <p className="text-sm text-muted-foreground">
                        Add interactive buttons to your template. You can add up
                        to 10 buttons.
                      </p>
                    </div>

                    <div className="space-y-4">
                      {buttons.map((button) => (
                        <Card key={button.id} className="p-4">
                          <div className="flex items-start space-x-3">
                            <Select
                              value={button.type}
                              onValueChange={(value: TemplateButton['type']) =>
                                updateButton(button.id, 'type', value)
                              }
                            >
                              <SelectTrigger className="w-40">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="QUICK_REPLY">
                                  Quick Reply
                                </SelectItem>
                                <SelectItem value="PHONE_NUMBER">
                                  Call Phone
                                </SelectItem>
                                <SelectItem value="URL">
                                  Visit Website
                                </SelectItem>
                              </SelectContent>
                            </Select>

                            <div className="flex-1 space-y-2">
                              <Input
                                placeholder="Button text"
                                value={button.text}
                                onChange={(e) =>
                                  updateButton(
                                    button.id,
                                    'text',
                                    e.target.value
                                  )
                                }
                                maxLength={20}
                              />

                              {button.type === 'URL' && (
                                <Input
                                  placeholder="https://example.com"
                                  value={button.url || ''}
                                  onChange={(e) =>
                                    updateButton(
                                      button.id,
                                      'url',
                                      e.target.value
                                    )
                                  }
                                />
                              )}

                              {button.type === 'PHONE_NUMBER' && (
                                <Input
                                  placeholder="+917710955555"
                                  value={button.phone_number || ''}
                                  onChange={(e) =>
                                    updateButton(
                                      button.id,
                                      'phone_number',
                                      e.target.value
                                    )
                                  }
                                />
                              )}
                            </div>

                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => removeButton(button.id)}
                              className="text-red-500 hover:text-red-700"
                            >
                              <X className="w-4 h-4" />
                            </Button>
                          </div>
                        </Card>
                      ))}

                      {buttons.length < 10 && (
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button
                              variant="outline"
                              className="w-full border-dashed border-2 h-12"
                            >
                              <Plus className="w-4 h-4 mr-2" />
                              Add Button
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent>
                            <DropdownMenuItem
                              onClick={() => addButton('QUICK_REPLY')}
                            >
                              Quick Reply
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              onClick={() => addButton('PHONE_NUMBER')}
                            >
                              Call Phone
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => addButton('URL')}>
                              Visit Website
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Template Preview - Right Sidebar */}
          <TemplatePreview
            template={buildTemplateForPreview()}
            variables={variables}
            loading={mediaData.loading}
           
          />
        </div>
      </div>
    </div>
  );
}
