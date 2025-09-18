import React from "react";
import { Textarea } from "@/components/ui/textarea";

export default function StandardTemplateBodySection({
  bodyText,
  setBodyText,
  textareaRef,
  insertVariable,
}: any) {
  return (
    <div className="bg-white rounded-lg p-4">
      <div className="flex items-center justify-between mb-2">
        <h3 className="text-sm font-medium">Main Message</h3>
        <button onClick={insertVariable} className="text-sm text-green-600">
          Add Variable
        </button>
      </div>
      <Textarea
        ref={textareaRef}
        value={bodyText}
        onChange={(e: any) => setBodyText(e.target.value)}
        className="min-h-[120px] font-mono"
      />
      <p className="text-xs text-muted-foreground mt-2">{bodyText.length}/1024</p>
    </div>
  );
}
