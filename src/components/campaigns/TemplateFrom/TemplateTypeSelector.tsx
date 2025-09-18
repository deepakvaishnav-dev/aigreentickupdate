import React from "react";
import { Button } from "@/components/ui/button";

export default function TemplateTypeSelector({
  templateType,
  setTemplateType,
}: {
  templateType: string;
  setTemplateType: (t: any) => void;
}) {
  return (
    <div className="bg-white rounded-lg p-4 flex items-center justify-between">
      <div>
        <h3 className="text-sm font-medium">Template Type</h3>
        <p className="text-xs text-muted-foreground">Choose the type of template you want</p>
      </div>
      <div className="flex gap-2">
        <Button
          variant={templateType === "standard" ? "default" : "outline"}
          onClick={() => setTemplateType("standard")}
          className="h-10"
        >
          Standard
        </Button>
        <Button
          variant={templateType === "carousel" ? "default" : "outline"}
          onClick={() => setTemplateType("carousel")}
          className="h-10"
        >
          Carousel
        </Button>
      </div>
    </div>
  );
}
