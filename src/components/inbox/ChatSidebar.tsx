import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import {
  ChevronUp,
  ChevronDown,
  Edit3,
  Copy,
  Tag,
  StickyNote,
  X,
  Contact,
  Check,
  Plus,
} from 'lucide-react';

interface ContactInfo {
  name: string;
  phone: string;
  avatar: string;
  userName: string;
}

interface ContactAttribute {
  key: string;
  value: string;
}

interface ChatSidebarProps {
  selectedConversation: ContactInfo;
  chatNote: string;
  onChatNoteChange: (note: string) => void;
}

export default function ChatSidebar({
  selectedConversation,
  chatNote,
  onChatNoteChange,
}: ChatSidebarProps) {
  const [expandedSections, setExpandedSections] = useState({
    contactInfo: true,
    contactAttributes: true,
    tags: true,
    notes: true,
  });

  const [isEditingNote, setIsEditingNote] = useState(false);
  const [tempNote, setTempNote] = useState(chatNote);
  const [newTag, setNewTag] = useState('');
  const [tags, setTags] = useState<string[]>([]);

  const toggleSection = (section: keyof typeof expandedSections) => {
    setExpandedSections((prev) => ({
      ...prev,
      [section]: !prev[section],
    }));
  };

  const handleSaveNote = () => {
    onChatNoteChange(tempNote);
    setIsEditingNote(false);
  };

  const handleCancelNote = () => {
    setTempNote(chatNote);
    setIsEditingNote(false);
  };

  const handleAddTag = () => {
    if (newTag.trim() && !tags.includes(newTag.trim())) {
      setTags([...tags, newTag.trim()]);
      setNewTag('');
    }
  };

  const handleRemoveTag = (tagToRemove: string) => {
    setTags(tags.filter((tag) => tag !== tagToRemove));
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
  };

  const contactAttributes: ContactAttribute[] = [
    { key: 'name', value: selectedConversation.name },
  ];

  return (
    <div className="w-100 bg-white border-l border-gray-200 flex flex-col h-full">
      {/* Header with Avatar */}
      <div className="p-4 border-b border-gray-100">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-green-500 rounded-full flex items-center justify-center text-white font-bold text-lg">
            {selectedConversation.name.charAt(0)}
          </div>
          <div className="flex-1">
            <h3 className="font-semibold text-gray-900 text-lg">
              {selectedConversation.name}
            </h3>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto">
        {/* Contact Info Section */}
        <div className="border-b border-gray-100">
          <div
            className="flex items-center justify-between p-4 cursor-pointer hover:bg-gray-50"
            onClick={() => toggleSection('contactInfo')}
          >
            <div className="flex items-center space-x-2">
              <Contact className="text-gray-400 w-4 h-4" />
              <span className="font-medium text-gray-700">Contact info</span>
            </div>
            <div className="flex items-center space-x-2">
              <Edit3 className="w-4 h-4 text-gray-400 hover:text-gray-600 cursor-pointer" />
              {expandedSections.contactInfo ? (
                <ChevronUp className="w-4 h-4 text-gray-400" />
              ) : (
                <ChevronDown className="w-4 h-4 text-gray-400" />
              )}
            </div>
          </div>

          {expandedSections.contactInfo && (
            <div className="px-4 pb-4 space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-500">Phone Number</span>
                <div className="flex items-center space-x-2">
                  <span className="text-xs">🇮🇳</span>
                  <span className="text-sm text-gray-900">
                    {selectedConversation.phone}
                  </span>
                  <Copy
                    className="w-3 h-3 text-gray-400 hover:text-gray-600 cursor-pointer"
                    onClick={() => copyToClipboard(selectedConversation.phone)}
                  />
                </div>
              </div>

              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-500">User Name</span>
                <span className="text-sm text-gray-900">
                  {selectedConversation.userName || selectedConversation.phone}
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Contact Attributes Section */}
        <div className="border-b border-gray-100">
          <div
            className="flex items-center justify-between p-4 cursor-pointer hover:bg-gray-50"
            onClick={() => toggleSection('contactAttributes')}
          >
            <div className="flex items-center space-x-2">
            
              <Contact className="text-gray-400 w-4 h-4" />
              <span className="font-medium text-gray-700">
                Contact Attributes
              </span>
            </div>
            <div className="flex items-center space-x-2">
              <Edit3 className="w-4 h-4 text-gray-400 hover:text-gray-600 cursor-pointer" />
              {expandedSections.contactAttributes ? (
                <ChevronUp className="w-4 h-4 text-gray-400" />
              ) : (
                <ChevronDown className="w-4 h-4 text-gray-400" />
              )}
            </div>
          </div>

          {expandedSections.contactAttributes && (
            <div className="px-4 pb-4 space-y-3">
              {contactAttributes.map((attr, index) => (
                <div key={index} className="flex justify-between items-center">
                  <span className="text-sm text-gray-500">{attr.key}</span>
                  <div className="flex items-center space-x-2">
                    <span className="text-sm text-gray-900">{attr.value}</span>
                    <span className="text-lg">👑 ♨️</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Tags Section */}
        <div className="border-b border-gray-100">
          <div
            className="flex items-center justify-between p-4 cursor-pointer hover:bg-gray-50"
            onClick={() => toggleSection('tags')}
          >
            <div className="flex items-center space-x-2">
              <Tag className="w-4 h-4 text-gray-400" />
              <span className="font-medium text-gray-700">Tags</span>
            </div>
            {expandedSections.tags ? (
              <ChevronUp className="w-4 h-4 text-gray-400" />
            ) : (
              <ChevronDown className="w-4 h-4 text-gray-400" />
            )}
          </div>

          {expandedSections.tags && (
            <div className="px-4 pb-4">
              {/* Add Tag Input */}
              <div className="flex items-center space-x-2 mb-3">
                <Input
                  placeholder="Add a tag..."
                  value={newTag}
                  onChange={(e) => setNewTag(e.target.value)}
                  className="flex-1 h-8 text-sm"
                  onKeyPress={(e) => e.key === 'Enter' && handleAddTag()}
                />
                <Button
                  size="sm"
                  variant="outline"
                  onClick={handleAddTag}
                  className="h-8 px-2"
                >
                  <Plus className="w-3 h-3" />
                </Button>
              </div>

              {/* Tags List */}
              <div className="space-y-1">
                {tags.length === 0 ? (
                  <p className="text-sm text-gray-400 text-center py-2">
                    No tags added
                  </p>
                ) : (
                  tags.map((tag, index) => (
                    <div
                      key={index}
                      className="flex items-center justify-between p-2 bg-gray-50 rounded"
                    >
                      <span className="text-sm text-gray-700">{tag}</span>
                      <X
                        className="w-3 h-3 text-gray-400 hover:text-red-500 cursor-pointer"
                        onClick={() => handleRemoveTag(tag)}
                      />
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* Notes Section */}
        <div>
          <div
            className="flex items-center justify-between p-4 cursor-pointer hover:bg-gray-50"
            onClick={() => toggleSection('notes')}
          >
            <div className="flex items-center space-x-2">
              <StickyNote className="w-4 h-4 text-gray-400" />
              <span className="font-medium text-gray-700">Notes</span>
            </div>
            <div className="flex items-center space-x-2">
              <Button
                size="sm"
                variant="ghost"
                className="text-green-600 hover:text-green-700 h-6 px-2 text-xs"
                onClick={(e) => {
                  e.stopPropagation();
                  setIsEditingNote(true);
                }}
              >
                Add
              </Button>
              {expandedSections.notes ? (
                <ChevronUp className="w-4 h-4 text-gray-400" />
              ) : (
                <ChevronDown className="w-4 h-4 text-gray-400" />
              )}
            </div>
          </div>

          {expandedSections.notes && (
            <div className="px-4 pb-4">
              {isEditingNote ? (
                <div className="space-y-3">
                  <Textarea
                    value={tempNote}
                    onChange={(e) => setTempNote(e.target.value)}
                    placeholder="Add your notes here..."
                    className="min-h-[100px] text-sm resize-none border-yellow-200 bg-yellow-50"
                  />
                  <div className="flex items-center justify-end space-x-2">
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={handleCancelNote}
                      className="h-8 px-3 text-xs"
                    >
                      <X className="w-3 h-3 mr-1" />
                      Cancel
                    </Button>
                    <Button
                      size="sm"
                      onClick={handleSaveNote}
                      className="h-8 px-3 text-xs bg-green-600 hover:bg-green-700"
                    >
                      <Check className="w-3 h-3 mr-1" />
                      Save
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="space-y-2">
                  {chatNote ? (
                    <div className="p-3 bg-yellow-50 border border-yellow-200 rounded text-sm text-gray-700">
                      {chatNote}
                    </div>
                  ) : (
                    <div className="p-8 text-center">
                      <div className="w-16 h-16 bg-yellow-50 rounded-full flex items-center justify-center mx-auto mb-2">
                        <StickyNote className="w-8 h-8 text-yellow-400" />
                      </div>
                      <p className="text-sm text-gray-400">
                        No notes added yet
                      </p>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Floating Chat Button */}
      <div className="absolute bottom-6 right-6">
        <Button
          size="lg"
          className="w-14 h-14 rounded-full bg-green-500 hover:bg-green-600 shadow-lg"
        >
          <div className="w-6 h-6 bg-white rounded-sm flex items-center justify-center">
            <div className="w-3 h-3 bg-green-500 rounded-sm"></div>
          </div>
        </Button>
      </div>
    </div>
  );
}
