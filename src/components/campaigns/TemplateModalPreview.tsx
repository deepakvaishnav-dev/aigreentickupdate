import React, { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { 
  MessageSquare, 
  Image, 
  Video, 
  FileText, 
  Phone, 
  ExternalLink,
  Copy,
  Clock,
  Shield,
  ChevronLeft,
  ChevronRight,
  MoreHorizontal
} from 'lucide-react';

interface TemplateModalPreviewProps {
  template: {
    name: string;
    category: string;
    language: string;
    status?: string;
    components: any[];
  };
  className?: string;
}

const TemplateModalPreview: React.FC<TemplateModalPreviewProps> = ({
  template,
  className = '',
}) => {
  const [currentCarouselIndex, setCurrentCarouselIndex] = useState(0);

  const getStatusColor = (status: string) => {
    switch (status?.toUpperCase()) {
      case 'APPROVED':
        return 'bg-green-50 text-green-700 border-green-200';
      case 'PENDING':
        return 'bg-yellow-50 text-yellow-700 border-yellow-200';
      case 'REJECTED':
        return 'bg-red-50 text-red-700 border-red-200';
      default:
        return 'bg-gray-50 text-gray-700 border-gray-200';
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category?.toUpperCase()) {
      case 'MARKETING':
        return 'bg-blue-50 text-blue-700 border-blue-200';
      case 'UTILITY':
        return 'bg-purple-50 text-purple-700 border-purple-200';
      case 'AUTHENTICATION':
        return 'bg-indigo-50 text-indigo-700 border-indigo-200';
      default:
        return 'bg-gray-50 text-gray-700 border-gray-200';
    }
  };

  const renderFormattedText = (text: string) => {
    if (!text) return '';
    
    let formattedText = text
      .replace(/\*([^*]+)\*/g, '<strong>$1</strong>')
      .replace(/_([^_]+)_/g, '<em>$1</em>')
      .replace(/~([^~]+)~/g, '<del>$1</del>')
      .replace(/```([^`]+)```/g, '<code class="bg-gray-100 px-1 py-0.5 rounded text-sm font-mono">$1</code>')
      .replace(/\{\{(\d+)\}\}/g, '<span class="bg-blue-100 text-blue-800 px-2 py-1 rounded text-xs font-semibold">{{$1}}</span>');

    return formattedText;
  };

  const renderButton = (button: any, index: number) => {
    const buttonClasses = "flex items-center justify-center space-x-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors";
    
    if (button.type === 'QUICK_REPLY') {
      return (
        <Button key={index} variant="outline" className={`${buttonClasses} border-blue-200 text-blue-700 hover:bg-blue-50`}>
          <MessageSquare className="w-4 h-4" />
          <span>{button.text}</span>
        </Button>
      );
    }
    
    if (button.type === 'PHONE_NUMBER') {
      return (
        <Button key={index} variant="outline" className={`${buttonClasses} border-green-200 text-green-700 hover:bg-green-50`}>
          <Phone className="w-4 h-4" />
          <span>{button.text}</span>
        </Button>
      );
    }
    
    if (button.type === 'URL') {
      return (
        <Button key={index} variant="outline" className={`${buttonClasses} border-purple-200 text-purple-700 hover:bg-purple-50`}>
          <ExternalLink className="w-4 h-4" />
          <span>{button.text}</span>
        </Button>
      );
    }

    if (button.type === 'otp' && button.otp_type === 'copy_code') {
      return (
        <Button key={index} variant="outline" className={`${buttonClasses} border-indigo-200 text-indigo-700 hover:bg-indigo-50`}>
          <Copy className="w-4 h-4" />
          <span>{button.text}</span>
        </Button>
      );
    }

    return null;
  };

  const renderCarouselCard = (card: any, cardIndex: number) => {
    return (
      <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
        {/* Card Header */}
        {card.components?.map((component: any, compIndex: number) => {
          if (component.type === 'HEADER') {
            return (
              <div key={compIndex} className="relative">
                {component.previewUrl && (
                  <div className="aspect-video bg-gray-100">
                    {component.format === 'IMAGE' && (
                      <img
                        src={component.previewUrl}
                        alt={`Card ${cardIndex + 1}`}
                        className="w-full h-full object-cover"
                      />
                    )}
                    {component.format === 'VIDEO' && (
                      <video
                        src={component.previewUrl}
                        className="w-full h-full object-cover"
                        controls
                        muted
                      />
                    )}
                  </div>
                )}
                {!component.previewUrl && (
                  <div className="aspect-video bg-gray-100 flex items-center justify-center">
                    {component.format === 'IMAGE' && <Image className="w-8 h-8 text-gray-400" />}
                    {component.format === 'VIDEO' && <Video className="w-8 h-8 text-gray-400" />}
                  </div>
                )}
              </div>
            );
          }
          return null;
        })}

        {/* Card Content */}
        <div className="p-4">
          {card.components?.map((component: any, compIndex: number) => {
            if (component.type === 'BODY') {
              return (
                <div key={compIndex} className="mb-4">
                  <div 
                    className="text-gray-900 leading-relaxed"
                    dangerouslySetInnerHTML={{ __html: renderFormattedText(component.text) }}
                  />
                </div>
              );
            }
            return null;
          })}

          {/* Card Buttons */}
          {card.components?.map((component: any, compIndex: number) => {
            if (component.type === 'BUTTONS' && component.buttons?.length > 0) {
              return (
                <div key={compIndex} className="space-y-2">
                  {component.buttons.map((button: any, btnIndex: number) => 
                    renderButton(button, btnIndex)
                  )}
                </div>
              );
            }
            return null;
          })}
        </div>
      </div>
    );
  };

  const renderCarousel = (carouselComponent: any) => {
    const cards = carouselComponent.cards || [];
    if (cards.length === 0) return null;

    return (
      <div className="space-y-4">
        {/* Carousel Controls */}
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">
              Carousel
            </Badge>
            <span className="text-sm text-gray-600">
              {currentCarouselIndex + 1} of {cards.length}
            </span>
          </div>
          
          <div className="flex items-center space-x-1">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCurrentCarouselIndex(Math.max(0, currentCarouselIndex - 1))}
              disabled={currentCarouselIndex === 0}
              className="h-8 w-8 p-0"
            >
              <ChevronLeft className="w-4 h-4" />
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCurrentCarouselIndex(Math.min(cards.length - 1, currentCarouselIndex + 1))}
              disabled={currentCarouselIndex === cards.length - 1}
              className="h-8 w-8 p-0"
            >
              <ChevronRight className="w-4 h-4" />
            </Button>
          </div>
        </div>

        {/* Current Card */}
        <div className="max-w-sm">
          {renderCarouselCard(cards[currentCarouselIndex], currentCarouselIndex)}
        </div>

        {/* Carousel Indicators */}
        {cards.length > 1 && (
          <div className="flex justify-center space-x-2">
            {cards.map((_: any, index: number) => (
              <button
                key={index}
                onClick={() => setCurrentCarouselIndex(index)}
                className={`w-2 h-2 rounded-full transition-colors ${
                  index === currentCarouselIndex 
                    ? 'bg-blue-500' 
                    : 'bg-gray-300 hover:bg-gray-400'
                }`}
              />
            ))}
          </div>
        )}
      </div>
    );
  };

  const renderStandardComponent = (component: any, index: number) => {
    switch (component.type) {
      case 'HEADER':
        return (
          <div key={index} className="mb-4">
            {component.format === 'TEXT' ? (
              <div className="text-lg font-semibold text-gray-900 mb-2">
                <div dangerouslySetInnerHTML={{ __html: renderFormattedText(component.text) }} />
              </div>
            ) : (
              <div className="space-y-2">
                <div className="flex items-center space-x-2">
                  {component.format === 'IMAGE' && <Image className="w-5 h-5 text-gray-600" />}
                  {component.format === 'VIDEO' && <Video className="w-5 h-5 text-gray-600" />}
                  {component.format === 'DOCUMENT' && <FileText className="w-5 h-5 text-gray-600" />}
                  <span className="text-sm text-gray-600 font-medium">
                    {component.format} Header
                  </span>
                </div>
                {component.previewUrl && (
                  <div className="rounded-lg overflow-hidden border border-gray-200 max-w-sm">
                    {component.format === 'IMAGE' && (
                      <img
                        src={component.previewUrl}
                        alt="Header"
                        className="w-full h-auto max-h-48 object-cover"
                      />
                    )}
                    {component.format === 'VIDEO' && (
                      <video
                        src={component.previewUrl}
                        className="w-full h-auto max-h-48 object-cover"
                        controls
                      />
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        );

      case 'BODY':
        return (
          <div key={index} className="mb-4">
            <div 
              className="text-gray-900 leading-relaxed"
              dangerouslySetInnerHTML={{ __html: renderFormattedText(component.text) }}
            />
          </div>
        );

      case 'FOOTER':
        return (
          <div key={index} className="mb-4">
            <div className="text-sm text-gray-600 italic">
              <div dangerouslySetInnerHTML={{ __html: renderFormattedText(component.text) }} />
            </div>
          </div>
        );

      case 'BUTTONS':
        if (!component.buttons || component.buttons.length === 0) return null;
        return (
          <div key={index} className="space-y-2">
            {component.buttons.map((button: any, btnIndex: number) => 
              renderButton(button, btnIndex)
            )}
          </div>
        );

      default:
        return null;
    }
  };

  const isCarouselTemplate = template.components?.some(comp => comp.type === 'CAROUSEL');
  const carouselComponent = template.components?.find(comp => comp.type === 'CAROUSEL');

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Template Info Header */}
      <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
        <div className="flex items-start justify-between mb-3">
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-1">
              {template.name}
            </h3>
            <div className="flex items-center space-x-3">
              <Badge variant="outline" className={getCategoryColor(template.category)}>
                {template.category}
              </Badge>
              {template.status && (
                <Badge variant="outline" className={getStatusColor(template.status)}>
                  {template.status}
                </Badge>
              )}
              <span className="text-sm text-gray-600">
                Language: {template.language.toUpperCase()}
              </span>
            </div>
          </div>
        </div>
        
        <div className="flex items-center space-x-4 text-sm text-gray-600">
          <div className="flex items-center space-x-1">
            <MessageSquare className="w-4 h-4" />
            <span>{template.components?.length || 0} components</span>
          </div>
          {isCarouselTemplate && (
            <div className="flex items-center space-x-1">
              <div className="w-4 h-4 grid grid-cols-2 gap-0.5">
                <div className="w-1.5 h-1.5 bg-current rounded-sm"></div>
                <div className="w-1.5 h-1.5 bg-current rounded-sm"></div>
                <div className="w-1.5 h-1.5 bg-current rounded-sm"></div>
                <div className="w-1.5 h-1.5 bg-current rounded-sm"></div>
              </div>
              <span>Carousel Template</span>
            </div>
          )}
        </div>
      </div>

      {/* WhatsApp Preview Container */}
      <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-lg p-6 border border-green-200">
        <div className="flex items-center space-x-2 mb-4">
          <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center">
            <MessageSquare className="w-4 h-4 text-white" />
          </div>
          <div>
            <div className="font-medium text-gray-900">WhatsApp Preview</div>
            <div className="text-sm text-gray-600">How your message will appear</div>
          </div>
        </div>

        {/* Phone Mockup */}
        <div className="max-w-sm mx-auto">
          <div className="bg-white rounded-2xl shadow-lg overflow-hidden border border-gray-300">
            {/* Phone Header */}
            <div className="bg-green-600 px-4 py-3 flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center">
                  <span className="text-white text-sm font-semibold">B</span>
                </div>
                <div>
                  <div className="text-white font-medium text-sm">Business Account</div>
                  <div className="text-green-200 text-xs">Template Message</div>
                </div>
              </div>
              <MoreHorizontal className="w-5 h-5 text-white" />
            </div>

            {/* Message Content */}
            <div className="p-4 bg-gray-50 min-h-[200px]">
              <div className="bg-white rounded-lg p-3 shadow-sm border border-gray-100">
                {isCarouselTemplate && carouselComponent ? (
                  renderCarousel(carouselComponent)
                ) : (
                  <div className="space-y-3">
                    {template.components?.map((component, index) => 
                      renderStandardComponent(component, index)
                    )}
                  </div>
                )}
                
                {/* Message Footer */}
                <div className="flex items-center justify-end mt-3 pt-2 border-t border-gray-100">
                  <div className="text-xs text-gray-500">
                    WhatsApp Template
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Template Structure */}
      <div className="bg-white rounded-lg border border-gray-200 p-4">
        <h4 className="font-medium text-gray-900 mb-3 flex items-center space-x-2">
          <FileText className="w-4 h-4" />
          <span>Template Structure</span>
        </h4>
        
        <div className="space-y-2">
          {template.components?.map((component, index) => (
            <div key={index} className="flex items-center space-x-3 py-2 px-3 bg-gray-50 rounded-md">
              <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
              <span className="text-sm font-medium text-gray-700">
                {component.type}
                {component.type === 'CAROUSEL' && ` (${component.cards?.length || 0} cards)`}
                {component.type === 'BUTTONS' && ` (${component.buttons?.length || 0} buttons)`}
              </span>
              {component.format && (
                <Badge variant="outline" className="text-xs">
                  {component.format}
                </Badge>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default TemplateModalPreview;