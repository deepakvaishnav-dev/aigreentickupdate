import React from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Copy, Eye, MoreHorizontal } from 'lucide-react';

interface Template {
  name: string;
  category: string;
  status: string;
  language: string;
  lastUpdated: string;
}

interface TemplateTableProps {
  templates: Template[];
}

const TemplateTable: React.FC<TemplateTableProps> = ({ templates }) => {
  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'approved':
        return 'bg-green-50 text-green-700 border-green-200';
      case 'pending':
        return 'bg-yellow-50 text-yellow-700 border-yellow-200';
      case 'rejected':
        return 'bg-red-50 text-red-700 border-red-200';
      default:
        return 'bg-gray-50 text-gray-700 border-gray-200';
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category.toLowerCase()) {
      case 'marketing':
        return 'bg-blue-50 text-blue-700';
      case 'utility':
        return 'bg-purple-50 text-purple-700';
      case 'authentication':
        return 'bg-orange-50 text-orange-700';
      default:
        return 'bg-gray-50 text-gray-700';
    }
  };

  return (
    <Card className="shadow-sm border-0">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="bg-gray-50/50">
              <th className="text-left py-4 px-6 font-semibold text-gray-800 text-sm uppercase tracking-wide">
                Template Name
              </th>
              <th className="text-left py-4 px-6 font-semibold text-gray-800 text-sm uppercase tracking-wide">
                Category
              </th>
              <th className="text-left py-4 px-6 font-semibold text-gray-800 text-sm uppercase tracking-wide">
                Status
              </th>
              <th className="text-left py-4 px-6 font-semibold text-gray-800 text-sm uppercase tracking-wide">
                Language
              </th>
              <th className="text-left py-4 px-6 font-semibold text-gray-800 text-sm uppercase tracking-wide">
                Last Updated
              </th>
              <th className="text-right py-4 px-6 font-semibold text-gray-800 text-sm uppercase tracking-wide">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {templates.map((template, index) => (
              <tr
                key={index}
                className="hover:bg-gray-50/50 transition-all duration-200 group"
              >
                <td className="py-4 px-6">
                  <div className="flex items-center space-x-3">
                    <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                    <span className="text-gray-900 font-medium cursor-pointer hover:text-blue-600 transition-colors duration-200">
                      {template.name}
                    </span>
                  </div>
                </td>
                <td className="py-4 px-6">
                  <Badge
                    variant="outline"
                    className={`${getCategoryColor(
                      template.category
                    )} border-0 font-medium`}
                  >
                    {template.category}
                  </Badge>
                </td>
                <td className="py-4 px-6">
                  <Badge
                    variant="outline"
                    className={`${getStatusColor(
                      template.status
                    )} border font-medium`}
                  >
                    {template.status}
                  </Badge>
                </td>
                <td className="py-4 px-6">
                  <span className="text-gray-600 font-medium">
                    {template.language}
                  </span>
                </td>
                <td className="py-4 px-6">
                  <span className="text-gray-500 text-sm">
                    {template.lastUpdated}
                  </span>
                </td>
                <td className="py-4 px-6">
                  <div className="flex items-center justify-end space-x-1 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-8 w-8 p-0 hover:bg-gray-100 hover:scale-110 transition-all duration-200"
                      title="Copy template"
                    >
                      <Copy className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-8 w-8 p-0 hover:bg-gray-100 hover:scale-110 transition-all duration-200"
                      title="View template"
                    >
                      <Eye className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-8 w-8 p-0 hover:bg-gray-100 hover:scale-110 transition-all duration-200"
                      title="More options"
                    >
                      <MoreHorizontal className="w-4 h-4" />
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* Empty state */}
        {templates.length === 0 && (
          <div className="text-center py-12">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Copy className="w-8 h-8 text-gray-400" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              No templates found
            </h3>
            <p className="text-gray-500">
              Create your first template to get started.
            </p>
          </div>
        )}
      </div>
    </Card>
  );
};

export default TemplateTable;
