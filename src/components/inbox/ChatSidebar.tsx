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
  Trash2,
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
  const [tempNote, setTempNote] = useState('');
  const [newTag, setNewTag] = useState('');
  const [tags, setTags] = useState<string[]>([]);
  const [notes, setNotes] = useState<
    Array<{ id: string; text: string; timestamp: string }>
  >([]);
  const [editingNoteId, setEditingNoteId] = useState<string | null>(null);

  const toggleSection = (section: keyof typeof expandedSections) => {
    setExpandedSections((prev) => ({
      ...prev,
      [section]: !prev[section],
    }));
  };

  const handleSaveNote = () => {
    if (tempNote.trim()) {
      if (editingNoteId) {
        setNotes(
          notes.map((note) =>
            note.id === editingNoteId
              ? { ...note, text: tempNote.trim() }
              : note
          )
        );
        setEditingNoteId(null);
      } else {
        const newNote = {
          id: Date.now().toString(),
          text: tempNote.trim(),
          timestamp: new Date().toLocaleString('en-US', {
            month: 'short',
            day: 'numeric',
            hour: 'numeric',
            minute: '2-digit',
            hour12: true,
          }),
        };
        setNotes([...notes, newNote]);
      }
      setTempNote('');
      setIsEditingNote(false);
    }
  };

  const handleCancelNote = () => {
    setTempNote('');
    setIsEditingNote(false);
    setEditingNoteId(null);
  };

  const handleEditNote = (note: {
    id: string;
    text: string;
    timestamp: string;
  }) => {
    setTempNote(note.text);
    setEditingNoteId(note.id);
    setIsEditingNote(true);
  };

  const handleDeleteNote = (noteId: string) => {
    setNotes(notes.filter((note) => note.id !== noteId));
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
    <div className="h-full bg-white border-l border-gray-200 flex flex-col overflow-hidden">
      {/* Header with Avatar - Fixed */}
      <div className="p-3 border-b border-gray-100 flex-shrink-0">
        <div className="flex items-center space-x-2.5">
          <div className="w-10 h-10 bg-green-500 rounded-full flex items-center justify-center text-white font-semibold text-sm">
            {selectedConversation.name.charAt(0)}
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold text-gray-900 text-sm truncate">
              {selectedConversation.name}
            </h3>
            <p className="text-xs text-gray-500 truncate">
              {selectedConversation.phone}
            </p>
          </div>
        </div>
      </div>

      {/* Scrollable Content with Hidden Scrollbar */}
      <div className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden scrollbar-hide">
        {/* Contact Info Section */}
        <div className="border-b border-gray-100">
          <div
            className="flex items-center justify-between p-3 cursor-pointer hover:bg-gray-50"
            onClick={() => toggleSection('contactInfo')}
          >
            <div className="flex items-center space-x-2">
              <Contact className="text-gray-400 w-3.5 h-3.5" />
              <span className="font-medium text-gray-700 text-xs">
                Contact info
              </span>
            </div>
            <div className="flex items-center space-x-1.5">
              <Edit3 className="w-3.5 h-3.5 text-gray-400 hover:text-gray-600 cursor-pointer" />
              {expandedSections.contactInfo ? (
                <ChevronUp className="w-3.5 h-3.5 text-gray-400" />
              ) : (
                <ChevronDown className="w-3.5 h-3.5 text-gray-400" />
              )}
            </div>
          </div>

          {expandedSections.contactInfo && (
            <div className="px-3 pb-3 space-y-2.5">
              <div className="flex justify-between items-center">
                <span className="text-xs text-gray-500">Phone Number</span>
                <div className="flex items-center space-x-1.5">
                  <span className="text-xs">🇮🇳</span>
                  <span className="text-xs text-gray-900 font-medium">
                    {selectedConversation.phone}
                  </span>
                  <Copy
                    className="w-3 h-3 text-gray-400 hover:text-gray-600 cursor-pointer"
                    onClick={() => copyToClipboard(selectedConversation.phone)}
                  />
                </div>
              </div>

              <div className="flex justify-between items-center">
                <span className="text-xs text-gray-500">User Name</span>
                <span className="text-xs text-gray-900 font-medium">
                  {selectedConversation.userName || selectedConversation.phone}
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Contact Attributes Section */}
        <div className="border-b border-gray-100">
          <div
            className="flex items-center justify-between p-3 cursor-pointer hover:bg-gray-50"
            onClick={() => toggleSection('contactAttributes')}
          >
            <div className="flex items-center space-x-2">
              <Contact className="text-gray-400 w-3.5 h-3.5" />
              <span className="font-medium text-gray-700 text-xs">
                Contact Attributes
              </span>
            </div>
            <div className="flex items-center space-x-1.5">
              <Edit3 className="w-3.5 h-3.5 text-gray-400 hover:text-gray-600 cursor-pointer" />
              {expandedSections.contactAttributes ? (
                <ChevronUp className="w-3.5 h-3.5 text-gray-400" />
              ) : (
                <ChevronDown className="w-3.5 h-3.5 text-gray-400" />
              )}
            </div>
          </div>

          {expandedSections.contactAttributes && (
            <div className="px-3 pb-3 space-y-2.5">
              {contactAttributes.map((attr, index) => (
                <div key={index} className="flex justify-between items-center">
                  <span className="text-xs text-gray-500">{attr.key}</span>
                  <div className="flex items-center space-x-1.5">
                    <span className="text-xs text-gray-900 font-medium">
                      {attr.value}
                    </span>
                    <span className="text-sm">👑 ♨️</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Tags Section with Overflow Handling */}
        <div className="border-b border-gray-100">
          <div
            className="flex items-center justify-between p-3 cursor-pointer hover:bg-gray-50"
            onClick={() => toggleSection('tags')}
          >
            <div className="flex items-center space-x-2">
              <Tag className="w-3.5 h-3.5 text-gray-400" />
              <span className="font-medium text-gray-700 text-xs">Tags</span>
            </div>
            {expandedSections.tags ? (
              <ChevronUp className="w-3.5 h-3.5 text-gray-400" />
            ) : (
              <ChevronDown className="w-3.5 h-3.5 text-gray-400" />
            )}
          </div>

          {expandedSections.tags && (
            <div className="px-3 pb-3">
              {/* Add Tag Input */}
              <div className="flex items-center space-x-1.5 mb-2.5">
                <Input
                  placeholder="Add a tag..."
                  value={newTag}
                  onChange={(e) => setNewTag(e.target.value)}
                  className="flex-1 h-7 text-xs"
                  onKeyPress={(e) => e.key === 'Enter' && handleAddTag()}
                />
                <Button
                  size="sm"
                  variant="outline"
                  onClick={handleAddTag}
                  className="h-7 w-7 p-0"
                >
                  <Plus className="w-3 h-3" />
                </Button>
              </div>

              {/* Tags List with Overflow Container */}
              <div className="max-h-32 overflow-y-auto scrollbar-hide">
                <div className="space-y-1">
                  {tags.length === 0 ? (
                    <p className="text-xs text-gray-400 text-center py-2">
                      No tags added
                    </p>
                  ) : (
                    tags.map((tag, index) => (
                      <div
                        key={index}
                        className="flex items-center justify-between p-2 bg-gray-50 rounded text-xs"
                      >
                        <span className="text-gray-700">{tag}</span>
                        <X
                          className="w-3 h-3 text-gray-400 hover:text-red-500 cursor-pointer"
                          onClick={() => handleRemoveTag(tag)}
                        />
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Notes Section with Overflow Handling */}
        <div className="flex-1 flex flex-col min-h-0">
          <div
            className="flex items-center justify-between p-3 cursor-pointer hover:bg-gray-50 flex-shrink-0"
            onClick={() => toggleSection('notes')}
          >
            <div className="flex items-center space-x-2">
              <StickyNote className="w-3.5 h-3.5 text-gray-400" />
              <span className="font-medium text-gray-700 text-xs">Notes</span>
            </div>
            <div className="flex items-center space-x-1.5">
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
                <ChevronUp className="w-3.5 h-3.5 text-gray-400" />
              ) : (
                <ChevronDown className="w-3.5 h-3.5 text-gray-400" />
              )}
            </div>
          </div>

          {expandedSections.notes && (
            <div className="flex-1 flex flex-col min-h-0">
              <div className="px-3 pb-3 flex-1 flex flex-col min-h-0">
                {isEditingNote ? (
                  <div className="space-y-2.5 flex-shrink-0">
                    <Textarea
                      value={tempNote}
                      onChange={(e) => setTempNote(e.target.value)}
                      placeholder="Add your notes here..."
                      className="min-h-[80px] text-xs resize-none border-yellow-200 bg-yellow-50"
                    />
                    <div className="flex items-center justify-end space-x-1.5">
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={handleCancelNote}
                        className="h-7 px-2 text-xs"
                      >
                        <X className="w-3 h-3 mr-1" />
                        Cancel
                      </Button>
                      <Button
                        size="sm"
                        onClick={handleSaveNote}
                        className="h-7 px-2 text-xs bg-green-600 hover:bg-green-700"
                      >
                        <Check className="w-3 h-3 mr-1" />
                        Save
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div className="flex-1 min-h-0 overflow-y-auto scrollbar-hide">
                    {notes.length === 0 ? (
                      <div className="p-6 text-center">
                        <div className="w-12 h-12 bg-yellow-50 rounded-full flex items-center justify-center mx-auto mb-2">
                          <StickyNote className="w-6 h-6 text-yellow-400" />
                        </div>
                        <p className="text-xs text-gray-400">
                          No notes added yet
                        </p>
                      </div>
                    ) : (
                      <div className="space-y-2">
                        {notes.map((note) => (
                          <div
                            key={note.id}
                            className="p-2.5 bg-yellow-50 border border-yellow-200 rounded-lg"
                          >
                            <div className="flex items-start justify-between mb-1.5">
                              <div className="flex items-center space-x-1.5">
                                <div className="w-5 h-5 bg-green-500 rounded-full flex items-center justify-center">
                                  <StickyNote className="w-2.5 h-2.5 text-white" />
                                </div>
                                <div>
                                  <p className="text-xs font-medium text-gray-900">
                                    Note
                                  </p>
                                  <p className="text-xs text-gray-500">
                                    {note.timestamp}
                                  </p>
                                </div>
                              </div>
                              <div className="flex items-center space-x-1">
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  onClick={() => handleEditNote(note)}
                                  className="h-5 w-5 p-0 hover:bg-yellow-100"
                                >
                                  <Edit3 className="w-2.5 h-2.5 text-gray-400" />
                                </Button>
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  onClick={() => handleDeleteNote(note.id)}
                                  className="h-5 w-5 p-0 hover:bg-red-100"
                                >
                                  <Trash2 className="w-2.5 h-2.5 text-gray-400 hover:text-red-500" />
                                </Button>
                              </div>
                            </div>
                            <p className="text-xs text-gray-700 leading-relaxed">
                              {note.text}
                            </p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Custom Styles for Hidden Scrollbars */}
      <style jsx>{`
        .scrollbar-hide {
          scrollbar-width: none; /* Firefox */
          -ms-overflow-style: none; /* IE/Edge */
        }

        .scrollbar-hide::-webkit-scrollbar {
          display: none; /* Chrome, Safari, Opera */
        }

        /* Smooth scrolling */
        .scrollbar-hide {
          scroll-behavior: smooth;
        }

        /* Ensure proper height calculations */
        .min-h-0 {
          min-height: 0;
        }
      `}</style>
    </div>
  );
}
