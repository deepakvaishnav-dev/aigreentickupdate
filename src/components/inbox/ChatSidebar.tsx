import React, { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import {
  MessageCircle,
  Star,
  Trash2,
  Clock,
  Plus,
  ChevronDown,
  Save,
  X,
} from 'lucide-react';

interface Label {
  id: string;
  name: string;
  color: string;
}

interface ChatSidebarProps {
  selectedConversation: {
    name: string;
    phone: string;
    avatar: string;
  };
  chatNote: string;
  onChatNoteChange: (note: string) => void;
  rating: number;
  onRatingChange: (rating: number) => void;
}

// Label Management Modal Component
function LabelManagementModal({
  isOpen,
  onClose,
  currentLabels = [],
  onLabelCreate,
  onLabelDelete,
  onLabelSelect,
}: {
  isOpen: boolean;
  onClose: () => void;
  currentLabels: Label[];
  onLabelCreate: (label: Label) => void;
  onLabelDelete: (labelId: string) => void;
  onLabelSelect: (label: Label) => void;
}) {
  const [newLabelName, setNewLabelName] = useState('');
  const [selectedColor, setSelectedColor] = useState('#3b82f6');
  const modalRef = useRef<HTMLDivElement>(null);

  const predefinedColors = [
    '#3b82f6',
    '#ef4444',
    '#10b981',
    '#f59e0b',
    '#8b5cf6',
    '#06b6d4',
    '#f97316',
    '#84cc16',
  ];

  const demoLabels: Label[] = [
    { id: '1', name: 'Important', color: '#ef4444' },
    { id: '2', name: 'Not Important', color: '#06b6d4' },
    { id: '3', name: 'new tag', color: '#8b5cf6' },
    ...currentLabels,
  ];

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        modalRef.current &&
        !modalRef.current.contains(event.target as Node)
      ) {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      return () =>
        document.removeEventListener('mousedown', handleClickOutside);
    }
  }, [isOpen, onClose]);

  const handleCreateLabel = () => {
    if (newLabelName.trim()) {
      const newLabel: Label = {
        id: Date.now().toString(),
        name: newLabelName.trim(),
        color: selectedColor,
      };
      onLabelCreate(newLabel);
      setNewLabelName('');
      setSelectedColor('#3b82f6');
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleCreateLabel();
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 backdrop-blur-md bg-white/20 flex items-center justify-center z-50">
      <div
        ref={modalRef}
        className="bg-white rounded-3xl shadow-xl w-full max-w-2xl mx-4"
      >
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900">Manage Labels</h2>
          <Button
            variant="ghost"
            size="icon"
            onClick={onClose}
            className="h-8 w-8 rounded-full"
          >
            <X className="w-5 h-5 text-gray-500" />
          </Button>
        </div>

        {/* Content */}
        <div className="p-4 space-y-6">
          {/* Create New Label */}
          <div>
            <h3 className="text-sm font-medium text-gray-900 mb-3">
              Create New Label
            </h3>
            <div className="space-y-3">
              <div className="flex items-center space-x-2">
                <div
                  className="w-6 h-6 rounded"
                  style={{ backgroundColor: selectedColor }}
                />
                <Input
                  placeholder="Enter new label"
                  value={newLabelName}
                  onChange={(e) => setNewLabelName(e.target.value)}
                  onKeyPress={handleKeyPress}
                  className="flex-1"
                />
                <Button
                  size="icon"
                  variant="outline"
                  onClick={handleCreateLabel}
                  className="h-10 w-10"
                >
                  <Plus className="w-4 h-4" />
                </Button>
              </div>

              {/* Color Picker */}
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">
                  Select Color:
                </label>
                <div className="flex items-center space-x-3">
                  <input
                    type="color"
                    value={selectedColor}
                    onChange={(e) => setSelectedColor(e.target.value)}
                    className="w-12 h-12 rounded border border-gray-200 cursor-pointer"
                  />
                  <div className="flex space-x-1">
                    {predefinedColors.map((color) => (
                      <Button
                        key={color}
                        variant="outline"
                        size="icon"
                        onClick={() => setSelectedColor(color)}
                        className={`w-8 h-8 p-0 border-2 transition-all hover:scale-110 ${
                          selectedColor === color
                            ? 'border-gray-600 scale-110'
                            : 'border-gray-200'
                        }`}
                        style={{ backgroundColor: color }}
                        title={`Select ${color}`}
                      />
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Current Labels */}
          <div>
            <h3 className="text-sm font-medium text-gray-900 mb-3">
              Current Labels
            </h3>
            <div className="space-y-2">
              {demoLabels.map((label) => (
                <div
                  key={label.id}
                  className="flex items-center justify-between p-2 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  <div className="flex items-center space-x-2">
                    <div
                      className="w-4 h-4 rounded"
                      style={{ backgroundColor: label.color }}
                    />
                    <span className="text-sm text-gray-700">{label.name}</span>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => onLabelDelete(label.id)}
                    className="h-6 w-6 hover:bg-red-100"
                  >
                    <Trash2 className="w-3 h-3 text-red-500" />
                  </Button>
                </div>
              ))}
            </div>
          </div>

          {/* Instructions */}
          <div className="bg-blue-50 p-3 rounded-lg">
            <div className="flex items-center space-x-2 text-blue-600">
              <div className="w-4 h-4 bg-blue-500 rounded"></div>
              <span className="text-sm">
                Click on a label to set Chat label
              </span>
            </div>
          </div>

          {/* Available Labels to Select */}
          <div>
            <div className="flex flex-wrap gap-2">
              {demoLabels.map((label) => (
                <Button
                  key={`select-${label.id}`}
                  variant="outline"
                  onClick={() => onLabelSelect(label)}
                  className="h-auto py-1 px-3 rounded-full hover:bg-gray-200"
                >
                  <div
                    className="w-3 h-3  rounded mr-1"
                    style={{ backgroundColor: label.color }}
                  />
                  <span className="text-sm">{label.name}</span>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={(e) => {
                      e.stopPropagation();
                      onLabelDelete(label.id);
                    }}
                    className="ml-1 h-4 w-4 p-0  hover:bg-red-200 rounded-full"
                  >
                    <Trash2 className="w-3 h-3 text-red-500" />
                  </Button>
                </Button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function ChatSidebar({
  selectedConversation,
  chatNote,
  onChatNoteChange,
  rating,
  onRatingChange,
}: ChatSidebarProps) {
  const [isLabelModalOpen, setIsLabelModalOpen] = useState(false);
  const [labels, setLabels] = useState<Label[]>([]);
  const [selectedChatLabel, setSelectedChatLabel] = useState<Label | null>(
    null
  );

  const handleLabelCreate = (label: Label) => {
    setLabels((prev) => [...prev, label]);
  };

  const handleLabelDelete = (labelId: string) => {
    setLabels((prev) => prev.filter((label) => label.id !== labelId));
    // Clear selected label if it was deleted
    if (selectedChatLabel?.id === labelId) {
      setSelectedChatLabel(null);
    }
  };

  const handleLabelSelect = (label: Label) => {
    setSelectedChatLabel(label);
    setIsLabelModalOpen(false);
  };

  return (
    <>
      <div className="w-96 bg-white border-l border-gray-200 flex flex-col">
        {/* Chat Note Header */}
        <div className="p-4 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <MessageCircle className="w-5 h-5 text-gray-600" />
              <span className="font-medium text-gray-900">Chat note</span>
              <Badge variant="secondary" className="text-xs">
                0
              </Badge>
            </div>
            <Button size="sm" className="bg-green-500 hover:bg-green-600">
              <Save className="w-4 h-4 mr-2" />
              Save
            </Button>
          </div>
        </div>

        {/* Rating Section */}
        <div className="p-4 border-b border-gray-200">
          <p className="text-sm text-gray-600 mb-3">
            Rate this chat note: {rating}/10
          </p>
          <div className="flex space-x-1 mb-4">
            {[...Array(10)].map((_, i) => (
              <Button
                key={i}
                variant="ghost"
                size="icon"
                onClick={() => onRatingChange(i + 1)}
                className="p-0 h-6 w-6"
              >
                <Star
                  className={`w-5 h-5 ${
                    i < rating
                      ? 'fill-yellow-400 text-yellow-400'
                      : 'text-gray-300'
                  }`}
                />
              </Button>
            ))}
          </div>
          <Textarea
            placeholder="Add your notes here..."
            value={chatNote}
            onChange={(e) => onChatNoteChange(e.target.value)}
            className="bg-gray-50 border-green-500 resize-none h-24"
          />
        </div>

        {/* Contact Details */}
        <div className="flex-1 p-4 overflow-y-auto">
          <div className="text-center mb-6">
            <div className="w-20 h-20 bg-green-500 rounded-full flex items-center justify-center text-white font-bold text-2xl mx-auto mb-4">
              CN
            </div>
            <h3 className="font-semibold text-gray-900 text-lg">
              {selectedConversation.name}
            </h3>
            <p className="text-sm text-gray-500 mb-2">
              {selectedConversation.phone}
            </p>

            <Button
              variant="ghost"
              size="sm"
              className="text-red-500 hover:bg-red-50"
            >
              <Trash2 className="w-4 h-4" />
            </Button>
          </div>

          <div className="space-y-4">
            {/* Response Window */}
            <div className="border border-gray-200 rounded-lg p-4">
              <div className="flex items-center justify-between mb-3">
                <h4 className="font-medium text-gray-900">Response Window</h4>
                <Clock className="w-4 h-4 text-gray-400" />
              </div>
              <p className="text-sm text-gray-600 text-center py-4">
                You can reply only within 24 hours of the user's last message.
              </p>
              <div className="flex items-center justify-center space-x-2 text-red-500">
                <div className="w-0 h-0 border-l-4 border-r-4 border-b-4 border-transparent border-b-red-500" />
                <span className="text-sm font-medium">Expired</span>
              </div>
            </div>

            {/* Chat Label */}
            <div className="border-t border-gray-200 pt-4">
              <div className="flex items-center justify-between mb-3">
                <span className="font-medium text-gray-900">Chat Label</span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setIsLabelModalOpen(true)}
                  className="bg-green-100 text-green-600 border-green-200 hover:bg-green-200 rounded-full text-xs"
                >
                  <Plus className="w-3 h-3 mr-1" />
                  Set chat label
                </Button>
              </div>

              {/* Display Selected Label */}
              {selectedChatLabel && (
                <div className="mt-2">
                  <div className="flex items-center space-x-2 p-2 bg-gray-50 rounded-lg">
                    <div
                      className="w-4 h-4 rounded"
                      style={{ backgroundColor: selectedChatLabel.color }}
                    />
                    <span className="text-sm text-gray-700">
                      {selectedChatLabel.name}
                    </span>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => setSelectedChatLabel(null)}
                      className="ml-auto h-6 w-6 hover:bg-red-100"
                    >
                      <X className="w-3 h-3 text-red-500" />
                    </Button>
                  </div>
                </div>
              )}
            </div>

            {/* Assign Agent */}
            <div className="border-t border-gray-200 pt-4">
              <div className="flex items-center justify-between">
                <span className="font-medium text-gray-900">Assign agent</span>
                <Button variant="outline" size="sm" className="text-gray-600">
                  Agents
                  <ChevronDown className="w-3 h-3 ml-1" />
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Label Management Modal */}
      <LabelManagementModal
        isOpen={isLabelModalOpen}
        onClose={() => setIsLabelModalOpen(false)}
        currentLabels={labels}
        onLabelCreate={handleLabelCreate}
        onLabelDelete={handleLabelDelete}
        onLabelSelect={handleLabelSelect}
      />
    </>
  );
}
