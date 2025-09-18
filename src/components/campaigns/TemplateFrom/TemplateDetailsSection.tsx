import React from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";

export default function TemplateDetailsSection({ template, setTemplate }: { template: any; setTemplate: (t: any) => void }) {
  return (
    <div className="bg-white rounded-lg p-6">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div>
          <Label>Template Name *</Label>
          <Input value={template.name} onChange={(e) => setTemplate({ ...template, name: e.target.value })} placeholder="e.g., welcome_message" />
          <p className="text-xs text-gray-500 mt-1">Use lowercase letters, numbers, and underscores only</p>
        </div>

        <div>
          <Label>Category</Label>
          <Select value={template.category} onValueChange={(value: string) => setTemplate({ ...template, category: value })}>
            <SelectTrigger><SelectValue/></SelectTrigger>
            <SelectContent>
              <SelectItem value="MARKETING">MARKETING</SelectItem>
              <SelectItem value="UTILITY">UTILITY</SelectItem>
              <SelectItem value="AUTHENTICATION">AUTHENTICATION <Badge variant="secondary" className="ml-2">OTP</Badge></SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div>
          <Label>Language</Label>
          <Select value={template.language} onValueChange={(value: string) => setTemplate({ ...template, language: value })}>
            <SelectTrigger><SelectValue>{template.language}</SelectValue></SelectTrigger>
            <SelectContent>
              <SelectItem value="en">English</SelectItem>
              <SelectItem value="hi">Hindi</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
    </div>
  );
}
