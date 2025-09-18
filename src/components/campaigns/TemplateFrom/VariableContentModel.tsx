import React, { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";

export default function VariableContentModal({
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
}) {
  const [content, setContent] = useState(currentContent || "");

  useEffect(() => setContent(currentContent || ""), [currentContent]);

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
            <Input id="content" value={content} onChange={(e) => setContent(e.target.value)} className="mt-2" />
          </div>
          <p className="text-sm text-muted-foreground">
            This content will be used in API example: {`{{${variableName}}}`} → {content || "content"}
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
}
