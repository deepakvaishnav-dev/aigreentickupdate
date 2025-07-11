import React, { useState, useRef } from 'react';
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
  Eye,
  Phone,
  ExternalLink,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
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
import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Underline from '@tiptap/extension-underline';
import Placeholder from '@tiptap/extension-placeholder';

// Template Preview Component
const TemplatePreview = ({ template, variables }) => {
  const renderPreview = () => {
    const headerComponent = template.components.find(
      (c) => c.type === 'HEADER'
    );
    const bodyComponent = template.components.find((c) => c.type === 'BODY');
    const footerComponent = template.components.find(
      (c) => c.type === 'FOOTER'
    );
    const buttonsComponent = template.components.find(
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
              {headerComponent.format === 'VIDEO' &&
                headerComponent.video_url && (
                  <video
                    src={headerComponent.video_url}
                    className="w-full h-32 object-cover rounded-lg mb-2"
                    controls
                  />
                )}
              {headerComponent.format === 'DOCUMENT' &&
                headerComponent.document_url && (
                  <div className="w-full h-32 bg-gray-100 rounded-lg mb-2 flex items-center justify-center">
                    <span className="text-gray-600 text-sm">📄 Document</span>
                  </div>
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

  return (
    <div className="w-80 bg-gray-100 border-l border-gray-200 p-6 flex-shrink-0">
      <div className="flex items-center space-x-2 mb-6">
        <Eye className="w-5 h-5 text-gray-600" />
        <h3 className="text-lg font-semibold text-gray-900">Live Preview</h3>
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
                <div key={index} className="flex items-center space-x-2">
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
  );
};

export default function TemplateForm({ onBack = () => {} }) {
  /* ------------------------------------------------------------------------ */
  /* Rich-text editor setup for body content                                  */
  /* ------------------------------------------------------------------------ */
  const editor = useEditor({
    extensions: [
      StarterKit,
      Underline,
      Placeholder.configure({
        placeholder: 'hi {{name}}',
      }),
    ],
    content: 'hi {{name}}',
    editorProps: {
      attributes: {
        class:
          'prose prose-sm sm:prose lg:prose-lg xl:prose-2xl mx-auto focus:outline-none min-h-[100px] p-3',
      },
    },
  });

  /* ------------------------------------------------------------------------ */
  /* Component state                                                          */
  /* ------------------------------------------------------------------------ */
  const [template, setTemplate] = useState({
    name: 'gas',
    category: 'Marketing',
    language: 'English (US)',
    components: [],
  });

  const [broadcastType, setBroadcastType] = useState('image');
  const [mediaUrl, setMediaUrl] = useState(
    'https://cdn.clare.ai/wati/images/WATI_logo_square_2.png'
  );
  const [headerText, setHeaderText] = useState('');
  const [footerText, setFooterText] = useState('');
  const [buttons, setButtons] = useState([]);
  const [variables, setVariables] = useState(['{{name}}']);
  const fileInputRef = useRef(null);

  /* ------------------------------------------------------------------------ */
  /* Variables and helpers                                                    */
  /* ------------------------------------------------------------------------ */
  const availableVariables = [
    'name',
    'email',
    'phone',
    'company',
    'order_id',
    'amount',
    'date',
    'time',
  ];
  const categories = ['Marketing', 'Utility', 'Authentication'];
  const languages = ['English (US)', 'Hindi', 'Spanish', 'French', 'German'];

  const insertVariable = (variable) => {
    if (!editor) return;
    try {
      const variableText = `{{${variable}}}`;
      editor.chain().focus().insertContent(variableText).run();

      // Add to variables array if not already present
      if (!variables.includes(variableText)) {
        setVariables([...variables, variableText]);
      }
    } catch (error) {
      console.error('Error inserting variable:', error);
    }
  };

  const handleFileUpload = (event) => {
    const file = event.target.files?.[0];
    if (file) {
      const url = URL.createObjectURL(file);
      setMediaUrl(url);
    }
  };

  const formatText = (format) => {
    if (!editor) return;

    try {
      switch (format) {
        case 'bold':
          editor.chain().focus().toggleBold().run();
          break;
        case 'italic':
          editor.chain().focus().toggleItalic().run();
          break;
        case 'strikethrough':
          editor.chain().focus().toggleStrike().run();
          break;
        case 'underline':
          editor.chain().focus().toggleUnderline().run();
          break;
      }
    } catch (error) {
      console.error('Error formatting text:', error);
    }
  };

  const addButton = (type = 'QUICK_REPLY') => {
    const newButton = {
      id: Date.now().toString(),
      type: type,
      text: '',
      url: type === 'URL' ? 'https://' : '',
      phone_number: type === 'PHONE_NUMBER' ? '+1' : '',
    };
    setButtons([...buttons, newButton]);
  };

  const updateButton = (buttonId, field, value) => {
    setButtons(
      buttons.map((button) =>
        button.id === buttonId ? { ...button, [field]: value } : button
      )
    );
  };

  const removeButton = (buttonId) => {
    setButtons(buttons.filter((button) => button.id !== buttonId));
  };

  const getEditorText = () => {
    if (!editor) return '';
    try {
      return editor.getText() || '';
    } catch (error) {
      return '';
    }
  };

  // Build template structure for preview component
  const buildTemplateForPreview = () => {
    const components = [];

    // Add header component
    if (broadcastType !== 'none') {
      const headerComponent = {
        id: 'header',
        type: 'HEADER',
        format: broadcastType.toUpperCase(),
      };

      if (broadcastType === 'image' && mediaUrl) {
        headerComponent.image_url = mediaUrl;
      } else if (broadcastType === 'video' && mediaUrl) {
        headerComponent.video_url = mediaUrl;
      } else if (broadcastType === 'document' && mediaUrl) {
        headerComponent.document_url = mediaUrl;
      } else if (broadcastType === 'text' && headerText) {
        headerComponent.text = headerText;
      }

      components.push(headerComponent);
    }

    // Add body component
    const bodyText = getEditorText();
    if (bodyText) {
      // Replace variables with sample values for preview
      const processedBodyText = bodyText.replace(
        /\{\{(\w+)\}\}/g,
        (match, varName) => {
          const sampleValues = {
            name: 'John',
            email: 'john@example.com',
            phone: '+1234567890',
            company: 'Acme Corp',
            order_id: 'ORD123',
            amount: '$99.99',
            date: '2024-01-15',
            time: '2:30 PM',
          };
          return sampleValues[varName] || match;
        }
      );

      components.push({
        id: 'body',
        type: 'BODY',
        text: processedBodyText,
      });
    }

    // Add footer component
    if (footerText) {
      components.push({
        id: 'footer',
        type: 'FOOTER',
        text: footerText,
      });
    }

    // Add buttons component
    if (buttons.length > 0) {
      components.push({
        id: 'buttons',
        type: 'BUTTONS',
        buttons: buttons.map((button) => ({
          type: button.type,
          text: button.text,
          url: button.url,
          phone_number: button.phone_number,
        })),
      });
    }

    return {
      ...template,
      components,
    };
  };

  /* ------------------------------------------------------------------------ */
  /* Render                                                                   */
  /* ------------------------------------------------------------------------ */
  return (
    <div className="flex h-screen bg-gray-50">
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
                  New Templates
                </h1>
              </div>
            </div>
            <Button className="bg-green-600 hover:bg-green-700">
              <Save className="w-4 h-4 mr-2" />
              Save Template
            </Button>
          </div>
        </div>

        <div className="flex flex-1 min-h-0">
          {/* Scrollable Form Content */}
          <div className="flex-1 scrollbar-hide overflow-y-auto">
            <div className="p-6">
              <div className="max-w-4xl mx-auto space-y-6 pb-8">
                {/* Single Template Form Card */}
                <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 space-y-8">
                  {/* Template Basic Info */}
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="templateName">Template Name</Label>
                        <Input
                          id="templateName"
                          value={template.name}
                          onChange={(e) =>
                            setTemplate({ ...template, name: e.target.value })
                          }
                          placeholder="e.g., welcome_message"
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
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {languages.map((language) => (
                              <SelectItem key={language} value={language}>
                                {language}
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
                        Broadcast title
                        <Badge variant="secondary" className="ml-2">
                          Optional
                        </Badge>
                      </h3>
                      <p className="text-sm text-muted-foreground">
                        Highlight your brand here, use images or videos, to
                        stand out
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

                    {(broadcastType === 'image' ||
                      broadcastType === 'video' ||
                      broadcastType === 'document') && (
                      <div className="space-y-3">
                        <p className="text-sm text-blue-600">
                          {broadcastType === 'image' && '(Image: .jpeg, .png)'}
                          {broadcastType === 'video' && '(Video: .mp4, .3gp)'}
                          {broadcastType === 'document' &&
                            '(Document: .pdf, .doc, .docx)'}
                        </p>
                        <div className="flex items-center space-x-4">
                          <Input
                            placeholder={
                              broadcastType === 'image'
                                ? 'https://cdn.clare.ai/wati/images/WATI_logo_square_2.png'
                                : `Enter ${broadcastType} URL`
                            }
                            value={mediaUrl}
                            onChange={(e) => setMediaUrl(e.target.value)}
                            className="flex-1"
                          />
                          <Badge variant="outline">0/2000</Badge>
                          <span className="text-muted-foreground">or</span>
                          <Button
                            variant="outline"
                            onClick={() => fileInputRef.current?.click()}
                            className="border-green-500 text-green-600 hover:bg-green-50"
                          >
                            <Upload className="w-4 h-4 mr-2" />
                            Upload Media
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
                        <Button
                          variant="link"
                          size="sm"
                          className="px-0 text-green-600"
                          onClick={() => insertVariable('title')}
                        >
                          <Plus className="w-4 h-4 mr-1" />
                          Add Variable
                        </Button>
                      </div>
                    )}

                    {broadcastType === 'text' && (
                      <div className="space-y-3">
                        <Input
                          placeholder="Enter header text"
                          value={headerText}
                          onChange={(e) => setHeaderText(e.target.value)}
                        />
                        <Button
                          variant="link"
                          size="sm"
                          className="px-0 text-green-600"
                          onClick={() => insertVariable('title')}
                        >
                          <Plus className="w-4 h-4 mr-1" />
                          Add Variable
                        </Button>
                      </div>
                    )}
                  </div>

                  {/* Body Section with Rich Text Editor */}
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <h3 className="text-lg font-semibold text-gray-900">
                        Body
                      </h3>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button
                            variant="link"
                            size="sm"
                            className="px-0 text-green-600"
                          >
                            <Plus className="w-4 h-4 mr-1" />
                            Add Variable
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent>
                          {availableVariables.map((variable) => (
                            <DropdownMenuItem
                              key={variable}
                              onClick={() => insertVariable(variable)}
                            >
                              <span className="font-mono text-sm">
                                {'{{' + variable + '}}'}
                              </span>
                            </DropdownMenuItem>
                          ))}
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      Make your messages personal using variables like{' '}
                      <code className="text-green-600 bg-green-50 px-1 rounded">
                        {'{{name}}'}
                      </code>{' '}
                      and get more replies!
                    </p>

                    {/* Text Formatting Toolbar */}
                    <div className="flex items-center justify-between p-2 bg-muted rounded-md">
                      <div className="flex items-center space-x-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => formatText('bold')}
                          className={`h-8 w-8 p-0 ${
                            editor?.isActive('bold') ? 'bg-gray-200' : ''
                          }`}
                        >
                          <Bold className="w-4 h-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => formatText('italic')}
                          className={`h-8 w-8 p-0 ${
                            editor?.isActive('italic') ? 'bg-gray-200' : ''
                          }`}
                        >
                          <Italic className="w-4 h-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => formatText('strikethrough')}
                          className={`h-8 w-8 p-0 ${
                            editor?.isActive('strike') ? 'bg-gray-200' : ''
                          }`}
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
                        {getEditorText().length || 0}/1024
                      </Badge>
                    </div>

                    {/* Rich Text Editor */}
                    <div className="border border-gray-300 rounded-lg min-h-[120px] focus-within:ring-2 focus-within:ring-green-500 focus-within:border-transparent">
                      {editor ? (
                        <EditorContent
                          editor={editor}
                          className="prose max-w-none"
                        />
                      ) : (
                        <div className="p-3 text-gray-500">
                          Loading editor...
                        </div>
                      )}
                    </div>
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
                        Add interactive buttons to your template (max 3
                        buttons).
                      </p>
                    </div>

                    <div className="space-y-4">
                      {buttons.map((button) => (
                        <Card key={button.id} className="p-4">
                          <div className="flex items-start space-x-3">
                            <Select
                              value={button.type}
                              onValueChange={(value) =>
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
                                  placeholder="+1234567890"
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

                      {buttons.length < 3 && (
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

          {/* Fixed Preview Panel */}
          <TemplatePreview
            template={buildTemplateForPreview()}
            variables={variables}
          />
        </div>
      </div>
    </div>
  );
}
