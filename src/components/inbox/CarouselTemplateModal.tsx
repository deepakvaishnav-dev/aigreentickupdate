import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  X,
  ArrowLeft,
  Upload,
  Image,
  Send,
  Loader2,
  Plus,
  Trash2,
  Eye,
} from 'lucide-react';

// Enhanced carousel template detection and UI
const CarouselTemplateModal = ({
  showTemplateModal,
  selectedTemplate,
  setShowTemplateModal,
  setSelectedTemplate,
  setTemplateVariables,
  templateVariables,
  sendingMessage,
  onSendTemplate,
}) => {
  const [showCarouselEditor, setShowCarouselEditor] = useState(false);
  const [carouselCards, setCarouselCards] = useState([]);
  const [templateBodyVariables, setTemplateBodyVariables] = useState([]);

  // Check if template is carousel type
  const isCarouselTemplate = selectedTemplate?.components?.some(
    (c) => c.type === 'CAROUSEL'
  );

  useEffect(() => {
    if (selectedTemplate && isCarouselTemplate) {
      initializeCarouselData();
    }
  }, [selectedTemplate]);

  const initializeCarouselData = () => {
    const carouselComponent = selectedTemplate.components.find(
      (c) => c.type === 'CAROUSEL'
    );
    const bodyComponent = selectedTemplate.components.find(
      (c) => c.type === 'BODY'
    );

    // Initialize template body variables
    const bodyVars = [];
    if (bodyComponent?.text) {
      const matches = bodyComponent.text.match(/\{\{(\d+)\}\}/g);
      if (matches) {
        matches.forEach((match) => {
          const index = parseInt(match.replace(/[{}]/g, ''));
          bodyVars.push({
            index,
            placeholder: `Template Variable ${index}`,
            value: '',
          });
        });
      }
    }
    setTemplateBodyVariables(bodyVars);

    // Initialize carousel cards
    if (carouselComponent?.cards) {
      const initializedCards = carouselComponent.cards.map(
        (card, cardIndex) => {
          const cardData = {
            cardIndex,
            header: {
              type: 'IMAGE',
              mediaUrl: '',
              assetId: '',
            },
            body: {
              text: '',
              variables: [],
            },
            buttons: [],
          };

          // Process card components
          card.components?.forEach((component) => {
            switch (component.type) {
              case 'HEADER':
                cardData.header = {
                  type: component.format || 'IMAGE',
                  mediaUrl: component.example?.header_handle?.[0] || '',
                  assetId: component.example?.header_handle?.[0] || '',
                };
                break;

              case 'BODY':
                const bodyText = component.text || '';
                const variables = [];
                const matches = bodyText.match(/\{\{(\d+)\}\}/g);

                if (matches) {
                  matches.forEach((match) => {
                    const index = parseInt(match.replace(/[{}]/g, ''));
                    variables.push({
                      index,
                      placeholder: `Card ${cardIndex + 1} Variable ${index}`,
                      value: '',
                    });
                  });
                }

                cardData.body = {
                  text: bodyText,
                  variables,
                };
                break;

              case 'BUTTONS':
                cardData.buttons =
                  component.buttons?.map((button, btnIndex) => ({
                    type: button.type,
                    text: button.text,
                    url: button.url || '',
                    phoneNumber: button.phone_number || '',
                    payload:
                      button.payload || `CARD_${cardIndex}_BTN_${btnIndex}`,
                    index: btnIndex,
                  })) || [];
                break;
            }
          });

          return cardData;
        }
      );

      setCarouselCards(initializedCards);
    }
  };

  const handleCardImageChange = (cardIndex, file) => {
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        setCarouselCards((prev) =>
          prev.map((card, index) =>
            index === cardIndex
              ? {
                  ...card,
                  header: { ...card.header, mediaUrl: e.target.result },
                }
              : card
          )
        );
      };
      reader.readAsDataURL(file);
    }
  };

  const handleCardImageUrlChange = (cardIndex, url) => {
    setCarouselCards((prev) =>
      prev.map((card, index) =>
        index === cardIndex
          ? { ...card, header: { ...card.header, mediaUrl: url, assetId: url } }
          : card
      )
    );
  };

  const handleCardVariableChange = (cardIndex, variableIndex, value) => {
    setCarouselCards((prev) =>
      prev.map((card, index) => {
        if (index === cardIndex) {
          const updatedVariables = card.body.variables.map((variable) =>
            variable.index === variableIndex ? { ...variable, value } : variable
          );
          return {
            ...card,
            body: { ...card.body, variables: updatedVariables },
          };
        }
        return card;
      })
    );
  };

  const handleTemplateBodyVariableChange = (variableIndex, value) => {
    setTemplateBodyVariables((prev) =>
      prev.map((variable) =>
        variable.index === variableIndex ? { ...variable, value } : variable
      )
    );
  };

  const handleButtonVariableChange = (cardIndex, buttonIndex, value) => {
    setCarouselCards((prev) =>
      prev.map((card, index) => {
        if (index === cardIndex) {
          const updatedButtons = card.buttons.map((button, btnIdx) =>
            btnIdx === buttonIndex ? { ...button, url: value } : button
          );
          return { ...card, buttons: updatedButtons };
        }
        return card;
      })
    );
  };

  const generateCarouselPreview = () => {
    let preview = selectedTemplate?.name || 'Carousel Template';

    if (templateBodyVariables.length > 0) {
      preview +=
        '\nTemplate: ' +
        templateBodyVariables
          .map((v) => v.value || `[${v.placeholder}]`)
          .join(', ');
    }

    preview += `\n\nCarousel (${carouselCards.length} cards):`;

    carouselCards.forEach((card, index) => {
      preview += `\n\nCard ${index + 1}:`;
      if (card.header.mediaUrl) {
        preview += `\n📸 Image: ${card.header.mediaUrl.substring(0, 50)}...`;
      }
      if (card.body.variables.length > 0) {
        preview += `\n📝 Content: ${card.body.variables
          .map((v) => v.value || `[${v.placeholder}]`)
          .join(', ')}`;
      }
      if (card.buttons.length > 0) {
        preview += `\n🔘 Buttons: ${card.buttons
          .map((b) => b.text)
          .join(', ')}`;
      }
    });

    return preview;
  };

  const validateCarouselData = () => {
    // Check template body variables
    const hasEmptyBodyVars = templateBodyVariables.some((v) => !v.value.trim());
    if (hasEmptyBodyVars) {
      return {
        valid: false,
        message: 'Please fill all template body variables',
      };
    }

    // Check card variables and images
    for (let i = 0; i < carouselCards.length; i++) {
      const card = carouselCards[i];

      if (!card.header.mediaUrl) {
        return { valid: false, message: `Please add image for Card ${i + 1}` };
      }

      const hasEmptyCardVars = card.body.variables.some((v) => !v.value.trim());
      if (hasEmptyCardVars) {
        return {
          valid: false,
          message: `Please fill all variables for Card ${i + 1}`,
        };
      }

      // Check button URL variables
      const urlButtons = card.buttons.filter(
        (b) => b.type === 'URL' && b.url.includes('{{')
      );
      for (let button of urlButtons) {
        if (button.url.includes('{{') && !button.url.match(/\{\{\d+\}\}/)) {
          return {
            valid: false,
            message: `Please fill URL variable for Card ${i + 1}`,
          };
        }
      }
    }

    return { valid: true };
  };

  const handleSendCarousel = () => {
    const validation = validateCarouselData();
    if (!validation.valid) {
      alert(validation.message);
      return;
    }

    // Prepare data for sending
    const allVariables = [
      ...templateBodyVariables,
      ...carouselCards.flatMap((card) => card.body.variables),
    ].sort((a, b) => a.index - b.index);

    // Update the template with new image URLs and variables
    const updatedTemplate = {
      ...selectedTemplate,
      carouselData: {
        cards: carouselCards,
        bodyVariables: templateBodyVariables,
      },
    };

    onSendTemplate(updatedTemplate, allVariables);
  };

  if (!showTemplateModal || !selectedTemplate) return null;

  if (!isCarouselTemplate || !showCarouselEditor) {
    // Regular template or carousel template initial view
    return (
      <div
        className="fixed inset-0 z-[1000] bg-black/50"
        onClick={() => setShowTemplateModal(false)}
      >
        <div
          className="absolute inset-4 md:inset-8 lg:inset-16 bg-card rounded-xl shadow-2xl border border-border flex flex-col max-w-4xl mx-auto"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="p-6 border-b border-border">
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-bold text-foreground">
                {selectedTemplate.name}
              </h3>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowTemplateModal(false)}
              >
                <X className="w-5 h-5" />
              </Button>
            </div>
            {isCarouselTemplate && (
              <div className="mt-4 p-4 bg-blue-50 rounded-lg border border-blue-200">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="font-semibold text-blue-900">
                      Carousel Template Detected
                    </h4>
                    <p className="text-sm text-blue-700 mt-1">
                      This template contains{' '}
                      {selectedTemplate.components.find(
                        (c) => c.type === 'CAROUSEL'
                      )?.cards?.length || 0}{' '}
                      cards with images and buttons
                    </p>
                  </div>
                  <Button
                    onClick={() => setShowCarouselEditor(true)}
                    className="bg-blue-600 hover:bg-blue-700"
                  >
                    <Image className="w-4 h-4 mr-2" />
                    Customize Cards
                  </Button>
                </div>
              </div>
            )}
          </div>

          <div className="flex-1 p-6">
            <div className="text-center">
              <div className="text-sm text-muted-foreground mb-4">
                Category: {selectedTemplate.category} | Status:{' '}
                {selectedTemplate.status}
              </div>
              {isCarouselTemplate ? (
                <p className="text-muted-foreground">
                  Click "Customize Cards" above to edit images and variables for
                  this carousel template.
                </p>
              ) : (
                <p className="text-muted-foreground">
                  Template preview and editing options will appear here.
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Carousel editor view
  return (
    <div
      className="fixed inset-0 z-[1000] bg-black/50"
      onClick={(e) => e.stopPropagation()}
    >
      <div
        className="absolute inset-4 bg-card rounded-xl shadow-2xl border border-border flex flex-col max-w-6xl mx-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-4 border-b border-border bg-muted/50 rounded-t-xl">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowCarouselEditor(false)}
                className="w-8 h-8 p-0"
              >
                <ArrowLeft className="w-4 h-4" />
              </Button>
              <div>
                <h3 className="text-lg font-bold text-foreground">
                  Edit Carousel Template
                </h3>
                <p className="text-sm text-muted-foreground">
                  {selectedTemplate.name}
                </p>
              </div>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowTemplateModal(false)}
            >
              <X className="w-5 h-5" />
            </Button>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {/* Template Body Variables */}
          {templateBodyVariables.length > 0 && (
            <div className="mb-6 p-4 bg-yellow-50 rounded-lg border border-yellow-200">
              <h4 className="font-semibold text-yellow-900 mb-3">
                Template Variables
              </h4>
              <div className="space-y-3">
                {templateBodyVariables.map((variable) => (
                  <div key={variable.index}>
                    <label className="block text-sm font-medium text-yellow-800 mb-1">
                      {variable.placeholder}
                    </label>
                    <Input
                      value={variable.value}
                      onChange={(e) =>
                        handleTemplateBodyVariableChange(
                          variable.index,
                          e.target.value
                        )
                      }
                      placeholder={`Enter value for {{${variable.index}}}`}
                      className="border-yellow-300 focus:border-yellow-500"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Carousel Cards */}
          <div className="space-y-6">
            <h4 className="font-semibold text-foreground">
              Carousel Cards ({carouselCards.length})
            </h4>

            {carouselCards.map((card, cardIndex) => (
              <div
                key={cardIndex}
                className="p-4 border border-border rounded-lg bg-white"
              >
                <h5 className="font-semibold text-foreground mb-4">
                  Card {cardIndex + 1}
                </h5>

                {/* Image Upload */}
                <div className="mb-4">
                  <label className="block text-sm font-medium text-foreground mb-2">
                    Card Image
                  </label>
                  <div className="flex gap-3">
                    <Input
                      type="url"
                      value={card.header.mediaUrl}
                      onChange={(e) =>
                        handleCardImageUrlChange(cardIndex, e.target.value)
                      }
                      placeholder="Enter image URL or upload file"
                      className="flex-1"
                    />
                    <label className="cursor-pointer">
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) =>
                          handleCardImageChange(cardIndex, e.target.files[0])
                        }
                      />
                      <Button
                        variant="outline"
                        size="sm"
                        className="w-10 h-10 p-0"
                      >
                        <Upload className="w-4 h-4" />
                      </Button>
                    </label>
                  </div>
                  {card.header.mediaUrl && (
                    <div className="mt-2">
                      <img
                        src={card.header.mediaUrl}
                        alt={`Card ${cardIndex + 1}`}
                        className="w-20 h-20 object-cover rounded border"
                        onError={(e) => {
                          e.target.style.display = 'none';
                        }}
                      />
                    </div>
                  )}
                </div>

                {/* Card Variables */}
                {card.body.variables.length > 0 && (
                  <div className="mb-4">
                    <label className="block text-sm font-medium text-foreground mb-2">
                      Card Variables
                    </label>
                    <div className="space-y-2">
                      {card.body.variables.map((variable) => (
                        <Input
                          key={variable.index}
                          value={variable.value}
                          onChange={(e) =>
                            handleCardVariableChange(
                              cardIndex,
                              variable.index,
                              e.target.value
                            )
                          }
                          placeholder={variable.placeholder}
                          className="w-full"
                        />
                      ))}
                    </div>
                  </div>
                )}

                {/* Button Variables */}
                {card.buttons.length > 0 && (
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-2">
                      Buttons
                    </label>
                    <div className="space-y-2">
                      {card.buttons.map((button, buttonIndex) => (
                        <div
                          key={buttonIndex}
                          className="flex items-center gap-2 p-2 bg-gray-50 rounded"
                        >
                          <span className="text-xs font-medium min-w-0 flex-shrink-0">
                            {button.type === 'URL'
                              ? '🔗'
                              : button.type === 'QUICK_REPLY'
                              ? '📱'
                              : '📞'}{' '}
                            {button.text}
                          </span>
                          {button.type === 'URL' &&
                            button.url.includes('{{') && (
                              <Input
                                size="sm"
                                value={button.url}
                                onChange={(e) =>
                                  handleButtonVariableChange(
                                    cardIndex,
                                    buttonIndex,
                                    e.target.value
                                  )
                                }
                                placeholder="Button URL"
                                className="flex-1"
                              />
                            )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Preview */}
          <div className="mt-6 p-4 bg-muted/30 rounded-lg border border-border">
            <div className="flex items-center gap-2 mb-2">
              <Eye className="w-4 h-4" />
              <h4 className="font-semibold text-foreground">Preview</h4>
            </div>
            <pre className="text-xs text-muted-foreground whitespace-pre-wrap">
              {generateCarouselPreview()}
            </pre>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-border bg-muted/30 rounded-b-xl">
          <div className="flex gap-3">
            <Button
              variant="outline"
              onClick={() => setShowCarouselEditor(false)}
              className="flex-1"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back
            </Button>
            <Button
              onClick={handleSendCarousel}
              disabled={sendingMessage}
              className="flex-1 bg-primary hover:bg-primary/90"
            >
              {sendingMessage ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin mr-2" />
                  Sending...
                </>
              ) : (
                <>
                  <Send className="w-4 h-4 mr-2" />
                  Send Carousel
                </>
              )}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CarouselTemplateModal;
