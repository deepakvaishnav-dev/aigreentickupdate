import React from 'react';
import { Button } from '@/components/ui/button';
import { Plus } from 'lucide-react';

interface TemplateHeaderProps {
  onNewTemplate: () => void;
  totalTemplates : number;
}

const TemplateHeader: React.FC<TemplateHeaderProps> = ({ onNewTemplate , totalTemplates }) => {
  return (
    <div className="flex items-center justify-between mb-6">
      <div>
        <h1 className="text-2xl font-semibold text-gray-900 mb-2">
          Your Templates
        </h1>
        <p className="text-gray-600">
          Select or create your template and submit it for WhatsApp approval.
          All templates must adhere to{' '}
          <a href="#" className="text-green-600 underline hover:text-green-700">
            WhatsApp's guidelines
          </a>
          .
        </p>
      </div>
      <div className="flex items-center space-x-3">
        <Button
          size="sm"
          className="bg-green-600 hover:bg-green-700 text-white transition-all duration-200 hover:scale-105"
          onClick={onNewTemplate}
        >
          <Plus className="w-4 h-4 mr-2" />
          New Template Message
        </Button>
      </div>
    </div>
  );
};

export default TemplateHeader;
