import React, { useState, useRef, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';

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
import {
  createTemplate,
  selectCreateLoading,
  selectLastError,
  selectUserFriendlyError,
  selectIsValidationError,
  clearError,
} from '@/redux/templateSlice';

// Import the separate preview component
import TemplatePreview from './TemplatePreview';
import WarningComponent from '@/components/ui/warning'; // Ad import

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

  const languages = useSelector(selectLanguages);
  const languagesLoading = useSelector(selectLanguagesLoading);
  const mediaData = useSelector(selectMediaData);
  const templatesLoading = useSelector(selectCreateLoading);
  const lastError = useSelector(selectLastError);
  const userFriendlyError = useSelector(selectUserFriendlyError);
  const isValidationError = useSelector(selectIsValidationError);
  console.log(mediaData);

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
  const [variables, setVariables] = useState<Record<string, string>>({});
  console.log(broadcastType);

  const [variableModal, setVariableModal] = useState({
    isOpen: false,
    variableName: '',
    currentContent: '',
  });

  // Add state for success notifications
  const [showSuccess, setShowSuccess] = useState(false);

  // Auto-hide success notification after 3 seconds
  useEffect(() => {
    if (showSuccess) {
      const timer = setTimeout(() => {
        setShowSuccess(false);
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [showSuccess]);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const availableVariables = [
    { key: '1', label: 'Variable 1' },
    { key: '2', label: 'Variable 2' },
    { key: '3', label: 'Variable 3' },
    // { key: 'name', label: 'Name' },
    // { key: 'email', label: 'Email' },
    // { key: 'phone', label: 'Phone' },
    // { key: 'company', label: 'Company' },
    // { key: 'companyMobile', label: 'Company Mobile' },
  ];

  const categories = ['MARKETING', 'UTILITY', 'AUTHENTICATION'];

  useEffect(() => {
    dispatch(fetchAllLanguages());
  }, [dispatch]);

  // Helper function to clean and validate phone numbers
  const cleanPhoneNumber = (phoneNumber: string) => {
    return phoneNumber
      .replace(/[\u200E\u200F\u202A-\u202E\u2066\u2067\u2068\u2069]/g, '') // Remove all directional marks
      .replace(/\s+/g, '') // Remove all spaces
      .replace(/[^\d+\-()]/g, '') // Keep only digits, +, -, ()
      .trim();
  };

  // Enhanced phone number validation
  const validatePhoneNumber = (
    phoneNumber: string
  ): { isValid: boolean; cleanedNumber: string; error?: string } => {
    const cleaned = cleanPhoneNumber(phoneNumber);

    // Check if phone number is empty
    if (!cleaned) {
      return {
        isValid: false,
        cleanedNumber: cleaned,
        error: 'Phone number is required',
      };
    }

    // Must start with +
    if (!cleaned.startsWith('+')) {
      return {
        isValid: false,
        cleanedNumber: cleaned,
        error: 'Phone number must start with +',
      };
    }

    // Remove + for length check
    const digitsOnly = cleaned.replace(/[^\d]/g, '');

    // Check length (country code + number should be 7-15 digits)
    if (digitsOnly.length < 7 || digitsOnly.length > 15) {
      return {
        isValid: false,
        cleanedNumber: cleaned,
        error: 'Phone number must be 7-15 digits long',
      };
    }

    // Check for valid format (basic validation)
    const phoneRegex = /^\+[1-9]\d{6,14}$/;
    if (!phoneRegex.test(cleaned)) {
      return {
        isValid: false,
        cleanedNumber: cleaned,
        error: 'Invalid phone number format',
      };
    }

    return { isValid: true, cleanedNumber: cleaned };
  };

  const insertVariable = (variableKey: string) => {
    // Add space before variable if needed (like in working payload)
    const currentText = bodyText;
    const needsSpace = currentText.length > 0 && !currentText.endsWith(' ');
    const variableText = `${needsSpace ? ' ' : ''}{{${variableKey}}}`;

    setBodyText((prev) => prev + variableText);

    setVariableModal({
      isOpen: true,
      variableName: variableKey,
      currentContent: variables[variableKey] || variableKey, // Use variable name as default
    });
  };

  const saveVariableContent = (variableName: string, content: string) => {
    setVariables((prev) => ({
      ...prev,
      [variableName]: content || variableName, // Use variable name as fallback like in working payload
    }));
  };

  const removeVariable = (variableName: string) => {
    setVariables((prev) => {
      const newVariables = { ...prev };
      delete newVariables[variableName];
      return newVariables;
    });

    const variablePattern = new RegExp(`\\{\\{${variableName}\\}\\}`, 'g');
    setBodyText((prev) => prev.replace(variablePattern, ''));
  };

  const editVariable = (variableName: string) => {
    setVariableModal({
      isOpen: true,
      variableName,
      currentContent: variables[variableName] || '',
    });
  };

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
    let processedValue = value;

    // Clean and validate phone numbers as user types
    if (field === 'phone_number') {
      const validation = validatePhoneNumber(value);
      processedValue = validation.cleanedNumber;

      // You could show validation feedback here if needed
      if (!validation.isValid && value.length > 0) {
        console.warn('Phone validation:', validation.error);
      }
    }

    setButtons(
      buttons.map((button) =>
        button.id === buttonId ? { ...button, [field]: processedValue } : button
      )
    );
  };

  const removeButton = (buttonId: string) => {
    setButtons(buttons.filter((button) => button.id !== buttonId));
  };

  // Debug function to check media state before building payload
  const debugMediaState = () => {
    console.log('=== MEDIA DEBUG ===');
    console.log('mediaData:', mediaData);
    console.log('mediaData.handle:', mediaData.handle);
    console.log('mediaData.image:', mediaData.image);
    console.log('mediaData.publicUrl:', mediaData.publicUrl);
    console.log('mediaData.loading:', mediaData.loading);
    console.log('broadcastType:', broadcastType);
    console.log('==================');
  };

  // UPDATED: buildTemplatePayload with enhanced debugging and validation
  const buildTemplatePayload = () => {
    debugMediaState();
    const components = [];

    // 1. BODY Component FIRST (as in working payload)
    if (!bodyText || !bodyText.trim()) {
      throw new Error('Body text is required');
    }

    const bodyComponent = {
      type: 'BODY',
      text: bodyText.trim(),
    };

    // Enhanced variable handling with detailed logging
    const variableMatches = bodyText.match(/\{\{([^}]+)\}\}/g);
    console.log('🔍 Body text:', bodyText);
    console.log('🔍 Variable matches found:', variableMatches);
    console.log('🔍 Current variables state:', variables);

    if (variableMatches && variableMatches.length > 0) {
      const exampleValues = [];

      for (const match of variableMatches) {
        const varName = match.replace(/[{}]/g, '');
        const content = variables[varName];

        console.log(
          `🔍 Processing variable: ${varName}, content: "${content}"`
        );

        if (!content || content.trim() === '') {
          console.error(`❌ Variable {{${varName}}} has no content!`);
          throw new Error(
            `Variable {{${varName}}} has no content. Please provide content for this variable.`
          );
        }

        exampleValues.push([content.trim()]);
        console.log(
          `✅ Added example for {{${varName}}}: ["${content.trim()}"]`
        );
      }

      bodyComponent.example = {
        body_text: exampleValues,
      };

      console.log(
        '✅ Body component with examples:',
        JSON.stringify(bodyComponent, null, 2)
      );
    } else {
      console.log('ℹ️ No variables found in body text, no examples needed');
    }

    components.push(bodyComponent);

    // 2. FOOTER Component SECOND (if exists)
    if (footerText && footerText.trim()) {
      components.push({
        type: 'FOOTER',
        text: footerText.trim(),
      });
    }

    // 3. HEADER Component THIRD (as in working payload)
    if (broadcastType !== 'none') {
      const headerComponent = {
        type: 'HEADER',
        format: broadcastType.toUpperCase(),
      };

      if (['image', 'video', 'document'].includes(broadcastType)) {
        const whatsappHandle = mediaData.handle || mediaData.image;

        console.log('WhatsApp Handle:', whatsappHandle);

        if (!whatsappHandle) {
          console.error('❌ No media handle found!');
          throw new Error(
            `No ${broadcastType} handle found. Please upload ${broadcastType} again.`
          );
        }

        if (whatsappHandle.trim() === '') {
          console.error('❌ Empty media handle!');
          throw new Error(
            `Empty ${broadcastType} handle. Please upload ${broadcastType} again.`
          );
        }

        headerComponent.example = {
          header_handle: [whatsappHandle],
        };

        console.log('✅ Header component created:', headerComponent);
        components.push(headerComponent);
      } else if (broadcastType === 'text') {
        if (!headerText || !headerText.trim()) {
          throw new Error(
            'Header text is required when text header is selected'
          );
        }
        headerComponent.text = headerText.trim();
        components.push(headerComponent);
      }
    }

    // 4. BUTTONS Component LAST
    if (buttons.length > 0) {
      const validButtons = buttons.filter(
        (button) => button.text && button.text.trim()
      );

      if (validButtons.length > 0) {
        // Validate each button
        validButtons.forEach((button, index) => {
          if (button.type === 'URL' && (!button.url || !button.url.trim())) {
            throw new Error(
              `Button ${index + 1} (${button.text}) is missing URL`
            );
          }
          if (
            button.type === 'PHONE_NUMBER' &&
            (!button.phone_number || !button.phone_number.trim())
          ) {
            throw new Error(
              `Button ${index + 1} (${button.text}) is missing phone number`
            );
          }

          // Validate phone number format
          if (button.type === 'PHONE_NUMBER' && button.phone_number) {
            const validation = validatePhoneNumber(button.phone_number);
            if (!validation.isValid) {
              throw new Error(
                `Button ${index + 1} (${
                  button.text
                }) has invalid phone number: ${validation.error}`
              );
            }
          }
        });

        const buttonsComponent = {
          type: 'BUTTONS',
          buttons: validButtons.map((button) => {
            const buttonData = {
              type: button.type,
              text: button.text.trim(),
            };

            if (button.type === 'URL') {
              buttonData.url = button.url.trim();
            } else if (button.type === 'PHONE_NUMBER') {
              // Clean and validate phone number
              const validation = validatePhoneNumber(button.phone_number);
              if (!validation.isValid) {
                throw new Error(
                  `Invalid phone number for button "${button.text}": ${validation.error}`
                );
              }
              buttonData.phone_number = validation.cleanedNumber;
            }

            return buttonData;
          }),
        };

        components.push(buttonsComponent);
      }
    }

    const payload = {
      name: template.name.trim(),
      language: template.language,
      category: template.category,
      components,
    };

    console.log(
      '✅ Final payload with correct order:',
      JSON.stringify(payload, null, 2)
    );

    // Final validation
    const bodyComp = components.find((c) => c.type === 'BODY');
    if (bodyComp && bodyComp.text.includes('{{') && !bodyComp.example) {
      throw new Error('Body contains variables but no examples provided');
    }

    return payload;
  };

  // Enhanced handleSaveTemplate with better error handling
  const handleSaveTemplate = async () => {
    try {
      console.log('🚀 Starting template save...');

      // Clear any previous errors
      dispatch(clearError());

      // Basic validation
      if (!template.name || !template.name.trim()) {
        alert('Please enter template name');
        return;
      }

      if (!bodyText || !bodyText.trim()) {
        alert('Please enter body text');
        return;
      }

      // Media validation for image/video/document headers
      if (['image', 'video', 'document'].includes(broadcastType)) {
        console.log('Validating media for:', broadcastType);

        if (mediaData.loading) {
          alert('Please wait for the upload to complete');
          return;
        }

        if (mediaData.error) {
          alert(
            `Upload failed: ${mediaData.error}. Please try uploading again.`
          );
          return;
        }

        const whatsappHandle = mediaData.handle || mediaData.image;
        if (!whatsappHandle || whatsappHandle.trim() === '') {
          alert(
            `No ${broadcastType} found. Please upload ${broadcastType} for the header.`
          );
          return;
        }

        console.log('✅ Media validation passed. Handle:', whatsappHandle);
      }

      // Validate header text for text headers
      if (broadcastType === 'text' && (!headerText || !headerText.trim())) {
        alert('Please enter header text');
        return;
      }

      // Auto-populate missing variable content with variable names
      const variableMatches = bodyText.match(/\{\{([^}]+)\}\}/g);
      if (variableMatches) {
        console.log('🔍 Pre-save variable check:', variableMatches);
        console.log('🔍 Current variables:', variables);

        let hasUpdatedVariables = false;
        const updatedVariables = { ...variables };

        variableMatches.forEach((match) => {
          const varName = match.replace(/[{}]/g, '');
          if (!updatedVariables[varName] || !updatedVariables[varName].trim()) {
            console.log(`🔧 Auto-setting variable ${varName} to "${varName}"`);
            updatedVariables[varName] = varName; // Use variable name as content like in working payload
            hasUpdatedVariables = true;
          }
        });

        if (hasUpdatedVariables) {
          setVariables(updatedVariables);
          // Wait for state update before proceeding
          await new Promise((resolve) => setTimeout(resolve, 100));
        }
      }

      // Build and validate payload
      const payload = buildTemplatePayload();

      console.log('📤 Sending payload to API...');

      try {
        const result = await dispatch(createTemplate(payload)).unwrap();

        // Double-check the result doesn't contain an error
        if (result && typeof result === 'object' && 'error' in result) {
          console.error(
            '❌ API returned error in success response:',
            result.error
          );
          // The Redux slice should have caught this, but if it didn't, handle it here
          throw new Error(result.error.message || 'Template creation failed');
        }

        // Show success notification
        console.log('✅ Template created successfully:', result);
        setShowSuccess(true);

        // Reset form
        setTemplate({
          name: '',
          category: 'MARKETING',
          language: 'en',
          components: [],
        });
        setBroadcastType('none');
        setHeaderText('');
        setBodyText('');
        setFooterText('');
        setButtons([]);
        setVariables({});
        dispatch(clearMedia());
      } catch (dispatchError) {
        // This will be caught by the outer catch block
        throw dispatchError;
      }

      // You could add a success notification here using the warning component
    } catch (error) {
      console.error('❌ Save failed:', error);
      // Error is automatically handled by Redux and will show in the WarningComponent
      // No need for additional alerts since the WarningComponent will display the error
    }
  };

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
        headerComponent.example = {
          header_handle: [mediaData.handle || mediaData.image],
        };
      } else if (
        broadcastType === 'video' &&
        (mediaData.publicUrl || mediaData.handle)
      ) {
        headerComponent.previewUrl = mediaData.publicUrl;
        headerComponent.example = {
          header_handle: [mediaData.handle || mediaData.image],
        };
      } else if (
        broadcastType === 'document' &&
        (mediaData.publicUrl || mediaData.handle)
      ) {
        headerComponent.previewUrl = mediaData.publicUrl;
        headerComponent.example = {
          header_handle: [mediaData.handle || mediaData.image],
        };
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

  const getSelectedLanguageName = () => {
    const selectedLang = languages.find(
      (lang) => lang.code === template.language
    );
    return selectedLang ? selectedLang.name : template.language;
  };

  return (
    <div className="flex h-screen bg-gray-50">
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
              disabled={templatesLoading}
            >
              {templatesLoading ? (
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              ) : (
                <Save className="w-4 h-4 mr-2" />
              )}
              {templatesLoading ? 'Saving...' : 'Save Template'}
            </Button>
          </div>
        </div>

        {/* Form and Preview Layout */}
        <div className="flex flex-1 min-h-0">
          {/* Enhanced Error Display using WarningComponent */}
          {lastError && (
            <div className="fixed top-20 left-1/2 transform -translate-x-1/2 z-50 max-w-lg w-full mx-4">
              <WarningComponent
                type="error"
                title={lastError.error_user_title || 'Template Creation Failed'}
                message={
                  userFriendlyError ||
                  'An error occurred while creating the template'
                }
                description={
                  isValidationError
                    ? 'Please check your template configuration and try again.'
                    : lastError.fbtrace_id
                    ? `Trace ID: ${lastError.fbtrace_id}`
                    : undefined
                }
                actions={[
                  {
                    label: 'Dismiss',
                    onClick: () => dispatch(clearError()),
                    variant: 'outline',
                    className: 'border-red-300 text-red-700 hover:bg-red-50',
                  },
                  ...(isValidationError
                    ? [
                        {
                          label: 'Check Phone Numbers',
                          onClick: () => {
                            // Scroll to buttons section
                            const buttonsSection = document.querySelector(
                              '[data-section="buttons"]'
                            );
                            if (buttonsSection) {
                              buttonsSection.scrollIntoView({
                                behavior: 'smooth',
                                block: 'center',
                              });
                            }
                            dispatch(clearError());
                          },
                          variant: 'default' as const,
                          className:
                            'bg-red-600 hover:bg-red-700 text-white border-red-600',
                        },
                      ]
                    : []),
                ]}
                dismissible
                onClose={() => dispatch(clearError())}
                size="md"
                className="shadow-lg"
              />
            </div>
          )}

          {/* Success Notification */}
          {showSuccess && (
            <div className="fixed top-20 left-1/2 transform -translate-x-1/2 z-50 max-w-lg w-full mx-4">
              <WarningComponent
                type="success"
                title="Template Created Successfully!"
                message="Your WhatsApp template has been submitted for approval."
                description="You'll receive a notification once it's approved by WhatsApp."
                actions={[
                  {
                    label: 'Create Another',
                    onClick: () => setShowSuccess(false),
                    variant: 'outline',
                    className:
                      'border-green-300 text-green-700 hover:bg-green-50',
                  },
                ]}
                dismissible
                onClose={() => setShowSuccess(false)}
                size="md"
                className="shadow-lg"
              />
            </div>
          )}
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

                    {/* Variables Preview with Remove/Edit Actions */}
                    {Object.keys(variables).length > 0 && (
                      <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
                        <div className="flex items-center justify-between mb-2">
                          <h4 className="text-sm font-medium text-blue-900">
                            Variable Contents:
                          </h4>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => {
                              const variableMatches =
                                bodyText.match(/\{\{([^}]+)\}\}/g);
                              console.log('📋 Debug Info:');
                              console.log('Body text:', bodyText);
                              console.log('Variables found:', variableMatches);
                              console.log(
                                'Current variables state:',
                                variables
                              );

                              if (variableMatches) {
                                variableMatches.forEach((match) => {
                                  const varName = match.replace(/[{}]/g, '');
                                  const content = variables[varName];
                                  console.log(
                                    `${match}: "${content || 'MISSING'}" ${
                                      !content ? '❌' : '✅'
                                    }`
                                  );
                                });
                              }
                            }}
                            className="text-xs text-blue-600 border-blue-300 hover:bg-blue-100"
                          >
                            Debug Variables
                          </Button>
                        </div>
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
                                  → {value || '❌ No content'}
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
                  <div className="space-y-4" data-section="buttons">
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
                                <div className="space-y-2">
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
                                  {button.phone_number &&
                                    (() => {
                                      const validation = validatePhoneNumber(
                                        button.phone_number
                                      );
                                      return !validation.isValid ? (
                                        <p className="text-xs text-red-500">
                                          {validation.error}
                                        </p>
                                      ) : (
                                        <p className="text-xs text-green-600">
                                          ✓ Valid phone number
                                        </p>
                                      );
                                    })()}
                                </div>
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
            onRemoveVariable={removeVariable}
            onEditVariable={editVariable}
          />
        </div>
      </div>
    </div>
  );
}
