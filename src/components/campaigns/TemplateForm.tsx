import React, { useState, useRef, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';

import {
  ArrowLeft,
  Save,
  Upload,
  Plus,
  Copy,
  MessageSquare,
  X,
  Bold,
  Italic,
  Code,
  Eye,
  EyeOff,
  Strikethrough,
  Smile,
  Loader2,
  Edit,
  Trash2,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card } from '@/components/ui/card';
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
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Checkbox } from '@/components/ui/checkbox';

// Redux imports
import {
  fetchAllLanguages,
  selectLanguages,
  selectLanguagesLoading,
  Language,
} from '@/redux/languageSlice';
import { uploadMedia, clearMedia, selectMediaData } from '@/redux/mediaSlice';
import {
  createTemplate,
  selectCreateLoading,
  selectLastError,
  selectUserFriendlyError,
  selectIsValidationError,
  clearError,
} from '@/redux/templateSlice';

// Import the separate preview component
import TemplatePreview from './TemplatePreview';
import WarningComponent, {
  WarningType,
  WarningAction,
} from '@/components/ui/warning';

interface TemplateButton {
  id: string;
  type: 'QUICK_REPLY' | 'PHONE_NUMBER' | 'URL' | 'otp';
  text: string;
  url?: string;
  phone_number?: string;
  otp_type?: 'copy_code';
}

interface CarouselCard {
  id: string;
  headerType: 'image' | 'video';
  headerMedia: any;
  bodyText: string;
  buttons: TemplateButton[];
}
interface Template {
  name: string;
  category: string;
  language: string;
  components: any[];
}

