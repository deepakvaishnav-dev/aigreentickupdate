import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { useDispatch, useSelector } from 'react-redux';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import {
  Send,
  Calendar,
  Radio,
  Users,
  MessageSquare,
  Settings,
  Info,
  Clock,
  CheckCircle,
  Eye,
  Phone,
  ExternalLink,
  Image as ImageIcon,
  RefreshCw,
  Variable,
  Globe,
  Upload,
  Edit3,
  Save,
  X,
  Trash2,
  Plus,
} from 'lucide-react';
import {
  fetchTemplates,
  fetchTemplateById,
  selectTemplates,
  fetchTemplatesByList,
  selectSelectedTemplate,
  selectSelectedTemplateLoading,
  clearError,
  clearSelectedTemplate,
} from '@/redux/templateSlice';
import {
  sendBroadcast,
  selectBroadcastLoading,
  selectBroadcastError,
  selectBroadcastSuccess,
  selectLastCampaign,
  clearError as clearBroadcastError,
  clearSuccess as clearBroadcastSuccess,
} from '@/redux/broadcastSlice';
import {
  fetchCountries,
  selectCountries,
  selectCountriesLoading,
  selectCountriesError,
  selectCountriesSorted,
} from '@/redux/countrySlice';
import {
  uploadMedia,
  selectMediaLoading,
  selectMediaError,
  clearError as clearMediaError,
} from '@/redux/mediaSlice';
import WarningComponent from '@/components/ui/warning';

