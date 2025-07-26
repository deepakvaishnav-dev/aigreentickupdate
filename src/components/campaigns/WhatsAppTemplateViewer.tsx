import React from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  Phone,
  ExternalLink,
  MapPin,
  MessageSquare,
  User,
  Clock,
  CheckCircle2,
} from 'lucide-react';
import { Template } from '@/redux/templateSlice';

interface WhatsAppTemplateViewerProps {
  template: Template;
  showStats?: boolean;
  showExpandedView?: boolean;
  className?: string;
  reportData?: {
    total?: number;
    sent_count?: number;
    dlvd_count?: number;
    read_count?: number;
    failed_count?: number;
    other_count?: number;
    created_at?: string;
    updated_at?: string;
    status?: string;
    user?: { name?: string };
    country?: { name?: string };
  };
}

const WhatsAppTemplateViewer: React.FC<WhatsAppTemplateViewerProps> = ({
  template,
  showStats = false,
  showExpandedView = false,
  className = '',
  reportData,
}) => {
  // Helper functions extracted from CampaignHistory
  const getMessagePreview = (template: Template) => {
    const body = template.components?.find((c) => c.type === 'BODY');
    return body?.text
      ? body.text.length > 80
        ? body.text.slice(0, 80) + '...'
        : body.text
      : 'No message content';
  };

  const getFullMessage = (template: Template) =>
    template.components?.find((c) => c.type === 'BODY')?.text ||
    'No message content';

  const getHeaderContent = (template: Template) => {
    const headerComponent = template.components?.find(
      (c) => c.type === 'HEADER'
    );
    if (!headerComponent) return null;

    if (headerComponent.format === 'TEXT') {
      return {
        type: 'text',
        content: headerComponent.text || 'Header Text',
      };
    }

    if (['IMAGE', 'VIDEO', 'DOCUMENT'].includes(headerComponent.format || '')) {
      return {
        type: headerComponent.format?.toLowerCase(),
        content: headerComponent.image_url || null,
      };
    }

    return null;
  };

  const getFooterContent = (template: Template) => {
    const footerComponent = template.components?.find(
      (c) => c.type === 'FOOTER'
    );
    return footerComponent?.text || null;
  };

  const getTemplateButtons = (template: Template) => {
    const buttonComponent = template.components?.find(
      (c) => c.type === 'BUTTONS'
    );
    return buttonComponent?.buttons || [];
  };

  const renderButton = (button: any) => {
    switch (button.type) {
      case 'PHONE_NUMBER':
        return (
          <Button
            key={button.id}
            variant="outline"
            size="sm"
            className="flex items-center gap-2 border-green-200 text-green-700 hover:bg-green-50"
            onClick={() =>
              window.open(
                `tel:${button.number || button.phone_number}`,
                '_self'
              )
            }
          >
            <Phone className="h-4 w-4" />
            {button.text}
          </Button>
        );
      case 'URL':
        return (
          <Button
            key={button.id}
            variant="outline"
            size="sm"
            className="flex items-center gap-2 border-blue-200 text-blue-700 hover:bg-blue-50"
            onClick={() => window.open(button.url, '_blank')}
          >
            <ExternalLink className="h-4 w-4" />
            {button.text}
          </Button>
        );
      case 'QUICK_REPLY':
        return (
          <Button
            key={button.id}
            variant="outline"
            size="sm"
            className="flex items-center gap-2 border-gray-200 text-gray-700 hover:bg-gray-50"
          >
            {button.text}
          </Button>
        );
      default:
        return (
          <Button
            key={button.id}
            variant="outline"
            size="sm"
            className="flex items-center gap-2"
          >
            {button.text}
          </Button>
        );
    }
  };

  const formatDate = (dateString: string) =>
    new Date(dateString).toLocaleDateString('en-GB');

  const formatTime = (dateString: string) =>
    new Date(dateString).toLocaleTimeString('en-GB', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    });

  const getDeliveryRate = (data: any) => {
    const total = data?.total || 0;
    const delivered = data?.dlvd_count || 0;
    return total > 0 ? ((delivered / total) * 100).toFixed(1) : '0';
  };

  const getReadRate = (data: any) => {
    const delivered = data?.dlvd_count || 0;
    const read = data?.read_count || 0;
    return delivered > 0 ? ((read / delivered) * 100).toFixed(1) : '0';
  };

  const headerContent = getHeaderContent(template);
  const footerContent = getFooterContent(template);
  const buttons = getTemplateButtons(template);

  return (
    <div className={`space-y-4 ${className}`}>
      {/* WhatsApp Message Preview */}
      <Card className="max-w-md mx-auto bg-white border border-gray-200 shadow-sm">
        <CardContent className="p-0">
          {/* WhatsApp Header */}
          <div className="bg-green-600 text-white p-3 rounded-t-lg">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-white/20 rounded-full flex items-center justify-center">
                <User className="w-4 h-4" />
              </div>
              <div>
                <div className="font-medium text-sm">{template.name}</div>
                <div className="text-xs opacity-90">WhatsApp Business</div>
              </div>
            </div>
          </div>

          {/* Message Content */}
          <div className="p-4 space-y-3">
            {/* Header Content */}
            {headerContent && (
              <div className="space-y-2">
                {headerContent.type === 'text' && (
                  <div className="font-medium text-gray-800 text-sm">
                    {headerContent.content}
                  </div>
                )}

                {headerContent.type === 'image' && headerContent.content && (
                  <div className="rounded-lg overflow-hidden border border-gray-200">
                    <img
                      src={headerContent.content}
                      alt="Template Header"
                      className="w-full h-32 object-cover"
                    />
                  </div>
                )}

                {headerContent.type === 'video' && headerContent.content && (
                  <div className="rounded-lg overflow-hidden border border-gray-200 bg-gray-100 h-32 flex items-center justify-center">
                    <div className="text-center text-gray-600">
                      <ExternalLink className="w-6 h-6 mx-auto mb-1" />
                      <div className="text-xs">Video Content</div>
                    </div>
                  </div>
                )}

                {headerContent.type === 'document' && (
                  <div className="rounded-lg border border-gray-200 bg-gray-50 p-3 flex items-center space-x-2">
                    <ExternalLink className="w-4 h-4 text-gray-600" />
                    <div className="text-sm text-gray-700">Document</div>
                  </div>
                )}
              </div>
            )}

            {/* Body Text */}
            <div className="text-gray-800 text-sm leading-relaxed whitespace-pre-wrap">
              {showExpandedView
                ? getFullMessage(template)
                : getMessagePreview(template)}
            </div>

            {/* Footer */}
            {footerContent && (
              <div className="text-xs text-gray-500 border-t border-gray-100 pt-2">
                {footerContent}
              </div>
            )}

            {/* Buttons */}
            {buttons.length > 0 && (
              <div className="space-y-2 border-t border-gray-100 pt-3">
                <div className="text-xs text-gray-500 mb-2">Quick Actions:</div>
                <div className="flex flex-col space-y-1">
                  {buttons.map((button, index) => (
                    <div key={button.id || index} className="w-full">
                      {renderButton(button)}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Template Info Footer */}
          <div className="bg-gray-50 px-4 py-2 rounded-b-lg border-t border-gray-100">
            <div className="flex items-center justify-between text-xs text-gray-500">
              <div className="flex items-center space-x-2">
                <Badge
                  variant="outline"
                  className={`text-xs ${
                    template.category === 'MARKETING'
                      ? 'bg-blue-50 text-blue-700 border-blue-200'
                      : template.category === 'UTILITY'
                      ? 'bg-purple-50 text-purple-700 border-purple-200'
                      : 'bg-orange-50 text-orange-700 border-orange-200'
                  }`}
                >
                  {template.category}
                </Badge>
                <Badge
                  variant="outline"
                  className={`text-xs ${
                    template.status === 'APPROVED'
                      ? 'bg-green-50 text-green-700 border-green-200'
                      : template.status === 'PENDING'
                      ? 'bg-yellow-50 text-yellow-700 border-yellow-200'
                      : 'bg-red-50 text-red-700 border-red-200'
                  }`}
                >
                  {template.status}
                </Badge>
              </div>
              <div className="text-right">
                <div>ID: {template.wa_id}</div>
                <div>{template.language.toUpperCase()}</div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Campaign Stats (if reportData is provided) */}
      {showStats && reportData && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Performance Metrics */}
          <Card className="bg-white border-gray-200">
            <CardContent className="p-4">
              <h4 className="text-sm font-semibold text-gray-900 mb-3 flex items-center">
                <CheckCircle2 className="h-4 w-4 mr-2 text-green-500" />
                Performance Metrics
              </h4>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">Delivery Rate:</span>
                  <span className="font-medium text-green-600">
                    {getDeliveryRate(reportData)}%
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Read Rate:</span>
                  <span className="font-medium text-blue-600">
                    {getReadRate(reportData)}%
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Total Recipients:</span>
                  <span className="font-medium">{reportData.total}</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Campaign Info */}
          <Card className="bg-white border-gray-200">
            <CardContent className="p-4">
              <h4 className="text-sm font-semibold text-gray-900 mb-3 flex items-center">
                <User className="h-4 w-4 mr-2 text-blue-500" />
                Campaign Info
              </h4>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">Template:</span>
                  <span className="font-medium">{template.name}</span>
                </div>
                {reportData.user?.name && (
                  <div className="flex justify-between">
                    <span className="text-gray-600">User:</span>
                    <span className="font-medium">{reportData.user.name}</span>
                  </div>
                )}
                {reportData.country?.name && (
                  <div className="flex justify-between">
                    <span className="text-gray-600">Country:</span>
                    <span className="font-medium flex items-center">
                      <MapPin className="h-3 w-3 mr-1" />
                      {reportData.country.name}
                    </span>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Status & Timing */}
          <Card className="bg-white border-gray-200">
            <CardContent className="p-4">
              <h4 className="text-sm font-semibold text-gray-900 mb-3 flex items-center">
                <Clock className="h-4 w-4 mr-2 text-orange-500" />
                Status & Timing
              </h4>
              <div className="space-y-2 text-sm">
                {reportData.status && (
                  <div className="flex justify-between">
                    <span className="text-gray-600">Status:</span>
                    <span
                      className={`font-medium px-2 py-1 rounded-full text-xs ${
                        reportData.status === '1'
                          ? 'bg-green-100 text-green-700'
                          : 'bg-yellow-100 text-yellow-700'
                      }`}
                    >
                      {reportData.status === '1' ? 'Completed' : 'Pending'}
                    </span>
                  </div>
                )}
                {reportData.created_at && (
                  <div className="flex justify-between">
                    <span className="text-gray-600">Created:</span>
                    <span className="font-medium">
                      {formatDate(reportData.created_at)}
                    </span>
                  </div>
                )}
                {reportData.updated_at && (
                  <div className="flex justify-between">
                    <span className="text-gray-600">Updated:</span>
                    <span className="font-medium">
                      {formatDate(reportData.updated_at)}
                    </span>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Detailed Analytics (if showExpandedView and reportData) */}
      {showExpandedView && reportData && (
        <div className="space-y-6">
          {/* Message Content Card */}
          <div>
            <h4 className="text-lg font-semibold text-gray-900 mb-3 flex items-center">
              <MessageSquare className="h-5 w-5 mr-2 text-purple-500" />
              Full Message Content
            </h4>
            <Card className="bg-white border-gray-200">
              <CardContent className="p-4">
                <div className="text-gray-700 leading-relaxed whitespace-pre-wrap">
                  {getFullMessage(template)}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Detailed Analytics */}
          <div>
            <h4 className="text-lg font-semibold text-gray-900 mb-3">
              Detailed Analytics
            </h4>
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
              <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                <div className="text-2xl font-bold text-blue-600">
                  {reportData.sent_count || 0}
                </div>
                <div className="text-sm text-blue-700">Messages Sent</div>
              </div>
              <div className="bg-green-50 p-4 rounded-lg border border-green-200">
                <div className="text-2xl font-bold text-green-600">
                  {reportData.dlvd_count || 0}
                </div>
                <div className="text-sm text-green-700">Delivered</div>
              </div>
              <div className="bg-purple-50 p-4 rounded-lg border border-purple-200">
                <div className="text-2xl font-bold text-purple-600">
                  {reportData.read_count || 0}
                </div>
                <div className="text-sm text-purple-700">Read</div>
              </div>
              <div className="bg-red-50 p-4 rounded-lg border border-red-200">
                <div className="text-2xl font-bold text-red-600">
                  {reportData.failed_count || 0}
                </div>
                <div className="text-sm text-red-700">Failed</div>
              </div>
              <div className="bg-yellow-50 p-4 rounded-lg border border-yellow-200">
                <div className="text-2xl font-bold text-yellow-600">
                  {reportData.other_count || 0}
                </div>
                <div className="text-sm text-yellow-700">Pending</div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default WhatsAppTemplateViewer;
