import { useState, useCallback } from 'react';
import { Template, TemplateButton, CarouselCard, VariableModalState } from '@/types/templateTypes';

interface UseTemplateFormProps {
  initialTemplate?: Template;
  onSubmit?: (payload: Template) => Promise<void>;
}

export const useTemplateForm = ({ initialTemplate, onSubmit }: UseTemplateFormProps = {}) => {
  // Basic template state
  const [templateName, setTemplateName] = useState(initialTemplate?.name || '');
  const [category, setCategory] = useState(initialTemplate?.category || '');
  const [templateType, setTemplateType] = useState<'standard' | 'carousel' | 'authentication'>('standard');

  // Content state
  const [headerText, setHeaderText] = useState('');
  const [bodyText, setBodyText] = useState('');
  const [footerText, setFooterText] = useState('');
  const [buttons, setButtons] = useState<TemplateButton[]>([]);
  const [carouselCards, setCarouselCards] = useState<CarouselCard[]>([]);

  // Authentication specific
  const [securityRecommendation, setSecurityRecommendation] = useState(false);
  const [expirationMinutes, setExpirationMinutes] = useState(5);

  // Variables and formatting
  const [variables, setVariables] = useState<Record<string, string>>({});
  const [nextVariableNumber, setNextVariableNumber] = useState(1);
  const [variableModal, setVariableModal] = useState<VariableModalState>({
    isOpen: false,
    variableName: '',
    currentContent: '',
  });

  // UI state
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Validation
  const validateForm = useCallback(() => {
    const newErrors: Record<string, string> = {};

    if (!templateName.trim()) {
      newErrors.templateName = 'Template name is required';
    }

    if (!category) {
      newErrors.category = 'Category is required';
    }

    if (!bodyText.trim()) {
      newErrors.bodyText = 'Body text is required';
    }

    if (templateType === 'carousel' && carouselCards.length < 2) {
      newErrors.carousel = 'Carousel templates must have at least 2 cards';
    }

    if (templateType === 'authentication' && !securityRecommendation) {
      newErrors.security = 'Security recommendation is required for authentication templates';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }, [templateName, category, bodyText, templateType, carouselCards.length, securityRecommendation]);

  // Actions
  const handleSaveVariable = useCallback((variableName: string, content: string) => {
    setVariables(prev => ({
      ...prev,
      [variableName]: content,
    }));
  }, []);

  const addButton = useCallback((button: TemplateButton) => {
    setButtons(prev => [...prev, button]);
  }, []);

  const updateButton = useCallback((index: number, button: TemplateButton) => {
    setButtons(prev => prev.map((b, i) => i === index ? button : b));
  }, []);

  const removeButton = useCallback((index: number) => {
    setButtons(prev => prev.filter((_, i) => i !== index));
  }, []);

  const addCarouselCard = useCallback((card: CarouselCard) => {
    setCarouselCards(prev => [...prev, card]);
  }, []);

  const updateCarouselCard = useCallback((index: number, card: CarouselCard) => {
    setCarouselCards(prev => prev.map((c, i) => i === index ? card : c));
  }, []);

  const removeCarouselCard = useCallback((index: number) => {
    setCarouselCards(prev => prev.filter((_, i) => i !== index));
  }, []);

  const buildTemplatePayload = useCallback(() => {
    const components = [];

    // Header component
    if (headerText) {
      components.push({
        type: 'HEADER',
        text: headerText,
      });
    }

    // Body component
    components.push({
      type: 'BODY',
      text: bodyText,
    });

    // Footer component
    if (footerText) {
      components.push({
        type: 'FOOTER',
        text: footerText,
      });
    }

    // Buttons component
    if (buttons.length > 0) {
      components.push({
        type: 'BUTTONS',
        buttons: buttons,
      });
    }

    // Carousel cards
    if (templateType === 'carousel' && carouselCards.length > 0) {
      components.push({
        type: 'CAROUSEL',
        cards: carouselCards,
      });
    }

    return {
      name: templateName,
      category,
      language: 'en', // Default language
      components,
    };
  }, [templateName, category, headerText, bodyText, footerText, buttons, templateType, carouselCards]);

  const handleSubmit = useCallback(async () => {
    if (!validateForm()) return;

    setIsSubmitting(true);
    try {
      const payload = buildTemplatePayload();
      await onSubmit?.(payload);
    } catch (error) {
      console.error('Failed to save template:', error);
    } finally {
      setIsSubmitting(false);
    }
  }, [validateForm, buildTemplatePayload, onSubmit]);

  return {
    // State
    templateName,
    setTemplateName,
    category,
    setCategory,
    templateType,
    setTemplateType,
    headerText,
    setHeaderText,
    bodyText,
    setBodyText,
    footerText,
    setFooterText,
    buttons,
    carouselCards,
    securityRecommendation,
    setSecurityRecommendation,
    expirationMinutes,
    setExpirationMinutes,
    variables,
    nextVariableNumber,
    setNextVariableNumber,
    variableModal,
    setVariableModal,
    isSubmitting,
    errors,

    // Actions
    handleSaveVariable,
    addButton,
    updateButton,
    removeButton,
    addCarouselCard,
    updateCarouselCard,
    removeCarouselCard,
    handleSubmit,
    validateForm,
  };
};