// Carousel Template Editor Component
const CarouselTemplateEditor = ({
  template,
  variables,
  onCarouselUpdate,
  onVariableChange,
}) => {
  const dispatch = useDispatch();
  const mediaLoading = useSelector(selectMediaLoading);
  const mediaError = useSelector(selectMediaError);

  const [editingCard, setEditingCard] = useState(null);
  const [carouselCards, setCarouselCards] = useState([]);
  const [uploadingCardIndex, setUploadingCardIndex] = useState(null);

  // Initialize carousel cards from template
  useEffect(() => {
    if (template && template.components) {
      const carouselComponent = template.components.find(
        (comp) => comp.type === 'CAROUSEL'
      );
      if (carouselComponent && carouselComponent.carousel_cards) {
        setCarouselCards(
          carouselComponent.carousel_cards.map((card) => ({
            ...card,
            tempBody: card.body || '',
            tempImageUrl: card.image_url || '',
            tempButtons: card.buttons ? [...card.buttons] : [],
            isEditing: false,
          }))
        );
      }
    }
  }, [template]);

  // Update parent component when carousel cards change
  useEffect(() => {
    if (carouselCards.length > 0) {
      onCarouselUpdate(carouselCards);
    }
  }, [carouselCards, onCarouselUpdate]);

  const replaceVariables = (text, variables) => {
    if (!text) return '';
    let replacedText = text;
    Object.keys(variables).forEach((index) => {
      const placeholder = `{{${index}}}`;
      const value = variables[index] || `{{${index}}}`;
      replacedText = replacedText.replace(
        new RegExp(placeholder.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g'),
        value
      );
    });
    return replacedText;
  };

  const handleImageUpload = async (file, cardIndex) => {
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      alert('Please select a valid image file');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      alert('Image size should be less than 5MB');
      return;
    }

    setUploadingCardIndex(cardIndex);
    dispatch(clearMediaError());

    try {
      const result = await dispatch(uploadMedia(file));
      if (uploadMedia.fulfilled.match(result)) {
        setCarouselCards((prevCards) =>
          prevCards.map((card, index) =>
            index === cardIndex
              ? {
                  ...card,
                  tempImageUrl: result.payload.public_url,
                  image_url: result.payload.public_url,
                }
              : card
          )
        );
      }
    } catch (error) {
      console.error('Upload failed:', error);
    } finally {
      setUploadingCardIndex(null);
    }
  };

  const handleEditCard = (cardIndex) => {
    setEditingCard(cardIndex);
    setCarouselCards((prevCards) =>
      prevCards.map((card, index) =>
        index === cardIndex ? { ...card, isEditing: true } : card
      )
    );
  };

  const handleSaveCard = (cardIndex) => {
    setCarouselCards((prevCards) =>
      prevCards.map((card, index) => {
        if (index === cardIndex) {
          return {
            ...card,
            body: card.tempBody,
            image_url: card.tempImageUrl,
            buttons: [...card.tempButtons],
            isEditing: false,
          };
        }
        return card;
      })
    );
    setEditingCard(null);
  };

  const handleCancelEdit = (cardIndex) => {
    setCarouselCards((prevCards) =>
      prevCards.map((card, index) => {
        if (index === cardIndex) {
          return {
            ...card,
            tempBody: card.body || '',
            tempImageUrl: card.image_url || '',
            tempButtons: card.buttons ? [...card.buttons] : [],
            isEditing: false,
          };
        }
        return card;
      })
    );
    setEditingCard(null);
  };

  const handleCardFieldChange = (cardIndex, field, value) => {
    setCarouselCards((prevCards) =>
      prevCards.map((card, index) =>
        index === cardIndex ? { ...card, [field]: value } : card
      )
    );
  };

  const handleButtonChange = (cardIndex, buttonIndex, field, value) => {
    setCarouselCards((prevCards) =>
      prevCards.map((card, index) => {
        if (index === cardIndex) {
          const newTempButtons = [...card.tempButtons];
          newTempButtons[buttonIndex] = {
            ...newTempButtons[buttonIndex],
            [field]: value,
          };
          return { ...card, tempButtons: newTempButtons };
        }
        return card;
      })
    );
  };

  const addButton = (cardIndex) => {
    setCarouselCards((prevCards) =>
      prevCards.map((card, index) => {
        if (index === cardIndex) {
          const newButton = {
            id: Date.now(),
            type: 'URL',
            text: '',
            url: '',
            phone_number: null,
          };
          return { ...card, tempButtons: [...card.tempButtons, newButton] };
        }
        return card;
      })
    );
  };

  const removeButton = (cardIndex, buttonIndex) => {
    setCarouselCards((prevCards) =>
      prevCards.map((card, index) => {
        if (index === cardIndex) {
          const newTempButtons = card.tempButtons.filter(
            (_, idx) => idx !== buttonIndex
          );
          return { ...card, tempButtons: newTempButtons };
        }
        return card;
      })
    );
  };

  const addNewCard = () => {
    const newCard = {
      id: Date.now(),
      body: '',
      image_url: '',
      tempBody: '',
      tempImageUrl: '',
      tempButtons: [],
      isEditing: true,
      buttons: [],
      card_index: carouselCards.length,
    };
    setCarouselCards((prev) => [...prev, newCard]);
    setEditingCard(carouselCards.length);
  };

  const removeCard = (cardIndex) => {
    if (carouselCards.length <= 1) {
      alert('Carousel must have at least one card');
      return;
    }
    setCarouselCards((prev) => prev.filter((_, index) => index !== cardIndex));
    setEditingCard(null);
  };

  if (!template || !carouselCards.length) {
    return null;
  }

  return (
    <Card className="border-0 ">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-lg text-card-foreground">
          <Edit3 className="h-5 w-5" />
          Carousel Template Editor
        </CardTitle>
        <p className="text-sm text-muted-foreground">
          Customize your carousel cards with images, content, and buttons
        </p>
      </CardHeader>
      <CardContent>
        <div className="space-y-6">
          <div className="grid gap-6">
            {carouselCards.map((card, cardIndex) => (
              <div
                key={card.id || cardIndex}
                className="border border-border/50 rounded-lg p-4 bg-background/50"
              >
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <Badge variant="outline" className="text-xs">
                      Card {cardIndex + 1}
                    </Badge>
                    {!card.isEditing && (
                      <>
                        <Badge variant="secondary" className="text-xs">
                          {card.image_url ? 'With Image' : 'No Image'}
                        </Badge>
                        <Badge variant="outline" className="text-xs">
                          {(card.buttons || []).length} Buttons
                        </Badge>
                      </>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    {card.isEditing ? (
                      <>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleSaveCard(cardIndex)}
                          className="h-8"
                        >
                          <Save className="h-3 w-3 mr-1" />
                          Save
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => handleCancelEdit(cardIndex)}
                          className="h-8"
                        >
                          <X className="h-3 w-3" />
                        </Button>
                      </>
                    ) : (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleEditCard(cardIndex)}
                        className="h-8"
                      >
                        <Edit3 className="h-3 w-3 mr-1" />
                        Edit
                      </Button>
                    )}
                    {carouselCards.length > 1 && (
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => removeCard(cardIndex)}
                        className="h-8 text-destructive hover:text-destructive"
                      >
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  {/* Image Section */}
                  <div className="space-y-3">
                    <Label className="text-sm font-medium">Card Image</Label>
                    <div className="space-y-2">
                      {(card.isEditing ? card.tempImageUrl : card.image_url) ? (
                        <div className="relative rounded-lg overflow-hidden border border-border/30">
                          <img
                            src={
                              card.isEditing
                                ? card.tempImageUrl
                                : card.image_url
                            }
                            alt={`Card ${cardIndex + 1}`}
                            className="w-full h-32 object-cover"
                            onError={(e) => {
                              e.target.src =
                                'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjEyOCIgdmlld0JveD0iMCAwIDIwMCAxMjgiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxyZWN0IHdpZHRoPSIyMDAiIGhlaWdodD0iMTI4IiBmaWxsPSIjRjNGNEY2Ii8+CjxwYXRoIGQ9Ik04NyA0NEgxMTNWNTZIODdWNDRaIiBmaWxsPSIjOUI5QkEwIi8+CjxwYXRoIGQ9Ik04MyA2MEgxMTdWODRIODNWNjBaIiBmaWxsPSIjOUI5QkEwIi8+Cjx0ZXh0IHg9IjEwMCIgeT0iMTAwIiB0ZXh0LWFuY2hvcj0ibWlkZGxlIiBmaWxsPSIjNkI3Mjc5IiBmb250LXNpemU9IjEyIj5JbWFnZSBub3QgZm91bmQ8L3RleHQ+Cjwvc3ZnPgo=';
                            }}
                          />
                          {card.isEditing && (
                            <div className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity">
                              <Button
                                size="sm"
                                variant="secondary"
                                onClick={() =>
                                  document
                                    .getElementById(`file-input-${cardIndex}`)
                                    .click()
                                }
                                disabled={uploadingCardIndex === cardIndex}
                              >
                                {uploadingCardIndex === cardIndex ? (
                                  <RefreshCw className="h-3 w-3 animate-spin mr-1" />
                                ) : (
                                  <Upload className="h-3 w-3 mr-1" />
                                )}
                                Change
                              </Button>
                            </div>
                          )}
                        </div>
                      ) : (
                        <div className="border-2 border-dashed border-border/50 rounded-lg h-32 flex flex-col items-center justify-center bg-muted/30">
                          <ImageIcon className="h-8 w-8 text-muted-foreground/50 mb-2" />
                          <p className="text-xs text-muted-foreground mb-2">
                            No image uploaded
                          </p>
                          {card.isEditing && (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() =>
                                document
                                  .getElementById(`file-input-${cardIndex}`)
                                  .click()
                              }
                              disabled={uploadingCardIndex === cardIndex}
                            >
                              {uploadingCardIndex === cardIndex ? (
                                <RefreshCw className="h-3 w-3 animate-spin mr-1" />
                              ) : (
                                <Upload className="h-3 w-3 mr-1" />
                              )}
                              Upload Image
                            </Button>
                          )}
                        </div>
                      )}

                      {card.isEditing && (
                        <input
                          id={`file-input-${cardIndex}`}
                          type="file"
                          accept="image/*"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) {
                              handleImageUpload(file, cardIndex);
                            }
                          }}
                          className="hidden"
                        />
                      )}
                    </div>
                  </div>

                  {/* Content Section */}
                  <div className="space-y-3">
                    <div className="space-y-2">
                      <Label className="text-sm font-medium">
                        Card Body Text
                      </Label>
                      {card.isEditing ? (
                        <Textarea
                          placeholder="Enter card body text"
                          value={card.tempBody}
                          onChange={(e) =>
                            handleCardFieldChange(
                              cardIndex,
                              'tempBody',
                              e.target.value
                            )
                          }
                          className="bg-background border-input text-foreground min-h-[120px]"
                        />
                      ) : (
                        <div className="p-2 bg-muted/30 rounded border text-sm min-h-[120px]">
                          {replaceVariables(card.body, variables) ||
                            'No body text'}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Buttons Section */}
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <Label className="text-sm font-medium">
                        Card Buttons
                      </Label>
                      {card.isEditing &&
                        (card.tempButtons || []).length < 3 && (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => addButton(cardIndex)}
                            className="h-6 px-2 text-xs"
                          >
                            <Plus className="h-3 w-3 mr-1" />
                            Add Button
                          </Button>
                        )}
                    </div>

                    <div className="space-y-2">
                      {card.isEditing ? (
                        <div className="space-y-3">
                          {(card.tempButtons || []).map(
                            (button, buttonIndex) => (
                              <div
                                key={buttonIndex}
                                className="p-3 border border-border/30 rounded-lg bg-background/50"
                              >
                                <div className="flex items-center justify-between mb-2">
                                  <Badge variant="outline" className="text-xs">
                                    Button {buttonIndex + 1}
                                  </Badge>
                                  <Button
                                    size="sm"
                                    variant="ghost"
                                    onClick={() =>
                                      removeButton(cardIndex, buttonIndex)
                                    }
                                    className="h-6 w-6 p-0 text-destructive hover:text-destructive"
                                  >
                                    <X className="h-3 w-3" />
                                  </Button>
                                </div>

                                <div className="space-y-2">
                                  <div className="grid grid-cols-2 gap-2">
                                    <div>
                                      <Label className="text-xs">
                                        Button Type
                                      </Label>
                                      <Select
                                        value={button.type || 'URL'}
                                        onValueChange={(value) =>
                                          handleButtonChange(
                                            cardIndex,
                                            buttonIndex,
                                            'type',
                                            value
                                          )
                                        }
                                      >
                                        <SelectTrigger className="h-7 text-xs">
                                          <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                          <SelectItem value="URL">
                                            Website Link
                                          </SelectItem>
                                          <SelectItem value="PHONE_NUMBER">
                                            Phone Call
                                          </SelectItem>
                                        </SelectContent>
                                      </Select>
                                    </div>
                                    <div>
                                      <Label className="text-xs">
                                        Button Text
                                      </Label>
                                      <Input
                                        placeholder="Button label"
                                        value={button.text || ''}
                                        onChange={(e) =>
                                          handleButtonChange(
                                            cardIndex,
                                            buttonIndex,
                                            'text',
                                            e.target.value
                                          )
                                        }
                                        className="h-7 text-xs"
                                      />
                                    </div>
                                  </div>

                                  <div>
                                    <Label className="text-xs">
                                      {button.type === 'PHONE_NUMBER'
                                        ? 'Phone Number'
                                        : 'Website URL'}
                                    </Label>
                                    <Input
                                      placeholder={
                                        button.type === 'PHONE_NUMBER'
                                          ? '+1234567890'
                                          : 'https://example.com'
                                      }
                                      value={
                                        button.type === 'PHONE_NUMBER'
                                          ? button.phone_number || ''
                                          : button.url || ''
                                      }
                                      onChange={(e) =>
                                        handleButtonChange(
                                          cardIndex,
                                          buttonIndex,
                                          button.type === 'PHONE_NUMBER'
                                            ? 'phone_number'
                                            : 'url',
                                          e.target.value
                                        )
                                      }
                                      className="h-7 text-xs"
                                    />
                                  </div>
                                </div>
                              </div>
                            )
                          )}

                          {(card.tempButtons || []).length === 0 && (
                            <div className="text-center py-4 text-muted-foreground text-xs">
                              No buttons added yet
                            </div>
                          )}
                        </div>
                      ) : (
                        <div className="space-y-1">
                          {(card.buttons || []).map((button, buttonIndex) => {
                            const buttonClass =
                              button.type === 'URL'
                                ? 'w-full justify-center gap-1 text-xs h-6 bg-gradient-to-r from-blue-50 to-blue-50/50 border-blue-200 text-blue-700'
                                : button.type === 'PHONE_NUMBER'
                                ? 'w-full justify-center gap-1 text-xs h-6 bg-gradient-to-r from-green-50 to-green-50/50 border-green-200 text-green-700'
                                : 'w-full justify-center gap-1 text-xs h-6 bg-gradient-to-r from-gray-50 to-gray-50/50 border-gray-200 text-gray-700';

                            const ButtonIcon =
                              button.type === 'URL'
                                ? ExternalLink
                                : button.type === 'PHONE_NUMBER'
                                ? Phone
                                : MessageSquare;

                            return (
                              <Button
                                key={buttonIndex}
                                variant="outline"
                                className={buttonClass}
                                disabled
                              >
                                <ButtonIcon className="h-2 w-2" />
                                {button.text}
                              </Button>
                            );
                          })}

                          {(card.buttons || []).length === 0 && (
                            <div className="text-center py-2 text-muted-foreground text-xs">
                              No buttons configured
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {mediaError && uploadingCardIndex === cardIndex && (
                  <div className="mt-3 p-2 bg-destructive/10 border border-destructive/20 rounded text-sm text-destructive">
                    Upload failed: {mediaError}
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Add New Card Button */}
          {carouselCards.length < 10 && (
            <Button
              variant="outline"
              onClick={addNewCard}
              className="w-full border-dashed border-border/50 hover:border-border text-muted-foreground hover:text-foreground"
            >
              <Plus className="h-4 w-4 mr-2" />
              Add New Card
            </Button>
          )}

          {/* Upload Guidelines */}
          <div className="p-3 bg-muted/30 rounded-lg border border-border/50">
            <h4 className="font-medium text-sm text-foreground mb-2 flex items-center gap-2">
              <ImageIcon className="h-3 w-3" />
              Guidelines
            </h4>
            <ul className="text-xs text-muted-foreground space-y-1">
              <li>• Image formats: JPG, PNG, GIF (max 5MB)</li>
              <li>• Recommended ratio: 1.91:1 (landscape)</li>
              <li>• Maximum 3 buttons per card</li>
              <li>• URL buttons require valid website links</li>
              <li>• Phone buttons require valid phone numbers</li>
            </ul>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

const TemplatePreview = ({ template, loading, variables }) => {
  if (loading) {
    return (
      <Card className="border-0 bg-gradient-to-br from-card to-card/50  sticky top-6">
        <CardHeader className="pb-4">
          <CardTitle className="flex items-center gap-3 text-lg text-card-foreground">
            <div className="p-2 bg-primary/10 rounded-lg">
              <Eye className="h-5 w-5 text-primary" />
            </div>
            Template Preview
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="animate-pulse space-y-6">
            <div className="space-y-3">
              <div className="h-4 bg-gradient-to-r from-muted to-muted/50 rounded-lg w-3/4"></div>
              <div className="h-32 bg-gradient-to-br from-muted to-muted/30 rounded-xl"></div>
              <div className="h-4 bg-gradient-to-r from-muted to-muted/50 rounded-lg w-1/2"></div>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!template) {
    return (
      <Card className="border-0 bg-gradient-to-br from-card to-card/50  sticky top-6">
        <CardHeader className="pb-4">
          <CardTitle className="flex items-center gap-3 text-lg text-card-foreground">
            <div className="p-2 bg-primary/10 rounded-lg">
              <Eye className="h-5 w-5 text-primary" />
            </div>
            Template Preview
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8 text-muted-foreground">
            <div className="relative mb-6">
              <div className="absolute inset-0 bg-primary/5 rounded-full blur-xl"></div>
              <div className="relative p-6 bg-muted/30 rounded-full w-20 h-20 mx-auto flex items-center justify-center">
                <Eye className="h-8 w-8 text-muted-foreground/70" />
              </div>
            </div>
            <h3 className="font-semibold text-foreground mb-2">
              No Template Selected
            </h3>
            <p className="text-sm">
              Choose a template to see the WhatsApp preview
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  const replaceVariables = (text, variables) => {
    if (!text) return '';
    let replacedText = text;
    Object.keys(variables).forEach((index) => {
      const placeholder = `{{${index}}}`;
      const value = variables[index] || `{{${index}}}`;
      replacedText = replacedText.replace(
        new RegExp(placeholder.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g'),
        value
      );
    });
    return replacedText;
  };

  const renderComponent = (component) => {
    switch (component.type) {
      case 'HEADER':
        if (component.format === 'IMAGE' && component.image_url) {
          return (
            <div className="mb-3">
              <div className="relative rounded-lg overflow-hidden bg-gradient-to-br from-muted/30 to-muted/10">
                <img
                  src={component.image_url}
                  alt="Template Header"
                  className="w-full h-32 object-cover"
                  onError={(e) => {
                    e.target.style.display = 'none';
                    e.target.nextSibling.style.display = 'flex';
                  }}
                />
                <div className="hidden w-full h-32 bg-gradient-to-br from-muted/50 to-muted/20 items-center justify-center">
                  <div className="p-3 bg-background/50 rounded-full">
                    <ImageIcon className="h-6 w-6 text-muted-foreground" />
                  </div>
                </div>
              </div>
            </div>
          );
        } else if (component.text) {
          return (
            <div className="mb-3">
              <div className="p-3 bg-gradient-to-r from-primary/10 to-primary/5 border border-primary/20 rounded-lg">
                <h3 className="font-semibold text-primary text-xs leading-tight">
                  {replaceVariables(component.text, variables)}
                </h3>
              </div>
            </div>
          );
        }
        return null;

      case 'BODY':
        return (
          <div className="mb-3">
            <div className="p-3 bg-background/50 rounded-lg border border-border/30">
              <p className="text-foreground whitespace-pre-wrap leading-relaxed text-xs">
              {replaceVariables(component.text, variables)}
              </p>
            </div>
          </div>
        );

      case 'FOOTER':
        return (
          <div className="mb-3">
            <div className="p-2 bg-muted/20 rounded-md border-t border-border/50">
              <p className="text-xs text-muted-foreground font-medium text-center">
                {replaceVariables(component.text, variables)}
              </p>
            </div>
          </div>
        );

      case 'CAROUSEL':
        if (component.carousel_cards && component.carousel_cards.length > 0) {
          const CarouselSlider = () => {
            const [activeIndex, setActiveIndex] = React.useState(0);

            return (
              <div className="mb-3">
                <div className="space-y-2">
                  {component.carousel_cards.length > 1 && (
                    <div className="flex items-center justify-center gap-1.5 mb-2">
                      {component.carousel_cards.map((_, index) => (
                        <button
                          key={index}
                          onClick={() => setActiveIndex(index)}
                          className={`w-2 h-2 rounded-full transition-all duration-200 hover:scale-110 ${
                            index === activeIndex
                              ? 'bg-primary shadow-sm'
                              : 'bg-muted-foreground/30 hover:bg-muted-foreground/50'
                          }`}
                          aria-label={`Go to slide ${index + 1}`}
                        />
                      ))}
                    </div>
                  )}

                  <div className="bg-background/80 rounded-lg border border-border/40 overflow-hidden">
                    {(() => {
                      const card = component.carousel_cards[activeIndex];
                      return (
                        <div key={card.id}>
                          <div className="relative">
                            {card.image_url ? (
                              <img
                                src={card.image_url}
                                alt={`Carousel card ${activeIndex + 1}`}
                                className="w-full h-28 object-cover"
                                onError={(e) => {
                                  e.target.style.display = 'none';
                                  e.target.nextSibling.style.display = 'flex';
                                }}
                              />
                            ) : null}
                            <div className={`${card.image_url ? 'hidden' : 'flex'} w-full h-28 bg-gradient-to-br from-slate-100 via-slate-50 to-white items-center justify-center border-b`}>
                              <div className="text-center space-y-2">
                                <div className="p-3 bg-gradient-to-br from-blue-100 to-indigo-100 rounded-full mx-auto w-fit">
                                  <ImageIcon className="h-6 w-6 text-blue-600" />
                                </div>
                              </div>
                            </div>
                          </div>

                          <div className="p-2 space-y-2">
                            {card.header && (
                              <h4 className="font-semibold text-xs text-foreground">
                                {replaceVariables(card.header, variables)}
                              </h4>
                            )}

                            {card.body && (
                              <p className="text-xs text-foreground/80 leading-relaxed">
                                {replaceVariables(card.body, variables)}
                              </p>
                            )}

                            {card.buttons && card.buttons.length > 0 && (
                              <div className="space-y-1">
                                {card.buttons.map((button) => {
                                  const buttonClass =
                                    button.type === 'URL'
                                      ? 'w-full justify-center gap-1.5 text-xs h-6 bg-gradient-to-r from-blue-50 to-blue-50/50 border-blue-200 text-blue-700'
                                      : button.type === 'PHONE_NUMBER'
                                      ? 'w-full justify-center gap-1.5 text-xs h-6 bg-gradient-to-r from-green-50 to-green-50/50 border-green-200 text-green-700'
                                      : 'w-full justify-center gap-1.5 text-xs h-6 bg-gradient-to-r from-gray-50 to-gray-50/50 border-gray-200 text-gray-700';

                                  const ButtonIcon =
                                    button.type === 'URL'
                                      ? ExternalLink
                                      : button.type === 'PHONE_NUMBER'
                                      ? Phone
                                      : MessageSquare;

                                  return (
                                    <Button
                                      key={button.id}
                                      variant="outline"
                                      className={buttonClass}
                                      disabled
                                    >
                                      <ButtonIcon className="h-2.5 w-2.5" />
                                      {button.text}
                                    </Button>
                                  );
                                })}
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })()}
                  </div>

                  {component.carousel_cards.length > 1 && (
                    <div className="text-center">
                      <Badge variant="outline" className="text-xs bg-muted/30">
                        {activeIndex + 1} of {component.carousel_cards.length}
                      </Badge>
                    </div>
                  )}
                </div>
              </div>
            );
          };

          return <CarouselSlider />;
        }
        return null;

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

          return (
            <div className="space-y-3">
              {(urlButtons.length > 0 || phoneButtons.length > 0) && (
                <div className="space-y-1.5">
                  {phoneButtons.map((button) => (
                    <Button
                      key={button.id}
                      variant="outline"
                      className="w-full justify-center gap-2 text-xs h-8 bg-gradient-to-r from-green-50 to-green-50/50 border-green-200 text-green-700 transition-all duration-200"
                      disabled
                    >
                      <Phone className="h-3 w-3" />
                      {button.text}
                    </Button>
                  ))}
                  {urlButtons.map((button) => (
                    <Button
                      key={button.id}
                      variant="outline"
                      className="w-full justify-center gap-2 text-xs h-8 bg-gradient-to-r from-blue-50 to-blue-50/50 border-blue-200 text-blue-700 transition-all duration-200"
                      disabled
                    >
                      <ExternalLink className="h-3 w-3" />
                      {button.text}
                    </Button>
                  ))}
                </div>
              )}

              {quickReplyButtons.length > 0 && (
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-xs text-muted-foreground font-medium">
                    <div className="w-1 h-1 bg-muted-foreground/50 rounded-full"></div>
                    Quick Replies
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {quickReplyButtons.map((button) => (
                      <Badge
                        key={button.id}
                        variant="secondary"
                        className="px-2 py-1 text-xs font-medium bg-gradient-to-r from-secondary to-secondary/70 transition-all duration-200 cursor-default border border-border/50"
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
    <Card className="border-0 bg-gradient-to-br from-card via-card/95 to-card/90  sticky top-6">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2 text-base text-card-foreground">
            <div className="p-1.5 bg-primary/10 rounded-lg">
              <Eye className="h-4 w-4 text-primary" />
            </div>
            Preview
          </CardTitle>
          <div className="flex items-center gap-1.5">
            <Badge
              variant="outline"
              className="text-xs bg-background/50 border-border/50"
            >
              {template.category}
            </Badge>
            <Badge
              variant={template.status === 'APPROVED' ? 'default' : 'secondary'}
              className={`text-xs ${
                template.status === 'APPROVED'
                  ? 'bg-green-100 text-green-700 border-green-200'
                  : 'bg-yellow-100 text-yellow-700 border-yellow-200'
              }`}
            >
              {template.status}
            </Badge>
          </div>
        </div>
      </CardHeader>
      <CardContent className="pt-0">
        <div className="relative scrollbar-hide mx-auto max-w-[300px]">
          <div className="relative bg-gradient-to-b from-slate-900 via-slate-800 to-slate-900 rounded-[1.5rem] p-1.5 shadow-2xl">
            <div className="bg-gradient-to-b from-gray-50 to-white rounded-[1.25rem] overflow-hidden">
              <div className="bg-white px-4 py-1.5 flex justify-between items-center text-xs font-medium text-black">
                <span>9:41</span>
                <div className="flex items-center gap-1">
                  <div className="flex gap-0.5">
                    <div className="w-0.5 h-0.5 bg-black rounded-full"></div>
                    <div className="w-0.5 h-0.5 bg-black rounded-full"></div>
                    <div className="w-0.5 h-0.5 bg-black/30 rounded-full"></div>
                  </div>
                  <div className="ml-1 w-5 h-2.5 border border-black/30 rounded-sm">
                    <div className="w-3 h-1 bg-green-500 rounded-sm m-0.5"></div>
                  </div>
                </div>
              </div>

              <div className="bg-[#075E54] px-3 py-2 flex items-center gap-2">
                <div className="w-6 h-6 bg-white/20 rounded-full flex items-center justify-center">
                  <MessageSquare className="h-3 w-3 text-white" />
                </div>
                <div className="flex-1">
                  <h4 className="text-white font-medium text-xs">
                    Business Account
                  </h4>
                  <p className="text-white/70 text-xs">Template Message</p>
                </div>
              </div>

              <div className="p-3 bg-[#E5DDD5] max-h-[400px] overflow-y-auto scrollbar-hide">
                <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
                  <div className="p-3 space-y-2">
                    {[...template.components]
                      .sort((a, b) => {
                        const order = {
                          HEADER: 1,
                          BODY: 2,
                          FOOTER: 3,
                          CAROUSEL: 4,
                          BUTTONS: 5,
                        };
                        return (order[a.type] || 6) - (order[b.type] || 6);
                      })
                      .map((component) => (
                        <div key={component.id}>
                          {renderComponent(component)}
                        </div>
                      ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-4 p-3 bg-gradient-to-r from-muted/30 to-muted/10 rounded-lg border border-border/50">
          <h4 className="font-semibold text-sm text-foreground mb-2 flex items-center gap-2">
            <Info className="h-3 w-3" />
            Template Info
          </h4>
          <div className="space-y-1.5 text-xs">
            <div className="flex justify-between">
              <span className="text-muted-foreground">ID:</span>
              <code className="font-mono text-xs bg-background/50 px-1.5 py-0.5 rounded">
                {template.wa_id}
              </code>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Language:</span>
              <span className="uppercase font-medium">{template.language}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Components:</span>
              <Badge variant="outline" className="text-xs h-5">
                {template.components.length}
              </Badge>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

// Template Variables Component - Updated to handle carousel variables
const TemplateVariables = ({ template, variables, onVariableChange }) => {
  if (!template) return null;

  const allVariables = [];

  template.components.forEach((component) => {
    // Handle BODY component variables
    if (component.body_text && component.body_text.length > 0) {
      component.body_text.forEach((variable) => {
        allVariables.push({
          ...variable,
          componentType: component.type,
        });
      });
    }

    // Handle CAROUSEL component variables
    if (component.type === 'CAROUSEL' && component.carousel_cards) {
      component.carousel_cards.forEach((card, cardIndex) => {
        // Check for variables in carousel card headers
        if (card.header) {
          const headerVariables = card.header.match(/\{\{(\d+)\}\}/g);
          if (headerVariables) {
            headerVariables.forEach(match => {
              const index = match.replace(/[{}]/g, '');
              if (!allVariables.find(v => v.text_index === index)) {
                allVariables.push({
                  id: `carousel-header-${cardIndex}-${index}`,
                  text_index: index,
                  text: `Carousel Card ${cardIndex + 1} Header Variable`,
                  componentType: 'CAROUSEL_HEADER',
                });
              }
            });
          }
        }

        // Check for variables in carousel card body
        if (card.body) {
          const bodyVariables = card.body.match(/\{\{(\d+)\}\}/g);
          if (bodyVariables) {
            bodyVariables.forEach(match => {
              const index = match.replace(/[{}]/g, '');
              if (!allVariables.find(v => v.text_index === index)) {
                allVariables.push({
                  id: `carousel-body-${cardIndex}-${index}`,
                  text_index: index,
                  text: `Carousel Card ${cardIndex + 1} Body Variable`,
                  componentType: 'CAROUSEL_BODY',
                });
              }
            });
          }
        }
      });
    }
  });

  if (allVariables.length === 0) return null;

  return (
    <Card className="border-0 ">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-lg text-card-foreground">
          <Variable className="h-5 w-5" />
          Template Variables
        </CardTitle>
        <p className="text-sm text-muted-foreground">
          This template contains variables that need to be filled in
        </p>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {allVariables.map((variable) => (
            <div key={variable.id} className="space-y-2">
              <Label className="text-sm font-medium text-card-foreground flex items-center gap-2">
                <Badge variant="outline" className="text-xs">
                  {`{{${variable.text_index}}}`}
                </Badge>
                {variable.text}
                <span className="text-xs text-muted-foreground">
                  ({variable.componentType})
                </span>
              </Label>
              <Input
                placeholder={`Enter value for ${variable.text}`}
                value={variables[variable.text_index] || ''}
                onChange={(e) =>
                  onVariableChange(variable.text_index, e.target.value)
                }
                className="bg-card border-input text-card-foreground"
              />
              <p className="text-xs text-muted-foreground">
                This will replace {`{{${variable.text_index}}}`} in the template
              </p>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};

function Broadcast() {
  const [selectedTemplate, setSelectedTemplate] = useState('');
  const [campaignName, setCampaignName] = useState('');
  const [selectedCountry, setSelectedCountry] = useState('');
  const [numbers, setNumbers] = useState('');
  const [message, setMessage] = useState('');
  const [templateVariables, setTemplateVariables] = useState({});
  
  // Carousel specific states
  const [carouselData, setCarouselData] = useState([]);
  const [isCarouselTemplate, setIsCarouselTemplate] = useState(false);

  const dispatch = useDispatch();

  // Template selectors
  const templates = useSelector(selectTemplates) || [];
  const selectedTemplateData = useSelector(selectSelectedTemplate);
  const templateLoading = useSelector(selectSelectedTemplateLoading);

  // Countries selectors
  const countries = useSelector(selectCountriesSorted) || [];
  const countriesLoading = useSelector(selectCountriesLoading);
  const countriesError = useSelector(selectCountriesError);

  // Broadcast selectors
  const broadcastLoading = useSelector(selectBroadcastLoading);
  const broadcastError = useSelector(selectBroadcastError);
  const broadcastSuccess = useSelector(selectBroadcastSuccess);
  const lastCampaign = useSelector(selectLastCampaign);

  useEffect(() => {
    console.log('Broadcast: Fetching templates and countries...');
    dispatch(fetchTemplatesByList());
    dispatch(fetchCountries());

    return () => {
      dispatch(clearError());
      dispatch(clearSelectedTemplate());
      dispatch(clearBroadcastError());
      dispatch(clearBroadcastSuccess());
    };
  }, [dispatch]);

  // Set default country to India when countries are loaded
  useEffect(() => {
    if (countries.length > 0 && !selectedCountry) {
      const indiaCountry = countries.find(
        (country) => country.mobile_code === '91'
      );
      if (indiaCountry) {
        setSelectedCountry(indiaCountry.id.toString());
      } else {
        setSelectedCountry(countries[0].id.toString());
      }
    }
  }, [countries, selectedCountry]);

  // Detect carousel templates and initialize carousel data
  useEffect(() => {
    if (selectedTemplateData) {
      const hasCarousel = selectedTemplateData.components.some(comp => comp.type === 'CAROUSEL');
      setIsCarouselTemplate(hasCarousel);
      
      if (hasCarousel) {
        const carouselComponent = selectedTemplateData.components.find(comp => comp.type === 'CAROUSEL');
        if (carouselComponent && carouselComponent.carousel_cards) {
          setCarouselData(carouselComponent.carousel_cards);
        }
      } else {
        setCarouselData([]);
      }
    } else {
      setIsCarouselTemplate(false);
      setCarouselData([]);
    }
  }, [selectedTemplateData]);

  const handleTemplateChange = (templateId) => {
    setSelectedTemplate(templateId);
    setTemplateVariables({});
    setCarouselData([]);

    if (templateId) {
      dispatch(fetchTemplateById(Number(templateId)));
    } else {
      dispatch(clearSelectedTemplate());
    }
  };

  const handleVariableChange = (index, value) => {
    setTemplateVariables((prev) => ({
      ...prev,
      [index]: value,
    }));
  };

  const handleCarouselUpdate = (updatedCards) => {
    setCarouselData(updatedCards);
  };

  useEffect(() => {
    if (selectedTemplateData) {
      const bodyComponent = selectedTemplateData.components.find(
        (comp) => comp.type === 'BODY'
      );
      if (bodyComponent && bodyComponent.text) {
        setMessage(bodyComponent.text);
      }
    } else {
      setMessage('');
    }
  }, [selectedTemplateData]);

  const recipientCount = numbers.split(/[\n,]/).filter((n) => n.trim()).length;

  // Updated variable checking to include carousel variables
  const hasVariables = selectedTemplateData && 
    selectedTemplateData.components.some(comp => {
      // Check BODY variables
      if (comp.body_text && comp.body_text.length > 0) {
        return true;
      }
      
      // Check CAROUSEL variables
      if (comp.type === 'CAROUSEL' && comp.carousel_cards) {
        return comp.carousel_cards.some(card => {
          const headerHasVars = card.header && /\{\{\d+\}\}/.test(card.header);
          const bodyHasVars = card.body && /\{\{\d+\}\}/.test(card.body);
          return headerHasVars || bodyHasVars;
        });
      }
      
      return false;
    });

  const allVariablesFilled = !hasVariables || 
    (selectedTemplateData &&
      selectedTemplateData.components.every((comp) => {
        // Check BODY variables
        if (comp.body_text && comp.body_text.length > 0) {
          return comp.body_text.every(
            (variable) =>
              templateVariables[variable.text_index] &&
              templateVariables[variable.text_index].trim() !== ''
          );
        }
        
        // Check CAROUSEL variables
        if (comp.type === 'CAROUSEL' && comp.carousel_cards) {
          return comp.carousel_cards.every(card => {
            // Check header variables
            if (card.header) {
              const headerVariables = card.header.match(/\{\{(\d+)\}\}/g);
              if (headerVariables) {
                for (let match of headerVariables) {
                  const index = match.replace(/[{}]/g, '');
                  if (!templateVariables[index] || templateVariables[index].trim() === '') {
                    return false;
                  }
                }
              }
            }
            
            // Check body variables
            if (card.body) {
              const bodyVariables = card.body.match(/\{\{(\d+)\}\}/g);
              if (bodyVariables) {
                for (let match of bodyVariables) {
                  const index = match.replace(/[{}]/g, '');
                  if (!templateVariables[index] || templateVariables[index].trim() === '') {
                    return false;
                  }
                }
              }
            }
            
            return true;
          });
        }
        
        return true;
      }));

  // Updated form validation to include carousel button requirements
  const isFormValid =
    selectedTemplate &&
    campaignName &&
    selectedCountry &&
    numbers &&
    message &&
    allVariablesFilled &&
    (!isCarouselTemplate ||
      (isCarouselTemplate &&
        carouselData.length > 0 &&
        carouselData.every((card) => {
          // Check if card has body content (header removed, so only check body)
          const hasContent = card.body && card.body.trim() !== '';
          // Check if buttons are properly configured (if any exist)
          const buttonsValid =
            !card.buttons ||
            card.buttons.length === 0 ||
            card.buttons.every(
              (button) =>
                button.text &&
                button.text.trim() !== '' &&
                ((button.type === 'URL' &&
                  button.url &&
                  button.url.trim() !== '') ||
                  (button.type === 'PHONE_NUMBER' &&
                    button.phone_number &&
                    button.phone_number.trim() !== ''))
            );
          return hasContent && buttonsValid;
        })));

  const getSelectedCountryData = () => {
    if (!selectedCountry) return null;
    return countries.find(
      (country) => country.id.toString() === selectedCountry
    );
  };

  const getCountryId = () => {
    const country = getSelectedCountryData();
    return country ? country.id : 98;
  };

  const handleSendCampaign = async () => {
    if (!isFormValid) return;

    dispatch(clearBroadcastError());
    dispatch(clearBroadcastSuccess());

    const mobileNumbers = numbers
      .split(/[\n,]/)
      .map((n) => n.trim().replace(/^\+\d+/, ''))
      .filter((n) => n);

    console.log(mobileNumbers);

    const headerComponent = selectedTemplateData?.components.find(
      (c) => c.type === 'HEADER' && c.format === 'IMAGE'
    );

    // For carousel templates, send cards data with embedded media URLs instead of separate media_url array
    const campaignData = {
      template_id: selectedTemplate,
      country_id: getCountryId(),
      camp_name: campaignName,
      mobile_numbers: mobileNumbers,
      is_media: !!(
        headerComponent?.image_url ||
        (isCarouselTemplate && carouselData.some((card) => card.image_url))
      ),
      media_type: isCarouselTemplate
        ? 'CAROUSEL'
        : headerComponent?.format || '',
      ...(isCarouselTemplate
        ? {
            carousel_cards: carouselData.map((card) => ({
              id: card.id,
              body: card.body, // Only include body (no header)
              image_url: card.image_url || '',
              card_index: card.card_index || 0,
              buttons: (card.buttons || []).map((button) => ({
                id: button.id,
                type: button.type,
                text: button.text,
                url: button.url || null,
                phone_number: button.phone_number || null,
              })),
            })),
          }
        : {
            media_url: headerComponent?.image_url || '',
          }),
      schedule_date: '',
      variables: JSON.stringify(templateVariables),
    };

    console.log('Sending campaign with data:', campaignData);
    dispatch(sendBroadcast(campaignData));
  };

  const handleRetry = () => {
    handleSendCampaign();
  };

  const handleNewCampaign = () => {
    setSelectedTemplate('');
    setCampaignName('');
    setNumbers('');
    setMessage('');
    setTemplateVariables({});
    setCarouselData([]);
    dispatch(clearSelectedTemplate());
    dispatch(clearBroadcastSuccess());
    dispatch(clearBroadcastError());
  };

  const selectedCountryData = getSelectedCountryData();

  return (
    <div className="min-h-screen p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="space-y-2">
          <div className="flex gap-3 items-center">
            <div className="bg-primary p-3 rounded-xl">
              <Radio className="h-8 w-8 text-primary-foreground" />
            </div>
            <div className="flex flex-col gap-1">
              <h1 className="text-3xl font-bold text-foreground">
                WhatsApp Broadcast Campaign
              </h1>
              <p className="text-muted-foreground">
                Send official template messages to multiple recipients
              </p>
            </div>
          </div>
        </div>

        {broadcastSuccess && lastCampaign && (
          <WarningComponent
            type="success"
            title="Campaign Sent Successfully!"
            message={`Your campaign "${campaignName}" has been sent to ${recipientCount} recipients.`}
            description={
              lastCampaign.message ||
              'Campaign is being processed and will be delivered shortly.'
            }
            actions={[
              {
                label: 'Create New Campaign',
                onClick: handleNewCampaign,
                variant: 'default',
                icon: RefreshCw,
              },
            ]}
            dismissible
            onClose={() => dispatch(clearBroadcastSuccess())}
          />
        )}

        {broadcastError && (
          <WarningComponent
            type="error"
            title="Campaign Failed"
            message="Failed to send broadcast campaign"
            description={broadcastError}
            actions={[
              {
                label: 'Retry',
                onClick: handleRetry,
                variant: 'default',
                icon: RefreshCw,
                loading: broadcastLoading,
              },
            ]}
            dismissible
            onClose={() => dispatch(clearBroadcastError())}
          />
        )}

        {countriesError && (
          <WarningComponent
            type="error"
            title="Failed to Load Countries"
            message="Could not fetch country list"
            description={countriesError}
            actions={[
              {
                label: 'Retry',
                onClick: () => dispatch(fetchCountries()),
                variant: 'default',
                icon: RefreshCw,
                loading: countriesLoading,
              },
            ]}
            dismissible
          />
        )}

        <div className="grid grid-cols-1 xl:grid-cols-4 gap-6">
          <div className="xl:col-span-3 space-y-6">
            <Card className="border-0 bg-card">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg text-card-foreground">
                  <Settings className="h-5 w-5" />
                  Campaign Configuration
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label className="text-sm font-medium text-card-foreground">
                      Template Selection *
                    </Label>
                    <Select
                      value={selectedTemplate}
                      onValueChange={handleTemplateChange}
                      disabled={broadcastLoading}
                    >
                      <SelectTrigger className="bg-card border-input text-card-foreground">
                        <SelectValue placeholder="Choose an approved template" />
                      </SelectTrigger>
                      <SelectContent className="bg-popover border-border">
                        {templates.map((template) => (
                          <SelectItem
                            key={template.id}
                            value={template.id.toString()}
                            className="text-popover-foreground"
                          >
                            <div className="flex flex-col">
                              <span>{template.name}</span>
                              <span className="text-xs text-muted-foreground">
                                {template.category} • {template.status}
                              </span>
                            </div>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <p className="text-xs text-muted-foreground">
                      Only pre-approved templates can be used for official
                      messages
                    </p>
                  </div>

                  <div className="space-y-2">
                    <Label className="text-sm font-medium text-card-foreground">
                      Campaign Name *
                    </Label>
                    <Input
                      placeholder="e.g., New Year Promotion 2025"
                      value={campaignName}
                      onChange={(e) => setCampaignName(e.target.value)}
                      className="bg-card border-input text-card-foreground"
                      disabled={broadcastLoading}
                    />
                    <p className="text-xs text-muted-foreground">
                      Internal name for tracking and analytics
                    </p>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label className="text-sm font-medium text-card-foreground flex items-center gap-2">
                    <Globe className="h-4 w-4" />
                    Target Country *
                  </Label>
                  <Select
                    value={selectedCountry}
                    onValueChange={setSelectedCountry}
                    disabled={broadcastLoading || countriesLoading}
                  >
                    <SelectTrigger className="bg-card text-card-foreground max-w-xs border-none">
                      <SelectValue>
                        {countriesLoading ? (
                          <div className="flex items-center gap-1">
                            <RefreshCw className="h-4 w-4 animate-spin" />
                            Loading countries...
                          </div>
                        ) : selectedCountryData ? (
                          <div className="flex items-center w-full">
                            <div className="w-16 flex-shrink-0">
                              <Badge
                                variant="outline"
                                className="text-xs border-none w-full flex justify-center"
                              >
                                +{selectedCountryData.mobile_code}
                              </Badge>
                            </div>
                            <span className="flex-1 text-left truncate ml-2">
                              {selectedCountryData.name}
                            </span>
                          </div>
                        ) : (
                          'Select a country'
                        )}
                      </SelectValue>
                    </SelectTrigger>
                    <SelectContent>
                      {countries.map((country) => (
                        <SelectItem
                          key={country.id}
                          value={country.id.toString()}
                        >
                          <div className="flex items-center w-full">
                            <div className="w-16 flex-shrink-0">
                              <Badge
                                variant="outline"
                                className="text-xs border-none w-full flex justify-center"
                              >
                                +{country.mobile_code}
                              </Badge>
                            </div>
                            <span className="flex-1 text-left truncate ml-2">
                              {country.name}
                            </span>
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <p className="text-xs text-muted-foreground">
                    {selectedCountryData && (
                      <>
                        Country code +{selectedCountryData.mobile_code} will be
                        automatically added to phone numbers
                      </>
                    )}
                  </p>
                </div>
              </CardContent>
            </Card>

            <TemplateVariables
              template={selectedTemplateData}
              variables={templateVariables}
              onVariableChange={handleVariableChange}
            />

            {/* Carousel Template Editor - Show only for carousel templates */}
            {isCarouselTemplate && selectedTemplateData && (
              <CarouselTemplateEditor
                template={selectedTemplateData}
                variables={templateVariables}
                onCarouselUpdate={handleCarouselUpdate}
                onVariableChange={handleVariableChange}
              />
            )}

            <Card className="border-0 bg-card">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg text-card-foreground">
                  <Users className="h-5 w-5" />
                  Recipient List
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label className="text-sm font-medium text-card-foreground">
                      Phone Numbers *
                    </Label>
                    <Textarea
                      placeholder={`Enter phone numbers (without country code):${
                        selectedCountryData
                          ? `\nExample for ${selectedCountryData.name}:`
                          : ''
                      }\n9876543210\n8765432109\n• One number per line\n• No country codes needed\n• Maximum 1000 recipients`}
                      value={numbers}
                      onChange={(e) => setNumbers(e.target.value)}
                      className="min-h-[140px] placeholder:text-xs bg-card border-input text-card-foreground"
                      disabled={broadcastLoading}
                    />
                    <div className="flex flex-wrap gap-4 text-xs text-muted-foreground">
                      <span>• One number per line or comma-separated</span>
                      {selectedCountryData && (
                        <span>
                          • Country code +{selectedCountryData.mobile_code} will
                          be auto-added
                        </span>
                      )}
                      <span>• Maximum 1000 recipients per campaign</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-0 bg-card">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg text-card-foreground">
                  <MessageSquare className="h-5 w-5" />
                  Message Content
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label className="text-sm font-medium text-card-foreground">
                      Message Body *
                    </Label>
                    <Textarea
                      placeholder="Message content will be auto-populated from selected template...&#10;&#10;You can customize the message as needed.&#10;&#10;Keep it concise and engaging!"
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      className="min-h-[200px] bg-card border-input text-card-foreground"
                      disabled
                    />
                    <div className="flex justify-between text-xs text-muted-foreground">
                      <span>Template-based message content</span>
                      <span>{message.length}/1024 characters</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-0 bg-card">
              <CardHeader className="pb-4">
                <CardTitle className="flex items-center gap-3 text-xl text-card-foreground">
                  <div className="p-2 bg-primary/10 rounded-lg">
                    <Send className="h-5 w-5 text-primary" />
                  </div>
                  Campaign Summary
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between p-3 bg-muted/30 rounded-lg border border-border/50">
                      <span className="text-sm font-medium text-muted-foreground">
                        Template:
                      </span>
                      <Badge
                        variant="secondary"
                        className="max-w-[140px] truncate"
                      >
                        {selectedTemplate
                          ? templates.find(
                              (t) => t.id.toString() === selectedTemplate
                            )?.name || 'Selected'
                          : 'Not selected'}
                      </Badge>
                    </div>

                    <div className="flex items-center justify-between p-3 bg-muted/30 rounded-lg border border-border/50">
                      <span className="text-sm font-medium text-muted-foreground">
                        Campaign:
                      </span>
                      <span className="text-sm font-semibold text-foreground max-w-[140px] truncate">
                        {campaignName || 'Unnamed'}
                      </span>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div className="flex items-center justify-between p-3 bg-muted/30 rounded-lg border border-border/50">
                      <span className="text-sm font-medium text-muted-foreground">
                        Country:
                      </span>
                      <div className="flex items-center gap-2">
                        {selectedCountryData ? (
                          <>
                            <Badge variant="outline" className="text-xs">
                              +{selectedCountryData.mobile_code}
                            </Badge>
                            <span className="text-sm font-semibold text-foreground">
                              {selectedCountryData.name}
                            </span>
                          </>
                        ) : (
                          <span className="text-sm text-muted-foreground">
                            Not selected
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center justify-between p-3 bg-muted/30 rounded-lg border border-border/50">
                      <span className="text-sm font-medium text-muted-foreground">
                        Recipients:
                      </span>
                      <Badge variant="outline" className="font-semibold">
                        {recipientCount > 0 ? recipientCount : 0}
                      </Badge>
                    </div>
                  </div>
                </div>

                {hasVariables && (
                  <div className="p-4 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl border border-blue-200">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-2">
                        <Variable className="h-4 w-4 text-blue-600" />
                        <span className="text-sm font-medium text-blue-900">
                          Template Variables
                        </span>
                      </div>
                      <Badge
                        variant={allVariablesFilled ? 'default' : 'destructive'}
                        className="text-xs"
                      >
                        {allVariablesFilled ? 'Complete' : 'Incomplete'}
                      </Badge>
                    </div>
                    <div className="space-y-2">
                      {selectedTemplateData?.components.map((comp) => {
                        const elements = [];

                        // Add BODY variables
                        if (comp.body_text) {
                          comp.body_text.forEach((variable) => {
                            elements.push(
                              <div
                                key={variable.id}
                                className="flex items-center justify-between text-xs"
                              >
                                <span className="text-blue-700">
                                  {`{{${variable.text_index}}}`} -{' '}
                                  {variable.text}:
                                </span>
                                <span className="font-mono bg-white px-2 py-1 rounded border max-w-[120px] truncate">
                                  {templateVariables[variable.text_index] ||
                                    'Not set'}
                                </span>
                              </div>
                            );
                          });
                        }

                        // Add CAROUSEL variables
                        if (comp.type === 'CAROUSEL' && comp.carousel_cards) {
                          comp.carousel_cards.forEach((card, cardIndex) => {
                            // Header variables
                            if (card.header) {
                              const headerVars =
                                card.header.match(/\{\{(\d+)\}\}/g);
                              if (headerVars) {
                                headerVars.forEach((match) => {
                                  const index = match.replace(/[{}]/g, '');
                                  elements.push(
                                    <div
                                      key={`carousel-header-${cardIndex}-${index}`}
                                      className="flex items-center justify-between text-xs"
                                    >
                                      <span className="text-blue-700">
                                        {`{{${index}}}`} - Card {cardIndex + 1}{' '}
                                        Header:
                                      </span>
                                      <span className="font-mono bg-white px-2 py-1 rounded border max-w-[120px] truncate">
                                        {templateVariables[index] || 'Not set'}
                                      </span>
                                    </div>
                                  );
                                });
                              }
                            }

                            // Body variables
                            if (card.body) {
                              const bodyVars =
                                card.body.match(/\{\{(\d+)\}\}/g);
                              if (bodyVars) {
                                bodyVars.forEach((match) => {
                                  const index = match.replace(/[{}]/g, '');
                                  elements.push(
                                    <div
                                      key={`carousel-body-${cardIndex}-${index}`}
                                      className="flex items-center justify-between text-xs"
                                    >
                                      <span className="text-blue-700">
                                        {`{{${index}}}`} - Card {cardIndex + 1}{' '}
                                        Body:
                                      </span>
                                      <span className="font-mono bg-white px-2 py-1 rounded border max-w-[120px] truncate">
                                        {templateVariables[index] || 'Not set'}
                                      </span>
                                    </div>
                                  );
                                });
                              }
                            }
                          });
                        }

                        return elements;
                      })}
                    </div>
                  </div>
                )}

                {isCarouselTemplate && carouselData.length > 0 && (
                  <div className="p-4 bg-gradient-to-r from-purple-50 to-pink-50 rounded-xl border border-purple-200">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-2">
                        <ImageIcon className="h-4 w-4 text-purple-600" />
                        <span className="text-sm font-medium text-purple-900">
                          Carousel Template
                        </span>
                      </div>
                      <Badge variant="outline" className="text-xs bg-white">
                        {carouselData.length} Cards
                      </Badge>
                    </div>
                    <div className="space-y-2">
                      <div className="text-xs text-purple-700">
                        Cards with images:{' '}
                        {carouselData.filter((card) => card.image_url).length}
                      </div>
                      <div className="text-xs text-purple-700">
                        Total buttons:{' '}
                        {carouselData.reduce(
                          (total, card) => total + (card.buttons?.length || 0),
                          0
                        )}
                      </div>
                      <div className="text-xs text-purple-700">
                        Cards ready for broadcast:{' '}
                        {
                          carouselData.filter(
                            (card) => card.body && card.body.trim() !== ''
                          ).length
                        }
                      </div>
                    </div>
                  </div>
                )}

                {recipientCount > 0 && (
                  <div className="p-4 bg-gradient-to-r from-primary/10 to-primary/5 rounded-xl border border-primary/20">
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="text-2xl font-bold text-primary">
                          {recipientCount}
                        </div>
                        <div className="text-sm text-primary/80">
                          Recipients Ready
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-xs text-muted-foreground">
                          Estimated delivery
                        </div>
                        <div className="text-sm font-medium text-foreground">
                          2-5 minutes
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                <div className="space-y-4 pt-2">
                  <Button
                    className="w-full h-14 bg-primary hover:bg-primary/90 text-primary-foreground font-semibold text-base shadow-lg hover:shadow-xl transition-all duration-200"
                    disabled={!isFormValid || broadcastLoading}
                    onClick={handleSendCampaign}
                  >
                    {broadcastLoading ? (
                      <>
                        <RefreshCw className="h-5 w-5 mr-3 animate-spin" />
                        Sending Campaign...
                      </>
                    ) : (
                      <>
                        <Send className="h-5 w-5 mr-3" />
                        Send Campaign Now
                      </>
                    )}
                  </Button>

                  <div className="grid grid-cols-2 gap-3">
                    <Button
                      variant="outline"
                      className="h-11 bg-background hover:bg-muted text-foreground border-border hover:border-border/80 transition-all duration-200"
                      disabled={!isFormValid || broadcastLoading}
                    >
                      <Clock className="h-4 w-4 mr-2" />
                      Schedule
                    </Button>
                    <Button
                      variant="ghost"
                      className="h-11 text-muted-foreground hover:bg-muted hover:text-foreground transition-all duration-200"
                      disabled={broadcastLoading}
                    >
                      Save Draft
                    </Button>
                  </div>

                  {!isFormValid && !broadcastLoading && (
                    <div className="p-4 bg-amber-50 border border-amber-200 rounded-lg">
                      <p className="text-sm text-amber-800 flex items-center gap-2">
                        <Info className="h-4 w-4 text-amber-600" />
                        {!allVariablesFilled
                          ? 'Please fill in all template variables to proceed'
                          : isCarouselTemplate && carouselData.length === 0
                          ? 'Please configure your carousel cards to proceed'
                          : isCarouselTemplate &&
                            !carouselData.every((card) => {
                              const hasContent =
                                card.body && card.body.trim() !== '';
                              const buttonsValid =
                                !card.buttons ||
                                card.buttons.length === 0 ||
                                card.buttons.every(
                                  (button) =>
                                    button.text &&
                                    button.text.trim() !== '' &&
                                    ((button.type === 'URL' &&
                                      button.url &&
                                      button.url.trim() !== '') ||
                                      (button.type === 'PHONE_NUMBER' &&
                                        button.phone_number &&
                                        button.phone_number.trim() !== ''))
                                );
                              return hasContent && buttonsValid;
                            })
                          ? 'Please complete all carousel card content and button configurations'
                          : 'Complete all required fields to proceed'}
                      </p>
                      {!allVariablesFilled && (
                        <div className="mt-2 text-xs text-amber-700">
                          Missing variables: Check the variables section above
                        </div>
                      )}
                      {isCarouselTemplate && carouselData.length === 0 && (
                        <div className="mt-2 text-xs text-amber-700">
                          Carousel templates require at least one configured
                          card
                        </div>
                      )}
                      {isCarouselTemplate &&
                        carouselData.length > 0 &&
                        !carouselData.every((card) => {
                          const hasContent =
                            card.body && card.body.trim() !== '';
                          const buttonsValid =
                            !card.buttons ||
                            card.buttons.length === 0 ||
                            card.buttons.every(
                              (button) =>
                                button.text &&
                                button.text.trim() !== '' &&
                                ((button.type === 'URL' &&
                                  button.url &&
                                  button.url.trim() !== '') ||
                                  (button.type === 'PHONE_NUMBER' &&
                                    button.phone_number &&
                                    button.phone_number.trim() !== ''))
                            );
                          return hasContent && buttonsValid;
                        }) && (
                          <div className="mt-2 text-xs text-amber-700">
                            Some carousel cards are incomplete:
                            <ul className="mt-1 ml-4 list-disc">
                              {carouselData
                                .map((card, index) => {
                                  const hasContent =
                                    card.body && card.body.trim() !== '';
                                  const buttonsValid =
                                    !card.buttons ||
                                    card.buttons.length === 0 ||
                                    card.buttons.every(
                                      (button) =>
                                        button.text &&
                                        button.text.trim() !== '' &&
                                        ((button.type === 'URL' &&
                                          button.url &&
                                          button.url.trim() !== '') ||
                                          (button.type === 'PHONE_NUMBER' &&
                                            button.phone_number &&
                                            button.phone_number.trim() !== ''))
                                    );

                                  if (!hasContent || !buttonsValid) {
                                    return (
                                      <li key={index}>
                                        Card {index + 1}:{' '}
                                        {!hasContent
                                          ? 'Missing body text'
                                          : 'Incomplete button configuration'}
                                      </li>
                                    );
                                  }
                                  return null;
                                })
                                .filter(Boolean)}
                            </ul>
                          </div>
                        )}
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="xl:col-span-1">
            <TemplatePreview
              template={selectedTemplateData}
              loading={templateLoading}
              variables={templateVariables}
            />
          </div>
        </div>
      </div>
    </div>
  );

}

export default Broadcast