const VariableContentModal = ({
  isOpen,
  onClose,
  onSave,
  variableName,
  currentContent,
}: {
  isOpen: boolean;
  onClose: () => void;
  onSave: (variableName: string, content: string) => void;
  variableName: string;
  currentContent: string;
}) => {
  const [content, setContent] = useState(currentContent || '');

  const handleSave = () => {
    onSave(variableName, content);
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Variable Content: {variableName}</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <div>
            <Label htmlFor="content">Content for variable {variableName}</Label>
            <Input
              id="content"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder={`Enter content for ${variableName}`}
              className="mt-2"
            />
          </div>
          <p className="text-sm text-muted-foreground">
            This content will be used in API example: {`{{${variableName}}}`} →{' '}
            {content || 'content'}
          </p>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={handleSave}>Save Content</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default function TemplateForm({
  onBack = () => {},
}: {
  onBack?: () => void;
}) {
  const dispatch = useDispatch();

  const languages = useSelector(selectLanguages);
  const languagesLoading = useSelector(selectLanguagesLoading);
  const mediaData = useSelector(selectMediaData);
  const templatesLoading = useSelector(selectCreateLoading);
  const lastError = useSelector(selectLastError);
  const userFriendlyError = useSelector(selectUserFriendlyError);
  const isValidationError = useSelector(selectIsValidationError);

  const [template, setTemplate] = useState<Template>({
    name: '',
    category: 'MARKETING',
    language: 'en',
    components: [],
  });

  const [carouselMediaUploads, setCarouselMediaUploads] = useState<
    Record<
      string,
      {
        loading: boolean;
        publicUrl?: string;
        handle?: string;
        error?: string;
      }
    >
  >({});

  const [broadcastType, setBroadcastType] = useState('none');
  const [headerText, setHeaderText] = useState('');
  const [bodyText, setBodyText] = useState('');
  const [footerText, setFooterText] = useState('');
  const [buttons, setButtons] = useState<TemplateButton[]>([]);
  const [variables, setVariables] = useState<Record<string, string>>({});
  const [nextVariableNumber, setNextVariableNumber] = useState(1);
  const [selectedCardIndex, setSelectedCardIndex] = useState(0);
  const [addSecurityRecommendation, setAddSecurityRecommendation] =
    useState(true);
  const [includeExpiryTime, setIncludeExpiryTime] = useState(false);
  const [codeExpirationMinutes, setCodeExpirationMinutes] = useState(10);
  const [copyButtonText, setCopyButtonText] = useState('');
  const [templateType, setTemplateType] = useState('standard');
  const [currentMediaTemplateType, setCurrentMediaTemplateType] =
    useState(null);
  const [variableModal, setVariableModal] = useState({
    isOpen: false,
    variableName: '',
    currentContent: '',
  });

  const [showSuccess, setShowSuccess] = useState(false);
  const [warningState, setWarningState] = useState({
    show: false,
    type: 'error' as WarningType,
    title: '',
    message: '',
    description: '',
    actions: [] as WarningAction[],
  });

  const [showPreview, setShowPreview] = useState(false);
  const [carouselCards, setCarouselCards] = useState<CarouselCard[]>([]);

  const isAuthCategory = template.category === 'AUTHENTICATION';

  const bodyTextareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isAuthCategory && !bodyText) {
      setBodyText(
        '{{1}} is your verification code. For your security, do not share this code.'
      );
    } else if (
      !isAuthCategory &&
      bodyText ===
        '{{1}} is your verification code. For your security, do not share this code.'
    ) {
      setBodyText('');
    }
  }, [template.category, isAuthCategory, bodyText]);

  useEffect(() => {
    if (isAuthCategory) {
      if (addSecurityRecommendation) {
        if (!bodyText.includes('For your security, do not share this code.')) {
          setBodyText(
            '{{1}} is your verification code. For your security, do not share this code.'
          );
        }
      } else {
        if (bodyText.includes('For your security, do not share this code.')) {
          setBodyText(
            '{{1}} is your verification code. Do not share this code.'
          );
        }
      }
    }
  }, [addSecurityRecommendation, isAuthCategory]);

  useEffect(() => {
    if (isAuthCategory && includeExpiryTime && !footerText) {
      setFooterText(`This code expires in ${codeExpirationMinutes} minutes.`);
    } else if (!isAuthCategory || !includeExpiryTime) {
      if (footerText.includes('This code expires in')) {
        setFooterText('');
      }
    }
  }, [isAuthCategory, includeExpiryTime, codeExpirationMinutes, footerText]);

  useEffect(() => {
    if (isAuthCategory && includeExpiryTime) {
      setFooterText(`This code expires in ${codeExpirationMinutes} minutes.`);
    }
  }, [codeExpirationMinutes, isAuthCategory, includeExpiryTime]);

  // Add these functions to your component after the existing helper functions

  // Function for formatting main body text (standard templates)
  const applyWhatsAppFormatting = (symbol: string) => {
    const textarea = bodyTextareaRef.current;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;

    let formattedText;
    if (symbol === '```') {
      formattedText = `${symbol}text${symbol}`;
    } else {
      formattedText = `${symbol}text${symbol}`;
    }

    // If there's selected text, wrap it with the formatting
    if (start !== end) {
      const selectedText = bodyText.substring(start, end);
      if (symbol === '```') {
        formattedText = `${symbol}${selectedText}${symbol}`;
      } else {
        formattedText = `${symbol}${selectedText}${symbol}`;
      }
    }

    const beforeText = bodyText.substring(0, start);
    const afterText = bodyText.substring(end);
    const newText = beforeText + formattedText + afterText;

    setBodyText(newText);

    // Set cursor position after the formatted text
    setTimeout(() => {
      const newCursorPos = start + formattedText.length;
      textarea.setSelectionRange(newCursorPos, newCursorPos);
      textarea.focus();
    }, 0);
  };

  // Updated function for formatting carousel main message
  const applyCarouselMainFormatting = (symbol: string) => {
    const textarea = bodyTextareaRef.current;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;

    let formattedText;
    if (symbol === '```') {
      formattedText = `${symbol}text${symbol}`;
    } else {
      formattedText = `${symbol}text${symbol}`;
    }

    // If there's selected text, wrap it with the formatting
    if (start !== end) {
      const selectedText = bodyText.substring(start, end);
      if (symbol === '```') {
        formattedText = `${symbol}${selectedText}${symbol}`;
      } else {
        formattedText = `${symbol}${selectedText}${symbol}`;
      }
    }

    const beforeText = bodyText.substring(0, start);
    const afterText = bodyText.substring(end);
    const newText = beforeText + formattedText + afterText;

    setBodyText(newText);

    // Set cursor position after the formatted text
    setTimeout(() => {
      const newCursorPos = start + formattedText.length;
      textarea.setSelectionRange(newCursorPos, newCursorPos);
      textarea.focus();
    }, 0);
  };

  // Updated function for formatting individual carousel card text
  const applyCarouselFormatting = (symbol: string, cardId: string) => {
    const card = carouselCards.find((c) => c.id === cardId);
    if (!card) return;

    // Find the textarea for this specific card
    const cardTextarea = document.querySelector(
      `#card-textarea-${cardId}`
    ) as HTMLTextAreaElement;

    if (cardTextarea) {
      const start = cardTextarea.selectionStart;
      const end = cardTextarea.selectionEnd;
      const currentText = card.bodyText || '';

      let formattedText;
      if (symbol === '```') {
        formattedText = `${symbol}text${symbol}`;
      } else {
        formattedText = `${symbol}text${symbol}`;
      }

      // If there's selected text, wrap it with the formatting
      if (start !== end) {
        const selectedText = currentText.substring(start, end);
        if (symbol === '```') {
          formattedText = `${symbol}${selectedText}${symbol}`;
        } else {
          formattedText = `${symbol}${selectedText}${symbol}`;
        }
      }

      const beforeText = currentText.substring(0, start);
      const afterText = currentText.substring(end);
      const newText = beforeText + formattedText + afterText;

      updateCarouselCard(cardId, 'bodyText', newText);

      // Set cursor position after the formatted text
      setTimeout(() => {
        const newCursorPos = start + formattedText.length;
        cardTextarea.setSelectionRange(newCursorPos, newCursorPos);
        cardTextarea.focus();
      }, 0);
    } else {
      // Fallback: just append to the end
      const currentText = card.bodyText || '';
      let formattedText;
      if (symbol === '```') {
        formattedText = `${symbol}text${symbol}`;
      } else {
        formattedText = `${symbol}text${symbol}`;
      }
      updateCarouselCard(cardId, 'bodyText', currentText + formattedText);
    }
  };

  // Updated handleCarouselFileUpload function
  const handleCarouselFileUpload = async (event, cardId) => {
    const file = event.target.files?.[0];
    if (!file) return;

    console.log('🔄 Starting upload for card:', cardId);

    // Set loading state for this specific card
    setCarouselMediaUploads((prev) => ({
      ...prev,
      [cardId]: {
        loading: true,
        publicUrl: undefined,
        handle: undefined,
        error: undefined,
      },
    }));

    try {
      // Use uploadMedia but don't rely on Redux state for carousel
      const result = await dispatch(uploadMedia(file)).unwrap();
      console.log('✅ Upload successful:', result);

      const mediaObject = {
        handle: result.handle || result.image,
        publicUrl: result.public_url, // Use correct property name
        filename: file.name,
      };

      // Update the carousel card's headerMedia
      updateCarouselCard(cardId, 'headerMedia', mediaObject);

      // Update carousel-specific state (separate from standard template)
      setCarouselMediaUploads((prev) => ({
        ...prev,
        [cardId]: {
          loading: false,
          publicUrl: result.public_url,
          handle: result.handle || result.image,
          error: undefined,
          filename: file.name,
        },
      }));

      console.log('✅ Card updated successfully for:', cardId);
    } catch (error) {
      console.error('❌ Upload failed:', error);

      setCarouselMediaUploads((prev) => ({
        ...prev,
        [cardId]: {
          loading: false,
          publicUrl: undefined,
          handle: undefined,
          error: error.message || 'Upload failed',
        },
      }));
    }
  };

  // Updated carousel card upload UI (replace the existing upload section in your JSX)
  const renderCarouselUploadSection = (card, cardMediaState) => {
    return (
      <div className="space-y-3 mb-4">
        <Label>Header Media *</Label>
        <RadioGroup
          value={card.headerType}
          onValueChange={(value) =>
            updateCarouselCard(
              card.id,
              'headerType',
              value as 'image' | 'video'
            )
          }
          className="flex gap-4"
        >
          <div className="flex items-center space-x-2">
            <RadioGroupItem value="image" id={`image-${card.id}`} />
            <Label htmlFor={`image-${card.id}`} className="cursor-pointer">
              Image
            </Label>
          </div>
          <div className="flex items-center space-x-2">
            <RadioGroupItem value="video" id={`video-${card.id}`} />
            <Label htmlFor={`video-${card.id}`} className="cursor-pointer">
              Video
            </Label>
          </div>
        </RadioGroup>

        <div className="border-2 border-dashed border-gray-300 rounded-lg p-4">
          <div className="text-center">
            <Button
              variant="outline"
              onClick={() => {
                const input = document.createElement('input');
                input.type = 'file';
                input.accept =
                  card.headerType === 'image' ? 'image/*' : 'video/*';
                input.onchange = (e) =>
                  handleCarouselFileUpload(e as any, card.id);
                input.click();
              }}
              className="border-green-500 text-green-600 hover:bg-green-50"
              disabled={cardMediaState.loading}
            >
              {cardMediaState.loading ? (
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              ) : (
                <Upload className="w-4 h-4 mr-2" />
              )}
              {cardMediaState.loading
                ? 'Uploading...'
                : `Upload ${card.headerType}`}
            </Button>
            <p className="text-xs text-muted-foreground mt-2">
              {card.headerType === 'image'
                ? 'Supported: .jpeg, .png'
                : 'Supported: .mp4, .3gp'}
            </p>
          </div>

          {/* Loading state */}
          {cardMediaState.loading && (
            <div className="mt-4 p-2 bg-blue-50 border border-blue-200 rounded-md">
              <div className="flex items-center space-x-2">
                <Loader2 className="w-4 h-4 animate-spin text-blue-500" />
                <span className="text-sm text-blue-700">
                  Uploading {card.headerType}...
                </span>
              </div>
            </div>
          )}

          {/* Success state with preview */}
          {!cardMediaState.loading && cardMediaState.publicUrl && (
            <div className="mt-4 p-2 bg-green-50 border border-green-200 rounded-md">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center space-x-2">
                  <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                  <span className="text-sm text-green-700">
                    {card.headerType} uploaded successfully
                  </span>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    updateCarouselCard(card.id, 'headerMedia', null);
                    setCarouselMediaUploads((prev) => {
                      const newState = { ...prev };
                      delete newState[card.id];
                      return newState;
                    });
                  }}
                  className="text-red-500 hover:text-red-700"
                >
                  <X className="w-4 h-4" />
                </Button>
              </div>

              {/* Image preview */}
              {card.headerType === 'image' && cardMediaState.publicUrl && (
                <div className="mt-2">
                  <img
                    src={cardMediaState.publicUrl}
                    alt="Preview"
                    className="max-h-32 rounded border"
                  />
                </div>
              )}

              {/* Video preview */}
              {card.headerType === 'video' && cardMediaState.publicUrl && (
                <div className="mt-2">
                  <video
                    src={cardMediaState.publicUrl}
                    className="max-h-32 rounded border"
                    controls
                  />
                </div>
              )}

              {/* File info */}
              {cardMediaState.filename && (
                <p className="text-xs text-muted-foreground mt-1">
                  {cardMediaState.filename}
                </p>
              )}
            </div>
          )}

          {/* Error state */}
          {!cardMediaState.loading && cardMediaState.error && (
            <div className="mt-4 p-2 bg-red-50 border border-red-200 rounded-md">
              <div className="flex items-center space-x-2">
                <div className="w-2 h-2 bg-red-500 rounded-full"></div>
                <span className="text-sm text-red-700">
                  Upload failed: {cardMediaState.error}
                </span>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  };
  const insertRandomEmoji = () => {
    const emojis = ['😊', '👍', '❤️', '🎉', '🔥', '💯', '✨', '🚀', '💪', '🙌'];
    const randomEmoji = emojis[Math.floor(Math.random() * emojis.length)];

    const textarea = bodyTextareaRef.current;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const beforeText = bodyText.substring(0, start);
    const afterText = bodyText.substring(start);
    const newText = beforeText + randomEmoji + afterText;

    setBodyText(newText);

    setTimeout(() => {
      const newCursorPos = start + randomEmoji.length;
      textarea.setSelectionRange(newCursorPos, newCursorPos);
      textarea.focus();
    }, 0);
  };

  const renderWhatsAppPreview = (text: string) => {
    if (!text)
      return (
        <span className="text-muted-foreground">
          Preview will appear here...
        </span>
      );

    let formattedText = text.replace(/\{\{(\d+)\}\}/g, (match, num) => {
      const content = variables[num] || num;
      return `<span style="background-color: hsl(var(--primary) / 0.1); color: hsl(var(--primary)); padding: 2px 4px; border-radius: 4px; font-family: monospace; font-size: 0.9em; border: 1px solid hsl(var(--primary) / 0.3);">${content}</span>`;
    });

    formattedText = formattedText.replace(
      /\*([^*]+)\*/g,
      '<strong>$1</strong>'
    );
    formattedText = formattedText.replace(/_([^_]+)_/g, '<em>$1</em>');
    formattedText = formattedText.replace(/~([^~]+)~/g, '<del>$1</del>');
    formattedText = formattedText.replace(
      /```([^`]+)```/g,
      '<code style="font-family: monospace; background-color: hsl(var(--muted)); padding: 2px 4px; border-radius: 3px; font-size: 0.9em;">$1</code>'
    );

    return <div dangerouslySetInnerHTML={{ __html: formattedText }} />;
  };

  useEffect(() => {
    if (showSuccess) {
      const timer = setTimeout(() => {
        setShowSuccess(false);
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [showSuccess]);

  // Add these functions after the existing carousel functions
  // const applyCarouselFormatting = (symbol: string, cardId: string) => {
  //   const card = carouselCards.find((c) => c.id === cardId);
  //   if (!card) return;

  //   const text = card.bodyText || '';
  //   const formattedText = `${symbol}text${symbol}`;

  //   updateCarouselCard(cardId, 'bodyText', text + formattedText);
  // };

  const insertCarouselVariable = (cardId: string) => {
    const card = carouselCards.find((c) => c.id === cardId);
    if (!card) return;

    const variableNumber = nextVariableNumber.toString();
    const variableText = `{{${variableNumber}}}`;
    const currentText = card.bodyText || '';

    updateCarouselCard(cardId, 'bodyText', currentText + variableText);

    setVariableModal({
      isOpen: true,
      variableName: variableNumber,
      currentContent: variables[variableNumber] || variableNumber,
    });

    setNextVariableNumber((prev) => prev + 1);
  };

  const showWarning = (
    type: WarningType,
    title: string,
    message: string,
    description = '',
    actions: WarningAction[] = []
  ) => {
    setWarningState({
      show: true,
      type,
      title,
      message,
      description,
      actions: [
        ...actions,
        {
          label: 'Dismiss',
          onClick: () => setWarningState((prev) => ({ ...prev, show: false })),
          variant: 'outline',
        },
      ],
    });
  };

  const showError = (title: string, message: string, description = '') => {
    showWarning('error', title, message, description);
  };

  const showInfo = (title: string, message: string, description = '') => {
    showWarning('info', title, message, description);
  };

  const categories = ['MARKETING', 'UTILITY', 'AUTHENTICATION'];

  useEffect(() => {
    dispatch(fetchAllLanguages());
  }, [dispatch]);

  useEffect(() => {
    if (templateType === 'carousel') {
      dispatch(clearMedia());
    }
  }, [templateType, dispatch]);

  const insertVariableAtCursor = () => {
    const textarea = bodyTextareaRef.current;
    if (!textarea) return;

    const variableNumber = nextVariableNumber.toString();
    const variableText = `{{${variableNumber}}}`;

    const cursorStart = textarea.selectionStart;
    const cursorEnd = textarea.selectionEnd;

    const textBefore = bodyText.substring(0, cursorStart);
    const textAfter = bodyText.substring(cursorEnd);

    const newText = textBefore + variableText + textAfter;
    setBodyText(newText);

    setTimeout(() => {
      const newCursorPosition = cursorStart + variableText.length;
      textarea.setSelectionRange(newCursorPosition, newCursorPosition);
      textarea.focus();
    }, 0);

    setVariableModal({
      isOpen: true,
      variableName: variableNumber,
      currentContent: variables[variableNumber] || variableNumber,
    });

    setNextVariableNumber((prev) => prev + 1);
  };

  const saveVariableContent = (variableName: string, content: string) => {
    setVariables((prev) => ({
      ...prev,
      [variableName]: content || variableName,
    }));
  };

  const removeVariable = (variableName: string) => {
    setVariables((prev) => {
      const newVariables = { ...prev };
      delete newVariables[variableName];
      return newVariables;
    });

    const variablePattern = new RegExp(`\\{\\{${variableName}\\}\\}`, 'g');
    setBodyText((prev) => prev.replace(variablePattern, ''));

    const variableNum = parseInt(variableName);
    if (!isNaN(variableNum)) {
      const existingNumbers = Object.keys(variables)
        .map((key) => parseInt(key))
        .filter((num) => !isNaN(num) && num !== variableNum)
        .concat(
          Array.from(bodyText.matchAll(/\{\{(\d+)\}\}/g))
            .map((match) => parseInt(match[1]))
            .filter((num) => !isNaN(num) && num !== variableNum)
        );

      const maxNumber =
        existingNumbers.length > 0 ? Math.max(...existingNumbers) : 0;
      setNextVariableNumber(maxNumber + 1);
    }
  };

  const editVariable = (variableName: string) => {
    setVariableModal({
      isOpen: true,
      variableName,
      currentContent: variables[variableName] || '',
    });
  };

  useEffect(() => {
    const variableMatches = bodyText.match(/\{\{(\d+)\}\}/g);
    if (variableMatches) {
      const numbers = variableMatches
        .map((match) => parseInt(match.replace(/[{}]/g, '')))
        .filter((num) => !isNaN(num));

      if (numbers.length > 0) {
        const maxNumber = Math.max(...numbers);
        setNextVariableNumber(maxNumber + 1);
      }
    } else {
      setNextVariableNumber(1);
    }
  }, [bodyText]);

  const handleFileUpload = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      await dispatch(uploadMedia(file)).unwrap();
    } catch (error) {
      console.error('Upload failed:', error);
      showError(
        'File Upload Failed',
        'Failed to upload the selected file',
        'Please check your file format and try again. Make sure your file meets the requirements.'
      );
    }
  };

  const addButton = (type: TemplateButton['type'] = 'QUICK_REPLY') => {
    const newButton: TemplateButton = {
      id: Date.now().toString(),
      type: type,
      text: '',
      url: type === 'URL' ? 'https://' : undefined,
      phone_number: type === 'PHONE_NUMBER' ? '+91' : undefined,
    };
    setButtons([...buttons, newButton]);
  };
  const cleanPhoneNumber = (phoneNumber: string) => {
    return phoneNumber
      .replace(/[\u200E\u200F\u202A-\u202E\u2066\u2067\u2068\u2069]/g, '')
      .replace(/\s+/g, '')
      .replace(/[^\d+\-()]/g, '')
      .trim();
  };

  const validatePhoneNumber = (
    phoneNumber: string
  ): { isValid: boolean; cleanedNumber: string; error?: string } => {
    const cleaned = cleanPhoneNumber(phoneNumber);

    if (!cleaned) {
      return {
        isValid: false,
        cleanedNumber: cleaned,
        error: 'Phone number is required',
      };
    }

    if (!cleaned.startsWith('+')) {
      return {
        isValid: false,
        cleanedNumber: cleaned,
        error: 'Phone number must start with +',
      };
    }

    const digitsOnly = cleaned.replace(/[^\d]/g, '');

    if (digitsOnly.length < 7 || digitsOnly.length > 15) {
      return {
        isValid: false,
        cleanedNumber: cleaned,
        error: 'Phone number must be 7-15 digits long',
      };
    }

    const phoneRegex = /^\+[1-9]\d{6,14}$/;
    if (!phoneRegex.test(cleaned)) {
      return {
        isValid: false,
        cleanedNumber: cleaned,
        error: 'Invalid phone number format',
      };
    }

    return { isValid: true, cleanedNumber: cleaned };
  };

  const updateButton = (
    buttonId: string,
    field: keyof TemplateButton,
    value: string
  ) => {
    let processedValue = value;

    if (field === 'phone_number') {
      const validation = validatePhoneNumber(value);
      processedValue = validation.cleanedNumber;

      if (!validation.isValid && value.length > 0) {
        console.warn('Phone validation:', validation.error);
      }
    }

    setButtons(
      buttons.map((button) => {
        if (button.id === buttonId) {
          const updatedButton = { ...button, [field]: processedValue };

          // When type changes, initialize the appropriate field
          if (field === 'type') {
            if (value === 'URL' && !updatedButton.url) {
              updatedButton.url = 'https://';
            } else if (
              value === 'PHONE_NUMBER' &&
              !updatedButton.phone_number
            ) {
              updatedButton.phone_number = '+91';
            }
            // Clear irrelevant fields when type changes
            if (value !== 'URL') {
              delete updatedButton.url;
            }
            if (value !== 'PHONE_NUMBER') {
              delete updatedButton.phone_number;
            }
          }

          return updatedButton;
        }
        return button;
      })
    );
  };
  

  const addCarouselCard = () => {
    const newCard: CarouselCard = {
      id: Date.now().toString(),
      headerType: 'image',
      headerMedia: null,
      bodyText: '',
      buttons: [],
    };
    setCarouselCards([...carouselCards, newCard]);
  };

  const updateCarouselCard = (
    cardId: string,
    field: keyof CarouselCard,
    value: any
  ) => {
    setCarouselCards((cards) =>
      cards.map((card) =>
        card.id === cardId ? { ...card, [field]: value } : card
      )
    );
  };

  const removeCarouselCard = (cardId: string) => {
    setCarouselCards((cards) => cards.filter((card) => card.id !== cardId));
  };

  const addCarouselButton = (
    cardId: string,
    type: TemplateButton['type'] = 'QUICK_REPLY'
  ) => {
    const newButton: TemplateButton = {
      id: Date.now().toString(),
      type: type,
      text: '',
      url: type === 'URL' ? 'https://' : undefined,
      phone_number: type === 'PHONE_NUMBER' ? '+91' : undefined,
    };
  
    setCarouselCards((cards) =>
      cards.map((card) =>
        card.id === cardId
          ? { ...card, buttons: [...card.buttons, newButton] }
          : card
      )
    );
  };

  const updateCarouselButton = (
    cardId: string,
    buttonId: string,
    field: keyof TemplateButton,
    value: string
  ) => {
    setCarouselCards((cards) =>
      cards.map((card) =>
        card.id === cardId
          ? {
              ...card,
              buttons: card.buttons.map((button) => {
                if (button.id === buttonId) {
                  const updatedButton = { ...button, [field]: value };

                  // When type changes, initialize the appropriate field
                  if (field === 'type') {
                    if (value === 'URL' && !updatedButton.url) {
                      updatedButton.url = 'https://';
                    } else if (
                      value === 'PHONE_NUMBER' &&
                      !updatedButton.phone_number
                    ) {
                      updatedButton.phone_number = '+91';
                    }
                    // Clear irrelevant fields when type changes
                    if (value !== 'URL') {
                      delete updatedButton.url;
                    }
                    if (value !== 'PHONE_NUMBER') {
                      delete updatedButton.phone_number;
                    }
                  }

                  return updatedButton;
                }
                return button;
              }),
            }
          : card
      )
    );
  };
  

  const removeCarouselButton = (cardId: string, buttonId: string) => {
    setCarouselCards((cards) =>
      cards.map((card) =>
        card.id === cardId
          ? {
              ...card,
              buttons: card.buttons.filter((button) => button.id !== buttonId),
            }
          : card
      )
    );
  };

  const removeButton = (buttonId: string) => {
    setButtons(buttons.filter((button) => button.id !== buttonId));
  };

  const buildTemplatePayload = () => {
    const components = [];

    console.log('🚀 Building template payload for:', templateType);
    console.log('📊 Template category:', template.category);
    console.log('🎠 Carousel cards:', carouselCards);

    if (templateType === 'carousel' && template.category === 'MARKETING') {
      console.log('✅ Building carousel payload');

      // Add main body component if there's body text with variables
      if (bodyText && bodyText.trim()) {
        const bodyComponent = {
          type: 'BODY',
          text: bodyText.trim(),
        };

        // Handle variables in main body text
        const variableMatches = bodyText.match(/\{\{([^}]+)\}\}/g);
        if (variableMatches && variableMatches.length > 0) {
          const exampleValues = [];
          for (const match of variableMatches) {
            const varName = match.replace(/[{}]/g, '');
            const content = variables[varName];
            if (!content || content.trim() === '') {
              throw new Error(
                `Variable {{${varName}}} has no content. Please provide content for this variable.`
              );
            }
            exampleValues.push([content.trim()]);
          }
          bodyComponent.example = {
            body_text: exampleValues,
          };
        }

        components.push(bodyComponent);
      }

      if (carouselCards.length === 0) {
        console.error('❌ No carousel cards found');
        throw new Error('At least one carousel card is required');
      }

      if (carouselCards.length > 10) {
        console.error('❌ Too many carousel cards');
        throw new Error('Maximum 10 carousel cards allowed');
      }

      // Debug each card
      carouselCards.forEach((card, index) => {
        console.log(`🃏 Card ${index + 1}:`, {
          id: card.id,
          bodyText: card.bodyText,
          headerMedia: card.headerMedia,
          headerType: card.headerType,
          buttons: card.buttons,
        });
      });

      // Validate all cards
      carouselCards.forEach((card, index) => {
        if (!card.bodyText || !card.bodyText.trim()) {
          console.error(`❌ Card ${index + 1} missing body text`);
          throw new Error(`Card ${index + 1} body text is required`);
        }

        if (!card.headerMedia || !card.headerMedia.handle) {
          console.error(`❌ Card ${index + 1} missing header media`);
          throw new Error(`Card ${index + 1} header media is required`);
        }

        // Validate buttons if they exist - UPDATED VALIDATION WITH AUTO-FIX
        card.buttons.forEach((button, buttonIndex) => {
          if (button.text && button.text.trim()) {
            // AUTO-FIX: If phone number is entered in text field, move it to phone_number field
            if (button.type === 'PHONE_NUMBER') {
              const phonePattern = /^\+?\d{10,15}$/;

              // If text looks like a phone number and phone_number field is empty/default
              if (
                phonePattern.test(button.text.replace(/\s/g, '')) &&
                (!button.phone_number || button.phone_number === '+91')
              ) {
                console.log(
                  `🔧 Auto-fixing: Moving phone number from text to phone_number field for Card ${
                    index + 1
                  }, Button ${buttonIndex + 1}`
                );

                // Move phone number from text to phone_number field
                button.phone_number = button.text.startsWith('+')
                  ? button.text
                  : '+91' + button.text.replace(/^91/, '');
                button.text = 'Call Now'; // Set default button text

                console.log(
                  `✅ Auto-fix applied: text="${button.text}", phone_number="${button.phone_number}"`
                );
              }
            }

            // Now validate normally
            if (
              button.type === 'URL' &&
              (!button.url || !button.url.trim() || button.url === 'https://')
            ) {
              console.error(
                `❌ Card ${index + 1}, Button ${buttonIndex + 1} missing URL`
              );
              throw new Error(
                `Card ${index + 1}, Button ${buttonIndex + 1} ("${
                  button.text
                }") is missing URL. Please enter a valid website URL.`
              );
            }
            if (
              button.type === 'PHONE_NUMBER' &&
              (!button.phone_number ||
                !button.phone_number.trim() ||
                button.phone_number === '+91')
            ) {
              console.error(
                `❌ Card ${index + 1}, Button ${
                  buttonIndex + 1
                } missing phone number`
              );
              throw new Error(
                `Card ${index + 1}, Button ${buttonIndex + 1} ("${
                  button.text
                }") is missing phone number. Please enter a valid phone number.`
              );
            }
          }
        });
      });

      console.log('✅ All carousel cards validated successfully');

      // Build carousel component
      const carouselComponent = {
        type: 'CAROUSEL',
        cards: carouselCards.map((card, cardIndex) => {
          console.log(`🔨 Building card ${cardIndex + 1}`);

          const cardComponents = [];

          // Header component for each card
          const headerComponent = {
            type: 'HEADER',
            format: card.headerType.toUpperCase(),
            example: {
              header_handle: mediaData.handle || mediaData.image,
            },
          };
          cardComponents.push(headerComponent);
          console.log(
            `  ✅ Added header for card ${cardIndex + 1}:`,
            headerComponent
          );

          // Body component for each card - HANDLE INDIVIDUAL CARD VARIABLES
          const bodyComponent = {
            type: 'BODY',
            text: card.bodyText.trim(),
          };

          // Handle variables in individual card body text
          const cardVariableMatches = card.bodyText.match(/\{\{([^}]+)\}\}/g);
          if (cardVariableMatches && cardVariableMatches.length > 0) {
            const cardExampleValues = [];
            for (const match of cardVariableMatches) {
              const varName = match.replace(/[{}]/g, '');
              const content = variables[varName];
              if (!content || content.trim() === '') {
                throw new Error(
                  `Variable {{${varName}}} in Card ${
                    cardIndex + 1
                  } has no content. Please provide content for this variable.`
                );
              }
              cardExampleValues.push([content.trim()]);
            }
            bodyComponent.example = {
              body_text: cardExampleValues,
            };
          }

          cardComponents.push(bodyComponent);
          console.log(
            `  ✅ Added body for card ${cardIndex + 1}:`,
            bodyComponent
          );

          // Buttons component for each card (if exists)
          if (card.buttons.length > 0) {
            const validButtons = card.buttons.filter(
              (button) => button.text && button.text.trim()
            );

            if (validButtons.length > 0) {
              // Clean phone numbers
              validButtons.forEach((button, index) => {
                if (button.type === 'PHONE_NUMBER' && button.phone_number) {
                  const validation = validatePhoneNumber(button.phone_number);
                  if (!validation.isValid) {
                    console.error(
                      `❌ Invalid phone number for card ${
                        cardIndex + 1
                      }, button ${index + 1}`
                    );
                    throw new Error(
                      `Card ${cardIndex + 1}, Button ${index + 1} ("${
                        button.text
                      }") has invalid phone number: ${validation.error}`
                    );
                  }
                  button.phone_number = validation.cleanedNumber;
                }
              });

              const buttonsComponent = {
                type: 'BUTTONS',
                buttons: validButtons.map((button) => {
                  const buttonData = {
                    type: button.type,
                    text: button.text.trim(),
                  };

                  if (button.type === 'URL') {
                    buttonData.url = button.url.trim();
                  } else if (button.type === 'PHONE_NUMBER') {
                    buttonData.phone_number = button.phone_number;
                  }

                  return buttonData;
                }),
              };

              cardComponents.push(buttonsComponent);
              console.log(
                `  ✅ Added buttons for card ${cardIndex + 1}:`,
                buttonsComponent
              );
            }
          }

          return {
            components: cardComponents,
          };
        }),
      };

      components.push(carouselComponent);
      console.log('🎠 Final carousel component:', carouselComponent);
    } else if (template.category === 'AUTHENTICATION') {
      console.log('🔐 Building authentication payload');

      if (!bodyText || !bodyText.trim()) {
        throw new Error('Body text is required for authentication templates');
      }

      // Body component for authentication
      const bodyComponent = {
        type: 'BODY',
        add_security_recommendation: addSecurityRecommendation,
      };
      components.push(bodyComponent);

      // Footer component for authentication (if expiry time is included)
      if (includeExpiryTime) {
        components.push({
          type: 'FOOTER',
          code_expiration_minutes: codeExpirationMinutes,
        });
      }

      // Buttons component for authentication (copy code button)
      if (copyButtonText && copyButtonText.trim()) {
        components.push({
          type: 'BUTTONS',
          buttons: [
            {
              type: 'otp',
              otp_type: 'copy_code',
              text: copyButtonText.trim(),
            },
          ],
        });
      }
    }
    // STANDARD TEMPLATE LOGIC (MARKETING/UTILITY)
    else {
      console.log('📱 Building standard template payload');

      if (!bodyText || !bodyText.trim()) {
        throw new Error('Body text is required');
      }

      // Body component
      const bodyComponent = {
        type: 'BODY',
        text: bodyText.trim(),
      };

      // Handle variables in body text
      const variableMatches = bodyText.match(/\{\{([^}]+)\}\}/g);
      if (variableMatches && variableMatches.length > 0) {
        const exampleValues = [];

        for (const match of variableMatches) {
          const varName = match.replace(/[{}]/g, '');
          const content = variables[varName];

          if (!content || content.trim() === '') {
            throw new Error(
              `Variable {{${varName}}} has no content. Please provide content for this variable.`
            );
          }

          exampleValues.push([content.trim()]);
        }

        bodyComponent.example = {
          body_text: exampleValues,
        };
      }

      components.push(bodyComponent);

      // Footer component (if exists)
      if (footerText && footerText.trim()) {
        components.push({
          type: 'FOOTER',
          text: footerText.trim(),
        });
      }

      // Header component (if broadcast type is set)
      if (broadcastType !== 'none') {
        const headerComponent = {
          type: 'HEADER',
          format: broadcastType.toUpperCase(),
        };

        if (['image', 'video', 'document'].includes(broadcastType)) {
          const whatsappHandle = mediaData.handle || mediaData.image;

          if (!whatsappHandle) {
            throw new Error(
              `No ${broadcastType} handle found. Please upload ${broadcastType} again.`
            );
          }

          headerComponent.example = {
            header_handle: [whatsappHandle],
          };

          // Insert header before body
          components.unshift(headerComponent);
        } else if (broadcastType === 'text') {
          if (!headerText || !headerText.trim()) {
            throw new Error(
              'Header text is required when text header is selected'
            );
          }
          headerComponent.text = headerText.trim();

          // Insert header before body
          components.unshift(headerComponent);
        }
      }

      // Buttons component (if exists) - UPDATED VALIDATION WITH AUTO-FIX
      if (buttons.length > 0) {
        const validButtons = buttons.filter(
          (button) => button.text && button.text.trim()
        );

        if (validButtons.length > 0) {
          // Auto-fix for standard template buttons
          validButtons.forEach((button, index) => {
            if (button.type === 'PHONE_NUMBER') {
              const phonePattern = /^\+?\d{10,15}$/;

              if (
                phonePattern.test(button.text.replace(/\s/g, '')) &&
                (!button.phone_number || button.phone_number === '+91')
              ) {
                console.log(
                  `🔧 Auto-fixing standard button: Moving phone number from text to phone_number field for Button ${
                    index + 1
                  }`
                );

                button.phone_number = button.text.startsWith('+')
                  ? button.text
                  : '+91' + button.text.replace(/^91/, '');
                button.text = 'Call Now';

                console.log(
                  `✅ Auto-fix applied: text="${button.text}", phone_number="${button.phone_number}"`
                );
              }
            }
          });

          // Validate buttons - UPDATED VALIDATION LOGIC
          validButtons.forEach((button, index) => {
            if (
              button.type === 'URL' &&
              (!button.url || !button.url.trim() || button.url === 'https://')
            ) {
              throw new Error(
                `Button ${index + 1} ("${
                  button.text
                }") is missing URL. Please enter a valid website URL.`
              );
            }
            if (
              button.type === 'PHONE_NUMBER' &&
              (!button.phone_number ||
                !button.phone_number.trim() ||
                button.phone_number === '+91')
            ) {
              throw new Error(
                `Button ${index + 1} ("${
                  button.text
                }") is missing phone number. Please enter a valid phone number.`
              );
            }

            if (button.type === 'PHONE_NUMBER' && button.phone_number) {
              const validation = validatePhoneNumber(button.phone_number);
              if (!validation.isValid) {
                throw new Error(
                  `Button ${index + 1} ("${
                    button.text
                  }") has invalid phone number: ${validation.error}`
                );
              }
            }
          });

          const buttonsComponent = {
            type: 'BUTTONS',
            buttons: validButtons.map((button) => {
              const buttonData = {
                type: button.type,
                text: button.text.trim(),
              };

              if (button.type === 'URL') {
                buttonData.url = button.url.trim();
              } else if (button.type === 'PHONE_NUMBER') {
                const validation = validatePhoneNumber(button.phone_number);
                if (!validation.isValid) {
                  throw new Error(
                    `Invalid phone number for button "${button.text}": ${validation.error}`
                  );
                }
                buttonData.phone_number = validation.cleanedNumber;
              }

              return buttonData;
            }),
          };

          components.push(buttonsComponent);
        }
      }
    }

    // Build final payload
    const payload = {
      name: template.name.trim(),
      language: template.language,
      category: template.category,
      components,
    };

    console.log('🎯 Final payload:', JSON.stringify(payload, null, 2));
    return payload;
  };
  const handleSaveTemplate = async () => {
    try {
      dispatch(clearError());

      if (!template.name || !template.name.trim()) {
        showError(
          'Template Name Required',
          'Please enter a template name',
          'Template name is required to create a WhatsApp message template.'
        );
        return;
      }

      // UPDATED: Different validation based on template type
      if (templateType === 'carousel' && template.category === 'MARKETING') {
        // CAROUSEL TEMPLATE VALIDATION
        if (carouselCards.length === 0) {
          showError(
            'Carousel Cards Required',
            'Please add at least one carousel card',
            'Carousel templates require at least one card to be created.'
          );
          return;
        }

        // Validate each carousel card
        for (let i = 0; i < carouselCards.length; i++) {
          const card = carouselCards[i];

          if (!card.bodyText || !card.bodyText.trim()) {
            showError(
              `Card ${i + 1} Body Text Required`,
              `Please enter body text for card ${i + 1}`,
              'Each carousel card must have body text.'
            );
            return;
          }

          if (!card.headerMedia || !card.headerMedia.handle) {
            showError(
              `Card ${i + 1} Media Required`,
              `Please upload ${card.headerType} for card ${i + 1}`,
              'Each carousel card must have header media.'
            );
            return;
          }

          const cardMediaState = carouselMediaUploads[card.id];
          if (cardMediaState?.loading) {
            showInfo(
              'Upload In Progress',
              `Please wait for card ${i + 1} media upload to complete`,
              'All media files must be uploaded before saving.'
            );
            return;
          }

          if (cardMediaState?.error) {
            showError(
              `Card ${i + 1} Upload Error`,
              `Upload failed for card ${i + 1}`,
              'Please try uploading the media file again.'
            );
            return;
          }
        }
      } else {
        // STANDARD TEMPLATE VALIDATION (existing logic)
        if (!bodyText || !bodyText.trim()) {
          showError(
            'Body Text Required',
            'Please enter body text for your template',
            'Body text is the main content of your WhatsApp message and is required.'
          );
          return;
        }

        if (!isAuthCategory) {
          if (['image', 'video', 'document'].includes(broadcastType)) {
            console.log('Validating media for:', broadcastType);

            if (mediaData.loading) {
              showInfo(
                'Upload In Progress',
                'Please wait for the file upload to complete',
                'Your file is still being uploaded. Please wait a moment before saving the template.'
              );
              return;
            }

            if (mediaData.error) {
              showError(
                'Media Upload Error',
                `Upload failed: ${mediaData.error}`,
                'Please try uploading your file again before saving the template.'
              );
              return;
            }

            const whatsappHandle = mediaData.handle || mediaData.image;
            if (!whatsappHandle || whatsappHandle.trim() === '') {
              showError(
                `${
                  broadcastType.charAt(0).toUpperCase() + broadcastType.slice(1)
                } Required`,
                `No ${broadcastType} found for the header`,
                `Please upload a ${broadcastType} file for the header before saving the template.`
              );
              return;
            }

            console.log('✅ Media validation passed. Handle:', whatsappHandle);
          }

          if (broadcastType === 'text' && (!headerText || !headerText.trim())) {
            showError(
              'Header Text Required',
              'Please enter header text',
              'When text header is selected, header text is required for the template.'
            );
            return;
          }

          const variableMatches = bodyText.match(/\{\{([^}]+)\}\}/g);
          if (variableMatches) {
            console.log('🔍 Pre-save variable check:', variableMatches);
            console.log('🔍 Current variables:', variables);

            let hasUpdatedVariables = false;
            const updatedVariables = { ...variables };

            variableMatches.forEach((match) => {
              const varName = match.replace(/[{}]/g, '');
              if (
                !updatedVariables[varName] ||
                !updatedVariables[varName].trim()
              ) {
                console.log(
                  `🔧 Auto-setting variable ${varName} to "${varName}"`
                );
                updatedVariables[varName] = varName;
                hasUpdatedVariables = true;
              }
            });

            if (hasUpdatedVariables) {
              setVariables(updatedVariables);
              await new Promise((resolve) => setTimeout(resolve, 100));
            }
          }
        }
      }

      const payload = buildTemplatePayload();

      try {
        const result = await dispatch(createTemplate(payload)).unwrap();

        setShowSuccess(true);

        // Reset form state
        setTemplate({
          name: '',
          category: 'MARKETING',
          language: 'en',
          components: [],
        });
        setBroadcastType('none');
        setHeaderText('');
        setBodyText('');
        setFooterText('');
        setButtons([]);
        setVariables({});
        setNextVariableNumber(1);
        setAddSecurityRecommendation(true);
        setIncludeExpiryTime(false);
        setCodeExpirationMinutes(10);
        setCopyButtonText('');
        setTemplateType('standard'); // Reset template type
        setCarouselCards([]); // Reset carousel cards
        setCarouselMediaUploads({}); // Reset carousel media uploads
        dispatch(clearMedia());
      } catch (dispatchError) {
        throw dispatchError;
      }
    } catch (error) {
      console.error('Save failed:', error);
    }
  };

  const buildTemplateForPreview = () => {
    if (templateType === 'carousel' && template.category === 'MARKETING') {
      if (carouselCards.length === 0) {
        return {
          ...template,
          components: [],
        };
      }

      const components = [];

    
      if (bodyText && bodyText.trim()) {
        components.push({
          type: 'BODY',
          text: bodyText,
        });
      }

      // Add carousel component
      components.push({
        type: 'CAROUSEL',
        cards: carouselCards.map((card) => {
          const cardMedia = carouselMediaUploads[card.id];
          const previewUrl =
            card.headerMedia?.publicUrl || cardMedia?.publicUrl || null;

          console.log(`Preview URL for card ${card.id}:`, previewUrl);
          console.log(`Building preview for card ${card.id}:`, {
            cardMedia,
            headerType: card.headerType,
            headerMedia: card.headerMedia,
          });

          return {
            components: [
              {
                type: 'HEADER',
                format: card.headerType.toUpperCase(),
                previewUrl: previewUrl,
                example: {
                  header_handle: [card.headerMedia?.handle || 'placeholder'],
                },
              },
              {
                type: 'BODY',
                text: card.bodyText || '',
              },
              ...(card.buttons && card.buttons.length > 0
                ? [
                    {
                      type: 'BUTTONS',
                      buttons: card.buttons.filter(
                        (btn) => btn.text && btn.text.trim()
                      ),
                    },
                  ]
                : []),
            ],
          };
        }),
      });

      return {
        ...template,
        components,
      };
    }

    // Standard template logic remains the same
    const components = [];

    if (!isAuthCategory && broadcastType !== 'none') {
      const headerComponent = {
        type: 'HEADER',
        format: broadcastType.toUpperCase(),
      };

      if (
        broadcastType === 'image' &&
        (mediaData.publicUrl || mediaData.handle)
      ) {
        headerComponent.previewUrl = mediaData.publicUrl;
        headerComponent.example = {
          header_handle: [mediaData.handle || mediaData.image],
        };
      } else if (
        broadcastType === 'video' &&
        (mediaData.publicUrl || mediaData.handle)
      ) {
        headerComponent.previewUrl = mediaData.publicUrl;
        headerComponent.example = {
          header_handle: [mediaData.handle || mediaData.image],
        };
      } else if (
        broadcastType === 'document' &&
        (mediaData.publicUrl || mediaData.handle)
      ) {
        headerComponent.previewUrl = mediaData.publicUrl;
        headerComponent.example = {
          header_handle: [mediaData.handle || mediaData.image],
        };
      } else if (broadcastType === 'text' && headerText) {
        headerComponent.text = headerText;
      }

      components.push(headerComponent);
    }

    if (bodyText && bodyText.trim()) {
      components.push({
        type: 'BODY',
        text: bodyText,
      });
    }

    if (footerText) {
      components.push({
        type: 'FOOTER',
        text: footerText,
      });
    }

    if (!isAuthCategory && buttons.length > 0) {
      const validButtons = buttons.filter((button) => button.text.trim());
      if (validButtons.length > 0) {
        components.push({
          type: 'BUTTONS',
          buttons: validButtons,
        });
      }
    }

    if (isAuthCategory && copyButtonText && copyButtonText.trim()) {
      components.push({
        type: 'BUTTONS',
        buttons: [
          {
            type: 'otp',
            otp_type: 'copy_code',
            text: copyButtonText.trim(),
          },
        ],
      });
    }

    return {
      ...template,
      components,
    };
  };

  const getSelectedLanguageName = () => {
    const selectedLang = languages.find(
      (lang) => lang.code === template.language
    );
    return selectedLang ? selectedLang.name : template.language;
  };

  return (
    <div className="flex h-screen bg-gray-50">
      <VariableContentModal
        isOpen={variableModal.isOpen}
        onClose={() =>
          setVariableModal({
            isOpen: false,
            variableName: '',
            currentContent: '',
          })
        }
        onSave={saveVariableContent}
        variableName={variableModal.variableName}
        currentContent={variableModal.currentContent}
      />

      <div className="flex-1 flex flex-col">
        <div className="bg-white border-b border-gray-200 px-6 py-4 flex-shrink-0">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Button variant="ghost" onClick={onBack} size="sm">
                <ArrowLeft className="w-4 h-4" />
              </Button>
              <div>
                <h1 className="text-xl font-semibold text-gray-900">
                  New Template
                </h1>
              </div>
            </div>
            <Button
              className="bg-green-600 hover:bg-green-700"
              onClick={handleSaveTemplate}
              disabled={templatesLoading}
            >
              {templatesLoading ? (
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              ) : (
                <Save className="w-4 h-4 mr-2" />
              )}
              {templatesLoading ? 'Saving...' : 'Save Template'}
            </Button>
          </div>
        </div>

        <div className="flex flex-1 min-h-0">
          {warningState.show && (
            <div className="fixed top-20 left-1/2 transform -translate-x-1/2 z-50 max-w-lg w-full mx-4">
              <WarningComponent
                type={warningState.type}
                title={warningState.title}
                message={warningState.message}
                description={warningState.description}
                actions={warningState.actions}
                dismissible
                onClose={() =>
                  setWarningState((prev) => ({ ...prev, show: false }))
                }
                size="md"
                className="shadow-lg"
              />
            </div>
          )}

          {lastError && (
            <div className="fixed top-20 left-1/2 transform -translate-x-1/2 z-50 max-w-lg w-full mx-4">
              <WarningComponent
                type="error"
                title={lastError.error_user_title || 'Template Creation Failed'}
                message={
                  userFriendlyError ||
                  'An error occurred while creating the template'
                }
                actions={[
                  {
                    label: 'Dismiss',
                    onClick: () => dispatch(clearError()),
                    variant: 'outline',
                  },
                ]}
                dismissible
                onClose={() => dispatch(clearError())}
                size="md"
                className="shadow-lg"
              />
            </div>
          )}

          {showSuccess && (
            <div className="fixed top-20 left-1/2 transform -translate-x-1/2 z-50 max-w-lg w-full mx-4">
              <WarningComponent
                type="success"
                title="Template Created Successfully!"
                message="Your WhatsApp template has been submitted for approval."
                description="You'll receive a notification once it's approved by WhatsApp."
                actions={[
                  {
                    label: 'Create Another',
                    onClick: () => setShowSuccess(false),
                    variant: 'outline',
                  },
                ]}
                dismissible
                onClose={() => setShowSuccess(false)}
                size="md"
                className="shadow-lg"
              />
            </div>
          )}

          <div className="flex-1 overflow-y-auto scrollbar-hide">
            <div className="p-6">
              <div className="max-w-4xl mx-auto space-y-6 pb-8">
                <div className="bg-white rounded-lg p-6 space-y-8">
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="templateName">Template Name *</Label>
                        <Input
                          id="templateName"
                          value={template.name}
                          onChange={(e) =>
                            setTemplate({ ...template, name: e.target.value })
                          }
                          placeholder="e.g., welcome_message"
                          required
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
                            <SelectValue>
                              {languagesLoading
                                ? 'Loading...'
                                : getSelectedLanguageName()}
                            </SelectValue>
                          </SelectTrigger>
                          <SelectContent>
                            {languages.map((language) => (
                              <SelectItem
                                key={language.id}
                                value={language.code}
                              >
                                {language.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                  </div>

                  {template.category === 'MARKETING' && (
                    <div className="space-y-4">
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900">
                          Template Type
                        </h3>
                        <p className="text-sm text-muted-foreground">
                          Choose the type of template you want to create
                        </p>
                      </div>

                      <div className="flex flex-wrap gap-3">
                        <Button
                          type="button"
                          variant={
                            templateType === 'standard' ? 'default' : 'outline'
                          }
                          onClick={() => setTemplateType('standard')}
                          className={`h-12 px-4 ${
                            templateType === 'standard'
                              ? 'bg-primary text-primary-foreground'
                              : 'hover:bg-gray-50'
                          }`}
                        >
                          <div className="flex items-center gap-2">
                            <MessageSquare className="w-4 h-4" />
                            <span className="text-sm">Standard</span>
                          </div>
                        </Button>

                        <Button
                          type="button"
                          variant={
                            templateType === 'carousel' ? 'default' : 'outline'
                          }
                          onClick={() => setTemplateType('carousel')}
                          className={`h-12 px-4 ${
                            templateType === 'carousel'
                              ? 'bg-primary text-primary-foreground'
                              : 'hover:bg-gray-50'
                          }`}
                        >
                          <div className="flex items-center gap-2">
                            <div className="w-4 h-4 flex items-center justify-center">
                              <div className="grid grid-cols-2 gap-0.5">
                                <div className="w-1 h-1 bg-current rounded-xs"></div>
                                <div className="w-1 h-1 bg-current rounded-xs"></div>
                                <div className="w-1 h-1 bg-current rounded-xs"></div>
                                <div className="w-1 h-1 bg-current rounded-xs"></div>
                              </div>
                            </div>
                            <span className="text-sm">Carousel</span>
                          </div>
                        </Button>
                      </div>
                    </div>
                  )}

                  {templateType === 'carousel' &&
                    template.category === 'MARKETING' && (
                      <div className="space-y-4">
                        <div>
                          <h3 className="text-lg font-semibold text-gray-900">
                            Carousel cards ({carouselCards.length}/5)
                          </h3>
                          <p className="text-sm text-muted-foreground">
                            Display your products - create a carousel of images
                            & buttons for up to 5 cards.{' '}
                            <a
                              href="#"
                              className="text-blue-500 hover:underline"
                            >
                              Learn more
                            </a>
                          </p>
                        </div>

                        {/* Main carousel body text */}
                        <div className="space-y-4">
                          <div className="flex items-center justify-between">
                            <h4 className="font-medium text-gray-900">
                              Main Message
                            </h4>
                            <Button
                              variant="outline"
                              size="sm"
                              className="text-green-600 border-green-200 hover:bg-green-50"
                              onClick={insertVariableAtCursor}
                            >
                              <Plus className="w-4 h-4 mr-1" />
                              Add Variable {`{{${nextVariableNumber}}}`}
                            </Button>
                          </div>

                          <div className="space-y-2">
                            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg border">
                              <div className="flex items-center space-x-1">
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  className="h-8 w-8 p-0"
                                  onClick={() => applyWhatsAppFormatting('*')}
                                  title="Bold"
                                >
                                  <Bold className="w-4 h-4" />
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  className="h-8 w-8 p-0"
                                  onClick={() => applyWhatsAppFormatting('_')}
                                  title="Italic"
                                >
                                  <Italic className="w-4 h-4" />
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  className="h-8 w-8 p-0"
                                  onClick={() => applyWhatsAppFormatting('~')}
                                  title="Strikethrough"
                                >
                                  <Strikethrough className="w-4 h-4" />
                                </Button>
                              </div>
                              <Badge variant="outline" className="text-xs">
                                {bodyText.length}/1024
                              </Badge>
                            </div>

                            <Textarea
                              ref={bodyTextareaRef}
                              value={bodyText}
                              onChange={(e) => setBodyText(e.target.value)}
                              placeholder="Rare succulents for sale! {{1}}, add these unique plants to your collection..."
                              className="min-h-[100px] resize-none font-mono"
                              maxLength={1024}
                            />
                          </div>
                        </div>

                        {/* Show sample carousel cards toggle */}
                        <div className="flex items-center space-x-2">
                          <div className="relative inline-flex h-6 w-11 items-center rounded-full bg-gray-200 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2">
                            <span className="sr-only">
                              Show sample carousel cards
                            </span>
                            <span className="inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform translate-x-1" />
                          </div>
                          <span className="text-sm text-gray-600">
                            Show sample carousel cards
                          </span>
                        </div>

                        {/* Carousel cards grid */}
                        <div className="grid grid-cols-4 gap-4 mb-6">
                          {carouselCards.map((card, index) => {
                            const cardMediaState =
                              carouselMediaUploads[card.id] || {};
                            const isSelected = selectedCardIndex === index;

                            return (
                              <div
                                key={card.id}
                                className={`relative border-2 rounded-lg p-4 bg-white cursor-pointer transition-all ${
                                  isSelected
                                    ? 'border-green-500 bg-green-50'
                                    : 'border-gray-200 hover:border-gray-300'
                                }`}
                                onClick={() => setSelectedCardIndex(index)}
                              >
                                <div className="absolute top-2 right-2">
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      removeCarouselCard(card.id);
                                      if (
                                        selectedCardIndex >=
                                        carouselCards.length - 1
                                      ) {
                                        setSelectedCardIndex(
                                          Math.max(0, carouselCards.length - 2)
                                        );
                                      }
                                    }}
                                    className="w-6 h-6 bg-gray-100 rounded-full flex items-center justify-center hover:bg-gray-200"
                                  >
                                    <X className="w-4 h-4 text-gray-600" />
                                  </button>
                                </div>

                                {/* Card preview */}
                                <div className="aspect-square bg-gray-100 rounded mb-2 flex items-center justify-center">
                                  {cardMediaState.publicUrl ? (
                                    card.headerType === 'image' ? (
                                      <img
                                        src={cardMediaState.publicUrl}
                                        alt="Card preview"
                                        className="w-full h-full object-cover rounded"
                                      />
                                    ) : (
                                      <video
                                        src={cardMediaState.publicUrl}
                                        className="w-full h-full object-cover rounded"
                                      />
                                    )
                                  ) : (
                                    <div className="w-8 h-8 bg-gray-300 rounded flex items-center justify-center">
                                      <Upload className="w-4 h-4 text-gray-600" />
                                    </div>
                                  )}
                                </div>

                                {/* Edit icon for selected card */}
                                {isSelected && (
                                  <div className="absolute bottom-2 left-2">
                                    <div className="w-6 h-6 bg-black bg-opacity-50 rounded-full flex items-center justify-center">
                                      <Edit className="w-3 h-3 text-white" />
                                    </div>
                                  </div>
                                )}
                              </div>
                            );
                          })}

                          {/* Add card button */}
                          {carouselCards.length < 5 && (
                            <button
                              onClick={() => {
                                addCarouselCard();
                                setSelectedCardIndex(carouselCards.length); // Select the new card
                              }}
                              className="border-2 border-dashed border-blue-400 rounded-lg p-4 bg-blue-50 hover:bg-blue-100 transition-colors flex flex-col items-center justify-center aspect-square"
                            >
                              <Plus className="w-8 h-8 text-blue-500 mb-2" />
                              <span className="text-xs text-blue-600">
                                Add card
                              </span>
                            </button>
                          )}
                        </div>

                        {/* Selected card editor */}
                        {carouselCards.length > 0 &&
                          carouselCards[selectedCardIndex] && (
                            <Card className="p-6">
                              <div className="flex items-center justify-between mb-4">
                                <div className="flex items-center space-x-2">
                                  <Edit className="w-4 h-4 text-gray-600" />
                                  <h4 className="font-medium text-gray-900">
                                    Edit card content - Card{' '}
                                    {selectedCardIndex + 1}
                                  </h4>
                                </div>
                                <div className="flex space-x-2">
                                  <Button variant="ghost" size="sm">
                                    <Copy className="w-4 h-4" />
                                  </Button>
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => {
                                      removeCarouselCard(
                                        carouselCards[selectedCardIndex].id
                                      );
                                      if (
                                        selectedCardIndex >=
                                        carouselCards.length - 1
                                      ) {
                                        setSelectedCardIndex(
                                          Math.max(0, carouselCards.length - 2)
                                        );
                                      }
                                    }}
                                  >
                                    <Trash2 className="w-4 h-4" />
                                  </Button>
                                </div>
                              </div>

                              {/* Media Section */}
                              <div className="space-y-4 mb-6">
                                <div>
                                  <h5 className="font-medium text-gray-900 mb-2">
                                    Media
                                  </h5>
                                  <p className="text-sm text-gray-600 mb-3">
                                    Upload either an image or video
                                  </p>
                                </div>

                                <RadioGroup
                                  value={
                                    carouselCards[selectedCardIndex]
                                      ?.headerType || 'image'
                                  }
                                  onValueChange={(value) =>
                                    updateCarouselCard(
                                      carouselCards[selectedCardIndex]?.id,
                                      'headerType',
                                      value as 'image' | 'video'
                                    )
                                  }
                                  className="flex gap-6"
                                >
                                  <div className="flex items-center space-x-2">
                                    <RadioGroupItem value="image" id="image" />
                                    <Label
                                      htmlFor="image"
                                      className="cursor-pointer"
                                    >
                                      Image
                                    </Label>
                                  </div>
                                  <div className="flex items-center space-x-2">
                                    <RadioGroupItem value="video" id="video" />
                                    <Label
                                      htmlFor="video"
                                      className="cursor-pointer"
                                    >
                                      Video
                                    </Label>
                                  </div>
                                </RadioGroup>

                                {/* Upload area with preview - matching standard template style */}
                                <div className="space-y-3">
                                  <p className="text-sm text-blue-600">
                                    {carouselCards[selectedCardIndex]
                                      ?.headerType === 'image'
                                      ? '(Supported: .jpeg, .png)'
                                      : '(Supported: .mp4, .3gp)'}
                                  </p>

                                  <div className="border-2 border-dashed border-gray-300 rounded-lg p-4">
                                    <div className="text-center">
                                      <Button
                                        variant="outline"
                                        onClick={() => {
                                          const input =
                                            document.createElement('input');
                                          input.type = 'file';
                                          input.accept =
                                            carouselCards[selectedCardIndex]
                                              ?.headerType === 'image'
                                              ? 'image/*'
                                              : 'video/*';
                                          input.onchange = (e) =>
                                            handleCarouselFileUpload(
                                              e as any,
                                              carouselCards[selectedCardIndex]
                                                ?.id
                                            );
                                          input.click();
                                        }}
                                        className="border-green-500 text-green-600 hover:bg-green-50"
                                        disabled={
                                          carouselMediaUploads[
                                            carouselCards[selectedCardIndex]?.id
                                          ]?.loading
                                        }
                                      >
                                        {carouselMediaUploads[
                                          carouselCards[selectedCardIndex]?.id
                                        ]?.loading ? (
                                          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                        ) : (
                                          <Upload className="w-4 h-4 mr-2" />
                                        )}
                                        {carouselMediaUploads[
                                          carouselCards[selectedCardIndex]?.id
                                        ]?.loading
                                          ? 'Uploading...'
                                          : `Upload ${carouselCards[selectedCardIndex]?.headerType}`}
                                      </Button>
                                    </div>

                                    {/* Loading state */}
                                    {carouselMediaUploads[
                                      carouselCards[selectedCardIndex]?.id
                                    ]?.loading && (
                                      <div className="mt-4 p-2 bg-blue-50 border border-blue-200 rounded-md">
                                        <div className="flex items-center space-x-2">
                                          <Loader2 className="w-4 h-4 animate-spin text-blue-500" />
                                          <span className="text-sm text-blue-700">
                                            Uploading{' '}
                                            {
                                              carouselCards[selectedCardIndex]
                                                ?.headerType
                                            }
                                            ...
                                          </span>
                                        </div>
                                      </div>
                                    )}

                                    {/* Success state with preview - matching standard template */}
                                    {!carouselMediaUploads[
                                      carouselCards[selectedCardIndex]?.id
                                    ]?.loading &&
                                      carouselMediaUploads[
                                        carouselCards[selectedCardIndex]?.id
                                      ]?.publicUrl && (
                                        <div className="mt-4 p-2 bg-green-50 border border-green-200 rounded-md">
                                          <div className="flex items-center justify-between">
                                            <div className="flex items-center space-x-2">
                                              <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                                              <span className="text-sm text-green-700">
                                                File uploaded successfully
                                              </span>
                                            </div>
                                            <Button
                                              variant="ghost"
                                              size="sm"
                                              onClick={() => {
                                                updateCarouselCard(
                                                  carouselCards[
                                                    selectedCardIndex
                                                  ]?.id,
                                                  'headerMedia',
                                                  null
                                                );
                                                setCarouselMediaUploads(
                                                  (prev) => {
                                                    const newState = {
                                                      ...prev,
                                                    };
                                                    delete newState[
                                                      carouselCards[
                                                        selectedCardIndex
                                                      ]?.id
                                                    ];
                                                    return newState;
                                                  }
                                                );
                                              }}
                                              className="text-red-500 hover:text-red-700"
                                            >
                                              <X className="w-4 h-4" />
                                            </Button>
                                          </div>

                                          {/* Image preview */}
                                          {carouselCards[selectedCardIndex]
                                            ?.headerType === 'image' &&
                                            carouselMediaUploads[
                                              carouselCards[selectedCardIndex]
                                                ?.id
                                            ]?.publicUrl && (
                                              <img
                                                src={
                                                  carouselMediaUploads[
                                                    carouselCards[
                                                      selectedCardIndex
                                                    ]?.id
                                                  ]?.publicUrl
                                                }
                                                alt="Preview"
                                                className="mt-2 max-h-32 rounded border"
                                              />
                                            )}

                                          {/* Video preview */}
                                          {carouselCards[selectedCardIndex]
                                            ?.headerType === 'video' &&
                                            carouselMediaUploads[
                                              carouselCards[selectedCardIndex]
                                                ?.id
                                            ]?.publicUrl && (
                                              <video
                                                src={
                                                  carouselMediaUploads[
                                                    carouselCards[
                                                      selectedCardIndex
                                                    ]?.id
                                                  ]?.publicUrl
                                                }
                                                className="mt-2 max-h-32 rounded border"
                                                controls
                                              />
                                            )}

                                          {/* File info */}
                                          {carouselMediaUploads[
                                            carouselCards[selectedCardIndex]?.id
                                          ]?.filename && (
                                            <p className="text-xs text-muted-foreground mt-1">
                                              {
                                                carouselMediaUploads[
                                                  carouselCards[
                                                    selectedCardIndex
                                                  ]?.id
                                                ]?.filename
                                              }
                                            </p>
                                          )}
                                        </div>
                                      )}

                                    {/* Error state */}
                                    {!carouselMediaUploads[
                                      carouselCards[selectedCardIndex]?.id
                                    ]?.loading &&
                                      carouselMediaUploads[
                                        carouselCards[selectedCardIndex]?.id
                                      ]?.error && (
                                        <div className="mt-4 p-2 bg-red-50 border border-red-200 rounded-md">
                                          <div className="flex items-center space-x-2">
                                            <div className="w-2 h-2 bg-red-500 rounded-full"></div>
                                            <span className="text-sm text-red-700">
                                              Upload failed:{' '}
                                              {
                                                carouselMediaUploads[
                                                  carouselCards[
                                                    selectedCardIndex
                                                  ]?.id
                                                ]?.error
                                              }
                                            </span>
                                          </div>
                                        </div>
                                      )}
                                  </div>
                                </div>
                              </div>

                              {/* Card Content Section */}
                              <div className="space-y-4">
                                <div>
                                  <h5 className="font-medium text-gray-900 mb-2">
                                    Card content
                                  </h5>
                                  <p className="text-sm text-gray-600 mb-3">
                                    Input a minimum of 1 card content and button
                                  </p>
                                </div>

                                {/* Individual card body text with formatting toolbar */}
                                <div className="space-y-2">
                                  <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg border">
                                    <div className="flex items-center space-x-1">
                                      <Button
                                        variant="ghost"
                                        size="sm"
                                        className="h-8 w-8 p-0"
                                        onClick={() =>
                                          applyCarouselFormatting(
                                            '*',
                                            carouselCards[selectedCardIndex]?.id
                                          )
                                        }
                                        title="Bold"
                                      >
                                        <Bold className="w-4 h-4" />
                                      </Button>
                                      <Button
                                        variant="ghost"
                                        size="sm"
                                        className="h-8 w-8 p-0"
                                        onClick={() =>
                                          applyCarouselFormatting(
                                            '_',
                                            carouselCards[selectedCardIndex]?.id
                                          )
                                        }
                                        title="Italic"
                                      >
                                        <Italic className="w-4 h-4" />
                                      </Button>
                                      <Button
                                        variant="ghost"
                                        size="sm"
                                        className="h-8 w-8 p-0"
                                        onClick={() =>
                                          applyCarouselFormatting(
                                            '~',
                                            carouselCards[selectedCardIndex]?.id
                                          )
                                        }
                                        title="Strikethrough"
                                      >
                                        <Strikethrough className="w-4 h-4" />
                                      </Button>
                                    </div>
                                    <Badge
                                      variant="outline"
                                      className="text-xs"
                                    >
                                      {carouselCards[selectedCardIndex]
                                        ?.bodyText?.length || 0}
                                      /160
                                    </Badge>
                                  </div>

                                  <Textarea
                                    value={
                                      carouselCards[selectedCardIndex]
                                        ?.bodyText || ''
                                    }
                                    onChange={(e) =>
                                      updateCarouselCard(
                                        carouselCards[selectedCardIndex]?.id,
                                        'bodyText',
                                        e.target.value
                                      )
                                    }
                                    placeholder="Add a touch of elegance to your collection with the beautiful Aloe Blue Elf succulent..."
                                    className="min-h-[100px] resize-none font-mono"
                                    maxLength={160}
                                  />
                                </div>
                              </div>

                              {/* Buttons Section */}
                              <div className="space-y-4 mt-6">
                                <div>
                                  <h5 className="font-medium text-gray-900 mb-2">
                                    Buttons
                                  </h5>
                                  <p className="text-sm text-gray-600 mb-3">
                                    Button type must be the same across all
                                    carousel cards.
                                  </p>
                                </div>

                                {carouselCards[selectedCardIndex]?.buttons?.map(
                                  (button, index) => (
                                    <div className="flex items-center space-x-3">
                                      <Select
                                        value={button.type}
                                        onValueChange={(
                                          value: TemplateButton['type']
                                        ) =>
                                          updateCarouselButton(
                                            carouselCards[selectedCardIndex]
                                              ?.id,
                                            button.id,
                                            'type',
                                            value
                                          )
                                        }
                                      >
                                        <SelectTrigger className="w-40">
                                          <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                          <SelectItem value="URL">
                                            Visit Website
                                          </SelectItem>
                                          <SelectItem value="PHONE_NUMBER">
                                            Call Phone
                                          </SelectItem>
                                          <SelectItem value="QUICK_REPLY">
                                            Quick Reply
                                          </SelectItem>
                                        </SelectContent>
                                      </Select>

                                      <Input
                                        placeholder="Button Text"
                                        value={button.text}
                                        onChange={(e) =>
                                          updateCarouselButton(
                                            carouselCards[selectedCardIndex]
                                              ?.id,
                                            button.id,
                                            'text',
                                            e.target.value
                                          )
                                        }
                                        className="flex-1"
                                        maxLength={25}
                                      />

                                      {/* ADD THIS PHONE NUMBER INPUT */}
                                      {button.type === 'PHONE_NUMBER' && (
                                        <Input
                                          placeholder="+917828855579"
                                          value={button.phone_number || ''}
                                          onChange={(e) =>
                                            updateCarouselButton(
                                              carouselCards[selectedCardIndex]
                                                ?.id,
                                              button.id,
                                              'phone_number',
                                              e.target.value
                                            )
                                          }
                                          className="flex-1"
                                        />
                                      )}

                                      {/* ADD THIS URL INPUT */}
                                      {button.type === 'URL' && (
                                        <Input
                                          placeholder="https://example.com"
                                          value={button.url || ''}
                                          onChange={(e) =>
                                            updateCarouselButton(
                                              carouselCards[selectedCardIndex]
                                                ?.id,
                                              button.id,
                                              'url',
                                              e.target.value
                                            )
                                          }
                                          className="flex-1"
                                        />
                                      )}

                                      <Button
                                        variant="ghost"
                                        size="sm"
                                        onClick={() =>
                                          removeCarouselButton(
                                            carouselCards[selectedCardIndex]
                                              ?.id,
                                            button.id
                                          )
                                        }
                                        className="text-red-500 hover:text-red-700"
                                      >
                                        <Trash2 className="w-4 h-4" />
                                      </Button>
                                    </div>
                                  )
                                )}

                                {(!carouselCards[selectedCardIndex]?.buttons ||
                                  carouselCards[selectedCardIndex].buttons
                                    .length < 3) && (
                                  <Button
                                    variant="outline"
                                    className="w-full border-dashed"
                                    onClick={() =>
                                      addCarouselButton(
                                        carouselCards[selectedCardIndex]?.id,
                                        'URL'
                                      )
                                    }
                                  >
                                    <Plus className="w-4 h-4 mr-2" />
                                    Add Button
                                  </Button>
                                )}
                              </div>
                            </Card>
                          )}
                      </div>
                    )}

                  {templateType !== 'carousel' && (
                    <>
                      {!isAuthCategory && (
                        <div className="space-y-4">
                          <div>
                            <h3 className="text-lg font-semibold text-gray-900 flex items-center">
                              Header
                              <Badge variant="secondary" className="ml-2">
                                Optional
                              </Badge>
                            </h3>
                            <p className="text-sm text-muted-foreground">
                              Add media or text to make your message stand out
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
                                <Label
                                  htmlFor={value}
                                  className="cursor-pointer"
                                >
                                  {label}
                                </Label>
                              </div>
                            ))}
                          </RadioGroup>

                          {broadcastType === 'text' && (
                            <div className="space-y-3">
                              <Input
                                placeholder="Enter header text"
                                value={headerText}
                                onChange={(e) => setHeaderText(e.target.value)}
                                maxLength={60}
                              />
                              <p className="text-xs text-muted-foreground">
                                Max 60 characters
                              </p>
                            </div>
                          )}

                          {(broadcastType === 'image' ||
                            broadcastType === 'video' ||
                            broadcastType === 'document') && (
                            <div className="space-y-3">
                              <p className="text-sm text-blue-600">
                                {broadcastType === 'image' &&
                                  '(Supported: .jpeg, .png)'}
                                {broadcastType === 'video' &&
                                  '(Supported: .mp4, .3gp)'}
                                {broadcastType === 'document' &&
                                  '(Supported: .pdf, .doc, .docx)'}
                              </p>

                              <div className="border-2 border-dashed border-gray-300 rounded-lg p-4">
                                <div className="text-center">
                                  <Button
                                    variant="outline"
                                    onClick={() =>
                                      fileInputRef.current?.click()
                                    }
                                    className="border-green-500 text-green-600 hover:bg-green-50"
                                    disabled={mediaData.loading}
                                  >
                                    {mediaData.loading ? (
                                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                    ) : (
                                      <Upload className="w-4 h-4 mr-2" />
                                    )}
                                    {mediaData.loading
                                      ? 'Uploading...'
                                      : `Upload ${broadcastType}`}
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

                                {mediaData.publicUrl && (
                                  <div className="mt-4 p-2 bg-green-50 border border-green-200 rounded-md">
                                    <div className="flex items-center justify-between">
                                      <div className="flex items-center space-x-2">
                                        <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                                        <span className="text-sm text-green-700">
                                          File uploaded successfully
                                        </span>
                                      </div>
                                      <Button
                                        variant="ghost"
                                        size="sm"
                                        onClick={() => dispatch(clearMedia())}
                                        className="text-red-500 hover:text-red-700"
                                      >
                                        <X className="w-4 h-4" />
                                      </Button>
                                    </div>
                                    {broadcastType === 'image' && (
                                      <img
                                        src={mediaData.publicUrl}
                                        alt="Preview"
                                        className="mt-2 max-h-32 rounded border"
                                      />
                                    )}
                                  </div>
                                )}
                              </div>
                            </div>
                          )}
                        </div>
                      )}

                      <div className="space-y-4">
                        <div className="flex items-center justify-between">
                          <h3 className="text-lg font-semibold text-gray-900">
                            Body *
                          </h3>
                          {!isAuthCategory && (
                            <Button
                              variant="outline"
                              size="sm"
                              className="text-green-600 border-green-200 hover:bg-green-50"
                              onClick={insertVariableAtCursor}
                            >
                              <Plus className="w-4 h-4 mr-1" />
                              Add Variable {`{{${nextVariableNumber}}}`}
                            </Button>
                          )}
                        </div>

                        {isAuthCategory ? (
                          <div className="space-y-4">
                            <p className="text-sm text-muted-foreground">
                              Content for authentication message templates can't
                              be edited. You can add/remove additional content
                              from the option below
                            </p>

                            <div className="space-y-2">
                              <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg border border-border/50">
                                <div className="flex items-center space-x-1">
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    className="h-8 w-8 p-0 hover:bg-accent"
                                    onClick={() => applyWhatsAppFormatting('*')}
                                    title="Bold (*text*)"
                                  >
                                    <Bold className="w-4 h-4" />
                                  </Button>

                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    className="h-8 w-8 p-0 hover:bg-accent"
                                    onClick={() => applyWhatsAppFormatting('_')}
                                    title="Italic (_text_)"
                                  >
                                    <Italic className="w-4 h-4" />
                                  </Button>

                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    className="h-8 w-8 p-0 hover:bg-accent"
                                    onClick={() => applyWhatsAppFormatting('~')}
                                    title="Strikethrough (~text~)"
                                  >
                                    <Strikethrough className="w-4 h-4" />
                                  </Button>

                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    className="h-8 w-8 p-0 hover:bg-accent"
                                    onClick={() =>
                                      applyWhatsAppFormatting('```')
                                    }
                                    title="Monospace (```text```)"
                                  >
                                    <Code className="w-4 h-4" />
                                  </Button>
                                </div>

                                <Badge variant="outline" className="text-xs">
                                  {bodyText.length || 0}/1024
                                </Badge>
                              </div>

                              <Textarea
                                ref={bodyTextareaRef}
                                value={bodyText}
                                onChange={(e) => setBodyText(e.target.value)}
                                className="min-h-[120px] resize-none font-mono bg-gray-50"
                                maxLength={1024}
                                required
                                disabled
                              />
                            </div>

                            <div className="flex items-center space-x-2">
                              <Checkbox
                                id="addSecurityRecommendation"
                                checked={addSecurityRecommendation}
                                onCheckedChange={setAddSecurityRecommendation}
                              />
                              <Label
                                htmlFor="addSecurityRecommendation"
                                className="text-sm"
                              >
                                Add security recommendation
                              </Label>
                            </div>
                          </div>
                        ) : (
                          <div className="space-y-4">
                            <p className="text-sm text-muted-foreground">
                              Enter your message content with WhatsApp
                              formatting. Use{' '}
                              <code className="bg-muted px-1 rounded">
                                *bold*
                              </code>
                              ,{' '}
                              <code className="bg-muted px-1 rounded">
                                _italic_
                              </code>
                              ,{' '}
                              <code className="bg-muted px-1 rounded">
                                ~strikethrough~
                              </code>
                              , or{' '}
                              <code className="bg-muted px-1 rounded">
                                ```monospace```
                              </code>
                              .
                            </p>

                            <div className="space-y-2">
                              <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg border border-border/50">
                                <div className="flex items-center space-x-1">
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    className="h-8 w-8 p-0 hover:bg-accent"
                                    onClick={() => applyWhatsAppFormatting('*')}
                                    title="Bold (*text*)"
                                  >
                                    <Bold className="w-4 h-4" />
                                  </Button>

                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    className="h-8 w-8 p-0 hover:bg-accent"
                                    onClick={() => applyWhatsAppFormatting('_')}
                                    title="Italic (_text_)"
                                  >
                                    <Italic className="w-4 h-4" />
                                  </Button>

                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    className="h-8 w-8 p-0 hover:bg-accent"
                                    onClick={() => applyWhatsAppFormatting('~')}
                                    title="Strikethrough (~text~)"
                                  >
                                    <Strikethrough className="w-4 h-4" />
                                  </Button>

                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    className="h-8 w-8 p-0 hover:bg-accent"
                                    onClick={() =>
                                      applyWhatsAppFormatting('```')
                                    }
                                    title="Monospace (```text```)"
                                  >
                                    <Code className="w-4 h-4" />
                                  </Button>

                                  <div className="w-px h-6 bg-border mx-2"></div>

                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    className="h-8 w-8 p-0 hover:bg-accent"
                                    onClick={insertRandomEmoji}
                                    title="Insert Emoji"
                                  >
                                    <Smile className="w-4 h-4" />
                                  </Button>

                                  <div className="w-px h-6 bg-border mx-2"></div>

                                  <Button
                                    variant="outline"
                                    size="sm"
                                    className="text-primary border-primary/20 hover:bg-primary/10 h-8"
                                    onClick={insertVariableAtCursor}
                                    title={`Insert Variable {{${nextVariableNumber}}}`}
                                  >
                                    <Plus className="w-3 h-3 mr-1" />
                                    {`{{${nextVariableNumber}}}`}
                                  </Button>
                                </div>

                                <div className="flex items-center space-x-2">
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    className="h-8 px-2 hover:bg-accent"
                                    onClick={() => setShowPreview(!showPreview)}
                                    title={
                                      showPreview
                                        ? 'Hide Preview'
                                        : 'Show Preview'
                                    }
                                  >
                                    {showPreview ? (
                                      <EyeOff className="w-4 h-4" />
                                    ) : (
                                      <Eye className="w-4 h-4" />
                                    )}
                                  </Button>
                                  <Badge variant="outline" className="text-xs">
                                    {bodyText.length || 0}/1024
                                  </Badge>
                                </div>
                              </div>

                              <Textarea
                                ref={bodyTextareaRef}
                                value={bodyText}
                                onChange={(e) => setBodyText(e.target.value)}
                                placeholder="Enter your message body... Use *bold*, _italic_, ~strikethrough~, or ```monospace``` formatting"
                                className="min-h-[120px] resize-none font-mono"
                                maxLength={1024}
                                required
                              />
                            </div>

                            <div className="flex flex-wrap gap-2 text-xs text-muted-foreground">
                              <span className="bg-muted/50 px-2 py-1 rounded">
                                <strong>*bold*</strong>
                              </span>
                              <span className="bg-muted/50 px-2 py-1 rounded">
                                <em>_italic_</em>
                              </span>
                              <span className="bg-muted/50 px-2 py-1 rounded">
                                <del>~strikethrough~</del>
                              </span>
                              <span className="bg-muted/50 px-2 py-1 rounded font-mono">
                                ```monospace```
                              </span>
                            </div>

                            {showPreview && (
                              <div className="space-y-2">
                                <h4 className="text-sm font-medium text-foreground flex items-center gap-2">
                                  <Eye className="w-4 h-4" />
                                  WhatsApp Preview
                                </h4>
                                <div className="p-4 bg-gradient-to-br from-green-50 to-green-100 border border-green-200 rounded-lg">
                                  <div className="bg-white rounded-lg p-3 shadow-sm border border-green-200/50">
                                    <div className="text-sm leading-relaxed whitespace-pre-wrap">
                                      {renderWhatsAppPreview(bodyText)}
                                    </div>
                                  </div>
                                </div>
                              </div>
                            )}
                          </div>
                        )}
                      </div>

                      <div className="space-y-4">
                        <div>
                          <h3 className="text-lg font-semibold text-gray-900 flex items-center">
                            Footer
                            <Badge variant="secondary" className="ml-2">
                              Optional
                            </Badge>
                          </h3>
                          <p className="text-sm text-muted-foreground">
                            {isAuthCategory
                              ? 'Footers are great to add any disclaimers or to add a thoughtful PS'
                              : 'Add a short line of text to the bottom of your message template.'}
                          </p>
                        </div>

                        {isAuthCategory ? (
                          <div className="space-y-4">
                            <Input
                              value={footerText}
                              disabled
                              onChange={(e) => setFooterText(e.target.value)}
                              placeholder="Footer text (optional)"
                              maxLength={60}
                            />
                            <p className="text-xs text-muted-foreground">
                              {footerText.length}/60
                            </p>

                            <div className="flex items-center space-x-2">
                              <Checkbox
                                id="includeExpiryTime"
                                checked={includeExpiryTime}
                                onCheckedChange={setIncludeExpiryTime}
                              />
                              <Label
                                htmlFor="includeExpiryTime"
                                className="text-sm"
                              >
                                Include expiry time
                              </Label>
                            </div>

                            {includeExpiryTime && (
                              <div className="space-y-2">
                                <Label htmlFor="expirationTime">
                                  Expires in
                                </Label>
                                <div className="flex items-center space-x-2">
                                  <Input
                                    id="expirationTime"
                                    type="number"
                                    value={codeExpirationMinutes}
                                    onChange={(e) =>
                                      setCodeExpirationMinutes(
                                        parseInt(e.target.value) || 10
                                      )
                                    }
                                    className="w-20"
                                    min={1}
                                    max={90}
                                  />
                                  <span className="text-sm text-muted-foreground">
                                    minutes
                                  </span>
                                </div>
                              </div>
                            )}
                          </div>
                        ) : (
                          <div className="space-y-3">
                            <Input
                              value={footerText}
                              onChange={(e) => setFooterText(e.target.value)}
                              placeholder="Footer text (optional)"
                              maxLength={60}
                            />
                            <p className="text-xs text-muted-foreground">
                              Max 60 characters
                            </p>
                          </div>
                        )}
                      </div>

                      {isAuthCategory ? (
                        <div className="space-y-4">
                          <div>
                            <h3 className="text-lg font-semibold text-gray-900">
                              Buttons
                            </h3>
                            <p className="text-sm text-muted-foreground">
                              Add text here for users to easily copy the code.
                            </p>
                          </div>

                          <div className="space-y-3">
                            <Input
                              value={copyButtonText}
                              onChange={(e) =>
                                setCopyButtonText(e.target.value)
                              }
                              placeholder="Button Text"
                              maxLength={25}
                            />
                            <p className="text-xs text-muted-foreground">
                              {copyButtonText.length}/25
                            </p>
                          </div>
                        </div>
                      ) : (
                        <div className="space-y-4" data-section="buttons">
                          <div>
                            <h3 className="text-lg font-semibold text-gray-900 flex items-center">
                              Buttons
                              <Badge variant="secondary" className="ml-2">
                                Optional
                              </Badge>
                            </h3>
                            <p className="text-sm text-muted-foreground">
                              Add interactive buttons to your template. You can
                              add up to 10 buttons.
                            </p>
                          </div>

                          <div className="space-y-4">
                            {buttons.map((button) => (
                              <Card key={button.id} className="p-4">
                                <div className="flex items-start space-x-3">
                                  <Select
                                    value={button.type}
                                    onValueChange={(
                                      value: TemplateButton['type']
                                    ) => updateButton(button.id, 'type', value)}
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
                                      <div className="space-y-2">
                                        <Input
                                          placeholder="+917710955555"
                                          value={button.phone_number || ''}
                                          onChange={(e) =>
                                            updateButton(
                                              button.id,
                                              'phone_number',
                                              e.target.value
                                            )
                                          }
                                        />
                                        {button.phone_number &&
                                          (() => {
                                            const validation =
                                              validatePhoneNumber(
                                                button.phone_number
                                              );
                                            return !validation.isValid ? (
                                              <p className="text-xs text-red-500">
                                                {validation.error}
                                              </p>
                                            ) : (
                                              <p className="text-xs text-green-600">
                                                ✓ Valid phone number
                                              </p>
                                            );
                                          })()}
                                      </div>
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

                            {buttons.length < 10 && (
                              <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                                <Button
                                  variant="outline"
                                  className="border-dashed border-2 h-12"
                                  onClick={() => addButton('QUICK_REPLY')}
                                >
                                  <Plus className="w-4 h-4 mr-2" />
                                  Quick Reply
                                </Button>
                                <Button
                                  variant="outline"
                                  className="border-dashed border-2 h-12"
                                  onClick={() => addButton('PHONE_NUMBER')}
                                >
                                  <Plus className="w-4 h-4 mr-2" />
                                  Call Phone
                                </Button>
                                <Button
                                  variant="outline"
                                  className="border-dashed border-2 h-12"
                                  onClick={() => addButton('URL')}
                                >
                                  <Plus className="w-4 h-4 mr-2" />
                                  Visit Website
                                </Button>
                              </div>
                            )}
                          </div>
                        </div>
                      )}
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>

          <TemplatePreview
            template={buildTemplateForPreview()}
            variables={variables}
            loading={mediaData.loading}
            onRemoveVariable={removeVariable}
            onEditVariable={editVariable}
          />
        </div>
      </div>
    </div>
  );
}
