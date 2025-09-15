
import React from 'react';
import { Phone, ExternalLink, Copy, Image, Play } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

const TemplateMessageRenderer = ({ message, template }) => {
  
  if (!template || !template.components) {
    return (
      <div className="whitespace-pre-line break-words">{message.text}</div>
    );
  }

  const renderComponent = (component) => {
    switch (component.type) {
      case 'HEADER':
        if (component.format === 'IMAGE' && component.image_url) {
          return (
            <div className="mb-2">
              <div className="relative rounded-lg overflow-hidden bg-gray-100">
                <img
                  src={component.image_url}
                  alt="Template Header"
                  className="w-full max-h-32 object-cover"
                  onError={(e) => {
                    e.target.style.display = 'none';
                    e.target.nextSibling.style.display = 'flex';
                  }}
                />
                <div className="hidden w-full h-32 bg-gray-100 items-center justify-center">
                  <Image className="h-6 w-6 text-gray-400" />
                </div>
              </div>
            </div>
          );
        } else if (component.format === 'VIDEO' && component.video_url) {
          return (
            <div className="mb-2">
              <div className="relative rounded-lg overflow-hidden bg-gray-100">
                <video
                  src={component.video_url}
                  className="w-full max-h-32 object-cover"
                  controls
                />
              </div>
            </div>
          );
        } else if (component.format === 'DOCUMENT' && component.document_url) {
          return (
            <div className="mb-2">
              <div className="w-full h-20 bg-gray-100 rounded-lg flex items-center justify-center">
                <div className="text-center">
                  <div className="text-xl mb-1">📄</div>
                  <span className="text-xs text-gray-600">Document</span>
                </div>
              </div>
            </div>
          );
        } else if (component.text) {
          return (
            <div className="mb-2">
              <div className="p-2 bg-blue-50 border border-blue-200 rounded-lg">
                <div className="font-semibold text-blue-800 text-sm">
                  {component.text}
                </div>
              </div>
            </div>
          );
        }
        return null;

      case 'BODY':
        return (
          <div className="mb-2">
            <div className="text-gray-900 whitespace-pre-wrap leading-relaxed text-sm">
              {component.text}
            </div>
          </div>
        );

      case 'FOOTER':
        return (
          <div className="mb-2">
            <div className="p-2 bg-gray-50 rounded-md border-t border-gray-200">
              <p className="text-xs text-gray-600 text-center">
                {component.text}
              </p>
            </div>
          </div>
        );

      case 'BUTTONS':
        if (component.buttons && component.buttons.length > 0) {
          const urlButtons = component.buttons.filter(
            (btn) => btn.type === 'URL'
          );
          const phoneButtons = component.buttons.filter(
            (btn) => btn.type === 'PHONE_NUMBER'
          );
          const quickReplyButtons = component.buttons.filter(
            (btn) => btn.type === 'QUICK_REPLY'
          );
          const otpButtons = component.buttons.filter(
            (btn) => btn.type === 'otp'
          );

          return (
            <div className="space-y-2 mt-2">
              {/* Call and URL buttons */}
              {(phoneButtons.length > 0 || urlButtons.length > 0) && (
                <div className="space-y-1">
                  {phoneButtons.map((button, index) => (
                    <Button
                      key={index}
                      variant="outline"
                      className="w-full justify-center gap-2 text-xs h-8 bg-green-50 border-green-200 text-green-700"
                      onClick={() =>
                        window.open(`tel:${button.phone_number}`, '_self')
                      }
                    >
                      <Phone className="h-3 w-3" />
                      {button.text}
                    </Button>
                  ))}
                  {urlButtons.map((button, index) => (
                    <Button
                      key={index}
                      variant="outline"
                      className="w-full justify-center gap-2 text-xs h-8 bg-blue-50 border-blue-200 text-blue-700"
                      onClick={() => window.open(button.url, '_blank')}
                    >
                      <ExternalLink className="h-3 w-3" />
                      {button.text}
                    </Button>
                  ))}
                </div>
              )}

              {/* OTP buttons */}
              {otpButtons.length > 0 && (
                <div className="space-y-1">
                  {otpButtons.map((button, index) => (
                    <Button
                      key={index}
                      variant="outline"
                      className="w-full justify-center gap-2 text-xs h-8 bg-orange-50 border-orange-200 text-orange-700"
                      onClick={() => {
                        // Handle OTP button click
                        navigator.clipboard?.writeText(button.otp);
                      }}
                    >
                      <Copy className="h-3 w-3" />
                      {button.text}
                    </Button>
                  ))}
                </div>
              )}

              {/* Quick Reply buttons */}
              {quickReplyButtons.length > 0 && (
                <div className="space-y-2">
                  <div className="text-xs text-gray-500 font-medium">
                    Quick Replies:
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {quickReplyButtons.map((button, index) => (
                      <Badge
                        key={index}
                        variant="secondary"
                        className="px-2 py-1 text-xs cursor-pointer hover:bg-gray-200"
                        onClick={() => {
                          // Handle quick reply - you can add logic to send this as a response
                          console.log('Quick reply clicked:', button.text);
                        }}
                      >
                        {button.text}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
            </div>
          );
        }
        return null;

      default:
        return null;
    }
  };

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-3 max-w-sm">
      <div className="space-y-1">
        {template.components
          .sort((a, b) => {
            const order = { HEADER: 1, BODY: 2, FOOTER: 3, BUTTONS: 4 };
            return (order[a.type] || 5) - (order[b.type] || 5);
          })
          .map((component, index) => (
            <div key={component.id || index}>{renderComponent(component)}</div>
          ))}
      </div>
    </div>
  );
};


const formattedMessages = conversationMessages.map((msg) => {
  let messageText = msg.text;

  return {
    id: msg.id.toString(),
    text: messageText,
    sender: msg.type === 'sent' ? 'user' : 'contact',
    timestamp: new Date(msg.created_at).toLocaleString('en-GB', {
      day: '2-digit',
      month: '2-digit',
      year: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    }),
    status: msg.status,
    messageType: msg.method,
    isMedia: msg.is_media === '1',
    caption: msg.caption,
    media_url: msg.media_url,
    media_type: msg.media_type,
    filename: msg.filename,
    isTemplate: !!(msg.template_id || msg.method === 'template'),
    template_id: msg.template_id, // Add template ID
    template_data: msg.template_data, // Add template data if available from backend
    buttons: undefined,
  };
});



const renderMessageContent = (message) => {
  if (message.isTemplate && message.template_data) {
    return (
      <TemplateMessageRenderer
        message={message}
        template={message.template_data}
      />
    );
  }

  if (message.isMedia) {
   
    return (
      <div>
        {message.media_url && (
          <div className="mb-2">
            {message.media_type === 'image' && (
              <img
                src={message.media_url}
                alt="Media"
                className="max-w-xs rounded-lg"
              />
            )}
            {message.media_type === 'video' && (
              <video
                src={message.media_url}
                controls
                className="max-w-xs rounded-lg"
              />
            )}
            {message.media_type === 'document' && (
              <div className="p-3 bg-gray-100 rounded-lg">
                <div className="flex items-center gap-2">
                  <div className="text-2xl">📄</div>
                  <div>
                    <div className="font-medium">{message.filename}</div>
                    <div className="text-sm text-gray-500">Document</div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
        {message.caption && (
          <div className="text-sm text-gray-700">{message.caption}</div>
        )}
      </div>
    );
  }


  return <div className="whitespace-pre-line break-words">{message.text}</div>;
};

export default TemplateMessageRenderer;
