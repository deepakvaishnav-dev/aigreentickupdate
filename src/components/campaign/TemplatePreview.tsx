import React from 'react';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Smartphone } from 'lucide-react';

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

interface TemplatePreviewProps {
  template: NewTemplate;
  variables: string[];
}

const TemplatePreview: React.FC<TemplatePreviewProps> = ({
  template,
  variables,
}) => {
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
    <div className="w-80 bg-gray-100 border-l border-gray-200 p-6 sticky top-0 h-screen overflow-y-auto">
      <div className="flex items-center space-x-2 mb-6">
        <Smartphone className="w-5 h-5 text-gray-600" />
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

export default TemplatePreview;
