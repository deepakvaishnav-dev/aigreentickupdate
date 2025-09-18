export interface TemplateButton {
  id: string;
  type: 'QUICK_REPLY' | 'PHONE_NUMBER' | 'URL' | 'otp';
  text: string;
  url?: string;
  phone_number?: string;
  otp_type?: 'copy_code';
}

export interface CarouselCard {
  id: string;
  headerType: 'image' | 'video';
  headerMedia: {
    handle?: string;
    publicUrl?: string;
    filename?: string;
  } | null;
  bodyText: string;
  buttons: TemplateButton[];
}

export interface Template {
  name: string;
  category: string;
  language: string;
  components: TemplateComponent[];
}

export interface TemplateComponent {
  type: string;
  text?: string;
  format?: string;
  example?: {
    header_handle?: string[];
    body_text?: string[][];
  };
  add_security_recommendation?: boolean;
  code_expiration_minutes?: number;
  buttons?: TemplateButton[];
  cards?: CarouselCard[];
  previewUrl?: string;
  filename?: string;
}

export interface VariableModalState {
  isOpen: boolean;
  variableName: string;
  currentContent: string;
}

export interface WarningAction {
  label: string;
  onClick: () => void;
  variant?: string;
}

export type WarningType = 'error' | 'info' | 'success';
