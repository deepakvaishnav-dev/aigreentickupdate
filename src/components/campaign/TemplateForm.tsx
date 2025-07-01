import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { ArrowLeft, Save } from 'lucide-react';
import Sidebar from './Sidebar';
import TemplateComponents from './TemplateComponents';
import TemplatePreview from './TemplatePreview';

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

interface TemplateFormProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onBack: () => void;
}

const TemplateForm: React.FC<TemplateFormProps> = ({
  activeTab,
  setActiveTab,
  onBack,
}) => {
  const [newTemplate, setNewTemplate] = useState<NewTemplate>({
    name: '',
    category: 'MARKETING',
    language: 'en',
    components: [],
  });
  const [variables, setVariables] = useState<string[]>([]);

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

  const handleSave = () => {
    console.log('Save template:', newTemplate);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="flex">
        <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />

        <div className="flex-1 flex">
          <div className="flex-1 p-6 overflow-y-auto">
            <div className="max-w-4xl mx-auto">
              {/* Header */}
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center space-x-4">
                  <Button variant="ghost" onClick={onBack} className="p-2">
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
                  onClick={handleSave}
                >
                  <Save className="w-4 h-4 mr-2" />
                  Save Template
                </Button>
              </div>

              {/* Template Configuration */}
              <Card className="mb-6 border-0">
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
              <TemplateComponents
                components={newTemplate.components}
                onAddComponent={addComponent}
                onUpdateComponent={updateComponent}
                onRemoveComponent={removeComponent}
                onAddVariable={addVariable}
              />
            </div>
          </div>

          {/* Live Preview */}
          <TemplatePreview template={newTemplate} variables={variables} />
        </div>
      </div>
    </div>
  );
};

export default TemplateForm;
