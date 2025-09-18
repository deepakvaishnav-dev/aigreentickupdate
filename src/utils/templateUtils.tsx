import React from 'react';
import { VariableModalState } from '@/types/templateTypes';

export const cleanPhoneNumber = (phoneNumber: string): string => {
  return phoneNumber
    .replace(/[\u200E\u200F\u202A-\u202E\u2066\u2067\u2068\u2069]/g, '')
    .replace(/\s+/g, '')
    .replace(/[^\d+\-()]/g, '')
    .trim();
};

export const validatePhoneNumber = (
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

export const renderWhatsAppPreview = (text: string, variables: Record<string, string>): React.JSX.Element => {
  if (!text) {
    return (
      <span className="text-muted-foreground">
        Preview will appear here...
      </span>
    );
  }

  let formattedText = text.replace(/\{\{(\d+)\}\}/g, (match: string, num: string) => {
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

export const applyWhatsAppFormatting = (
  symbol: string,
  text: string,
  selectionStart: number,
  selectionEnd: number,
  setText: (text: string) => void,
  textareaRef: React.RefObject<HTMLTextAreaElement>
): void => {
  const textarea = textareaRef.current;
  if (!textarea) return;

  let formattedText;
  if (symbol === '```') {
    formattedText = `${symbol}text${symbol}`;
  } else {
    formattedText = `${symbol}text${symbol}`;
  }

  if (selectionStart !== selectionEnd) {
    const selectedText = text.substring(selectionStart, selectionEnd);
    if (symbol === '```') {
      formattedText = `${symbol}${selectedText}${symbol}`;
    } else {
      formattedText = `${symbol}${selectedText}${symbol}`;
    }
  }

  const beforeText = text.substring(0, selectionStart);
  const afterText = text.substring(selectionEnd);
  const newText = beforeText + formattedText + afterText;

  setText(newText);

  setTimeout(() => {
    const newCursorPos = selectionStart + formattedText.length;
    textarea.setSelectionRange(newCursorPos, newCursorPos);
    textarea.focus();
  }, 0);
};

export const insertVariableAtCursor = (
  text: string,
  selectionStart: number,
  selectionEnd: number,
  setText: (text: string) => void,
  textareaRef: React.RefObject<HTMLTextAreaElement>,
  nextVariableNumber: number,
  setNextVariableNumber: (num: number) => void,
  setVariableModal: (state: VariableModalState) => void,
  variables: Record<string, string>
): void => {
  const textarea = textareaRef.current;
  if (!textarea) return;

  const variableNumber = nextVariableNumber.toString();
  const variableText = `{{${variableNumber}}}`;

  const textBefore = text.substring(0, selectionStart);
  const textAfter = text.substring(selectionEnd);

  const newText = textBefore + variableText + textAfter;
  setText(newText);

  setTimeout(() => {
    const newCursorPosition = selectionStart + variableText.length;
    textarea.setSelectionRange(newCursorPosition, newCursorPosition);
    textarea.focus();
  }, 0);

  setVariableModal({
    isOpen: true,
    variableName: variableNumber,
    currentContent: variables[variableNumber] || variableNumber,
  });

  setNextVariableNumber(nextVariableNumber + 1);
};

export const insertRandomEmoji = (
  text: string,
  selectionStart: number,
  setText: (text: string) => void,
  textareaRef: React.RefObject<HTMLTextAreaElement>
): void => {
  const emojis = ['😊', '👍', '❤️', '🎉', '🔥', '💯', '✨', '🚀', '💪', '🙌'];
  const randomEmoji = emojis[Math.floor(Math.random() * emojis.length)];

  const textarea = textareaRef.current;
  if (!textarea) return;

  const beforeText = text.substring(0, selectionStart);
  const afterText = text.substring(selectionStart);
  const newText = beforeText + randomEmoji + afterText;

  setText(newText);

  setTimeout(() => {
    const newCursorPos = selectionStart + randomEmoji.length;
    textarea.setSelectionRange(newCursorPos, newCursorPos);
    textarea.focus();
  }, 0);
};
