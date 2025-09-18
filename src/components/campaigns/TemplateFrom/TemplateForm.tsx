import React, { useEffect, useRef, useState } from "react";
import { useDispatch } from "react-redux";
import { ArrowLeft, Save } from "lucide-react";
import { Button } from "@/components/ui/button";

import VariableContentModal from "./VariableContentModel";
import TemplateDetailsSection from "./TemplateDetailsSection";
import TemplateTypeSelector from "./TemplateTypeSelector";
import CarouselCardsSection from "./CarouselCardsSection";
import StandardTemplateBodySection from "./StandardTemplateBodySection";
import ButtonsSection from "./ButtonsSection";


export interface TemplateButton {
  id: string;
  type: "QUICK_REPLY" | "PHONE_NUMBER" | "URL" | "otp";
  text: string;
  url?: string;
  phone_number?: string;
  otp_type?: "copy_code";
}

export interface CarouselCard {
  id: string;
  headerType: "image" | "video";
  headerMedia: any;
  bodyText: string;
  buttons: TemplateButton[];
}

export interface Template {
  name: string;
  category: string;
  language: string;
  components: any[];
}

export default function TemplateForm({ onBack = () => {} }: { onBack?: () => void }) {
  const dispatch = useDispatch();

  const [template, setTemplate] = useState<Template>({
    name: "",
    category: "MARKETING",
    language: "en",
    components: [],
  });
  const [bodyText, setBodyText] = useState("");
  const [templateType, setTemplateType] = useState<"standard" | "carousel">("standard");
  const [carouselCards, setCarouselCards] = useState<CarouselCard[]>([]);
  const [variableModal, setVariableModal] = useState({
    isOpen: false,
    variableName: "",
    currentContent: "",
  });
  const [variables, setVariables] = useState<Record<string, string>>({});
  const [showSuccess, setShowSuccess] = useState(false);

  const bodyTextareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    // placeholder for any dispatch logic
  }, [dispatch]);

  const insertVariableAtCursor = () => {
    const textarea = bodyTextareaRef.current;
    if (!textarea) return;

    const variableNumber = Object.keys(variables).length + 1;
    const variableText = `{{${variableNumber}}}`;
    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const before = bodyText.substring(0, start);
    const after = bodyText.substring(end);

    setBodyText(before + variableText + after);

    setTimeout(() => {
      const pos = start + variableText.length;
      textarea.setSelectionRange(pos, pos);
      textarea.focus();
    }, 0);

    setVariableModal({
      isOpen: true,
      variableName: variableNumber.toString(),
      currentContent: "",
    });
  };

  const saveVariableContent = (variableName: string, content: string) => {
    setVariables((prev) => ({ ...prev, [variableName]: content || variableName }));
  };

  const handleSaveTemplate = async () => {
    setShowSuccess(true);
    setTimeout(() => setShowSuccess(false), 2500);
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <VariableContentModal
        isOpen={variableModal.isOpen}
        onClose={() => setVariableModal({ isOpen: false, variableName: "", currentContent: "" })}
        onSave={saveVariableContent}
        variableName={variableModal.variableName}
        currentContent={variableModal.currentContent}
      />

      <header className="bg-white shadow-sm py-4 px-4 sm:px-6 lg:px-8 sticky top-0 z-20">
        <div className="max-w-4xl mx-auto flex items-center gap-4">
          <Button variant="ghost" onClick={onBack} size="sm">
            <ArrowLeft className="w-4 h-4" />
          </Button>
          <h1 className="text-lg font-semibold">New Template</h1>
          <div className="ml-auto">
            <Button className="bg-green-600 hover:bg-green-700" onClick={handleSaveTemplate}>
              <Save className="w-4 h-4 mr-2" /> Save Template
            </Button>
          </div>
        </div>
      </header>

      <main className="flex-1 overflow-auto py-6">
        <div className="max-w-4xl mx-auto px-4 space-y-6">
          <TemplateDetailsSection template={template} setTemplate={setTemplate} />
          <TemplateTypeSelector templateType={templateType} setTemplateType={setTemplateType} />

          {templateType === "carousel" ? (
            <CarouselCardsSection
              carouselCards={carouselCards}
              setCarouselCards={setCarouselCards}
              insertVariable={insertVariableAtCursor}
            />
          ) : (
            <StandardTemplateBodySection
              bodyText={bodyText}
              setBodyText={setBodyText}
              textareaRef={bodyTextareaRef}
              insertVariable={insertVariableAtCursor}
            />
          )}

          <ButtonsSection buttons={[]} onChange={() => {}} />

          <div className="bg-white rounded-lg p-4">
            <h3 className="text-sm font-medium">Preview</h3>
            <TemplatePreview template={{ ...template, components: [] }} />
          </div>
        </div>
      </main>

      {showSuccess && (
        <div className="fixed left-1/2 -translate-x-1/2 bottom-8 z-40">
          <div className="bg-green-50 border border-green-200 text-green-700 rounded-md px-4 py-2">
            Template saved ✅
          </div>
        </div>
      )}
    </div>
  );
}
