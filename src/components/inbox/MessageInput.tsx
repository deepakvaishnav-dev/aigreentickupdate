import React, { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Send,
  Paperclip,
  Smile,
  Mic,
  Plus,
  Image,
  FileText,
  Calendar,
  MapPin,
  Phone,
  Video,
  Gift,
  X,
  MessageSquare,
  Zap,
  Clock,
} from 'lucide-react';
import EmojiPicker from 'emoji-picker-react';

/* ---------- helper types ---------- */
type PreviewFile = {
  file: File;
  url?: string; // only images / videos get object URLs
};

interface MessageInputProps {
  newMessage?: string;
  onMessageChange?: (message: string) => void;
  onSendMessage?: () => void;
  onFileSelect?: (files: FileList) => void;
}

export default function MessageInput({
  newMessage = '',
  onMessageChange = () => {},
  onSendMessage = () => {},
  onFileSelect = () => {},
}: MessageInputProps) {
  /* ---------- state ---------- */
  const [showOptionsMenu, setShowOptionsMenu] = useState(false);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [message, setMessage] = useState(newMessage);
  const [selectedFiles, setSelectedFiles] = useState<PreviewFile[]>([]);

  /* ---------- refs ---------- */
  const optionsRef = useRef<HTMLDivElement>(null);
  const emojiRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);
  const documentInputRef = useRef<HTMLInputElement>(null);

  /* ---------- message helpers ---------- */
  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const handleSendMessage = () => {
    if (!message.trim() && selectedFiles.length === 0) return;

    onSendMessage();
    setMessage('');
    onMessageChange('');
    setShowEmojiPicker(false);
    /* reset selected files */
    selectedFiles.forEach((p) => p.url && URL.revokeObjectURL(p.url));
    setSelectedFiles([]);
  };

  const handleMessageChange = (value: string) => {
    setMessage(value);
    onMessageChange(value);
  };

  const handleEmojiClick = (emojiData: any) => {
    const newText = message + emojiData.emoji;
    setMessage(newText);
    onMessageChange(newText);
  };

  /* ---------- click‑outside close ---------- */
  useEffect(() => {
    const closeOnOutside = (e: MouseEvent) => {
      const t = e.target as Node;
      if (optionsRef.current && !optionsRef.current.contains(t))
        setShowOptionsMenu(false);
      if (emojiRef.current && !emojiRef.current.contains(t))
        setShowEmojiPicker(false);
    };
    document.addEventListener('mousedown', closeOnOutside);
    return () => document.removeEventListener('mousedown', closeOnOutside);
  }, []);

  /* ---------- menu definitions ---------- */
  const messageOptions = [
    {
      icon: Image,
      label: 'Photo & Video',
      description: 'Share images and videos',
      color: 'text-blue-600',
      bgColor: 'bg-blue-50 hover:bg-blue-100',
      action: () => imageInputRef.current?.click(),
    },
    {
      icon: FileText,
      label: 'Document',
      description: 'Share files and documents',
      color: 'text-green-600',
      bgColor: 'bg-green-50 hover:bg-green-100',
      action: () => documentInputRef.current?.click(),
    },
    {
      icon: Calendar,
      label: 'Schedule Meeting',
      description: 'Set up a meeting time',
      color: 'text-purple-600',
      bgColor: 'bg-purple-50 hover:bg-purple-100',
      action: () => console.log('Schedule meeting clicked'),
    },
    {
      icon: MapPin,
      label: 'Location',
      description: 'Share your location',
      color: 'text-red-600',
      bgColor: 'bg-red-50 hover:bg-red-100',
      action: () => console.log('Location clicked'),
    },
  ];

  /* ---------- file handling ---------- */
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    onFileSelect(files); // still forward to parent

    const previews: PreviewFile[] = Array.from(files).map((file) => {
      if (file.type.startsWith('image/')) {
        return { file, url: URL.createObjectURL(file) };
      }
      return { file };
    });

    setSelectedFiles((prev) => [...prev, ...previews]);
    /* allow same file again */
    e.target.value = '';
  };

  const removeFile = (idx: number) => {
    setSelectedFiles((prev) => {
      const clone = [...prev];
      const [removed] = clone.splice(idx, 1);
      if (removed?.url) URL.revokeObjectURL(removed.url);
      return clone;
    });
  };

  const handleAttachmentClick = () => fileInputRef.current?.click();

  /* ---------- render ---------- */
  return (
    <div className="p-3 bg-gray-50 relative">
      {/* ===== hidden file inputs ===== */}
      <input
        ref={fileInputRef}
        type="file"
        multiple
        className="hidden"
        onChange={handleFileChange}
        accept="*/*"
      />
      <input
        ref={imageInputRef}
        type="file"
        multiple
        className="hidden"
        onChange={handleFileChange}
        accept="image/*,video/*"
      />
      <input
        ref={documentInputRef}
        type="file"
        multiple
        className="hidden"
        onChange={handleFileChange}
        accept=".pdf,.doc,.docx,.txt,.xls,.xlsx,.ppt,.pptx"
      />

      {/* ===== options menu ===== */}
      {showOptionsMenu && (
        <div
          ref={optionsRef}
          className="absolute bottom-20 left-4 right-4 bg-white rounded-2xl shadow-2xl z-50 animate-in slide-in-from-bottom-4 border border-gray-200"
        >
          <div className="p-4">
            <div className="grid grid-cols-2 gap-3">
              {messageOptions.map((opt, i) => {
                const Icon = opt.icon;
                return (
                  <button
                    key={i}
                    onClick={() => {
                      opt.action();
                      setShowOptionsMenu(false);
                    }}
                    className={`flex flex-col items-center p-4 rounded-xl transition-all duration-200 text-center w-full ${opt.bgColor} border border-transparent hover:border-gray-200 hover:shadow-sm`}
                  >
                    <div
                      className={`w-12 h-12 rounded-full flex items-center justify-center mb-2 ${opt.bgColor
                        .replace('hover:', '')
                        .replace('bg-', 'bg-')
                        .replace('-50', '-100')}`}
                    >
                      <Icon className={`w-6 h-6 ${opt.color}`} />
                    </div>
                    <div className="font-medium text-gray-800 text-sm">
                      {opt.label}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* ===== emoji picker ===== */}
      {showEmojiPicker && (
        <div
          ref={emojiRef}
          className="absolute bottom-20 left-16 z-50 shadow-xl"
        >
          <EmojiPicker
            onEmojiClick={handleEmojiClick}
            width={320}
            height={380}
            lazyLoadEmojis
          />
        </div>
      )}

      {/* ===== file previews ===== */}
      {selectedFiles.length > 0 && (
        <div className="mb-3 border-0 flex flex-wrap gap-2 animate-in slide-in-from-bottom-2">
          {selectedFiles.map((p, idx) => (
            <div key={idx} className="relative">
              {p.url ? (
                <img
                  src={p.url}
                  alt={p.file.name}
                  className="w-20 h-20 object-cover rounded-lg border border-gray-200"
                />
              ) : (
                <div className="w-20 h-20 flex flex-col items-center justify-center bg-white rounded-lg border border-gray-200 text-[10px] text-gray-600 p-1">
                  <FileText className="w-6 h-6 mb-1" />
                  {p.file.name.length > 12
                    ? `${p.file.name.slice(0, 9)}…`
                    : p.file.name}
                </div>
              )}
              <Button
                type="button"
                size="icon"
                variant="ghost"
                className="absolute -top-2 -right-2 bg-red-500 hover:bg-red-600 text-white rounded-full w-5 h-5 p-0"
                onClick={() => removeFile(idx)}
              >
                <X className="w-3 h-3" />
              </Button>
            </div>
          ))}
        </div>
      )}

      {/* ===== main input container ===== */}
      <div className="flex items-end space-x-2">
        {/* Left side icons */}
        <div className="flex items-center space-x-1">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => {
              setShowOptionsMenu(!showOptionsMenu);
              setShowEmojiPicker(false);
            }}
            className="w-9 h-9 text-gray-500 hover:text-gray-700 hover:bg-gray-200 rounded-full"
          >
            <Plus
              className={`w-5 h-5 transition-transform duration-200 ${
                showOptionsMenu ? 'rotate-45' : ''
              }`}
            />
          </Button>

          <Button
            variant="ghost"
            size="icon"
            className="w-9 h-9 text-gray-500 hover:text-gray-700 hover:bg-gray-200 rounded-full"
          >
            <Zap className="w-5 h-5" />
          </Button>

          <Button
            variant="ghost"
            size="icon"
            className="w-9 h-9 text-gray-500 hover:text-gray-700 hover:bg-gray-200 rounded-full"
          >
            <MessageSquare className="w-5 h-5" />
          </Button>

          <Button
            variant="ghost"
            size="icon"
            onClick={handleAttachmentClick}
            className="w-9 h-9 text-gray-500 hover:text-gray-700 hover:bg-gray-200 rounded-full"
          >
            <Paperclip className="w-5 h-5" />
          </Button>

          <Button
            variant="ghost"
            size="icon"
            className="w-9 h-9 text-gray-500 hover:text-gray-700 hover:bg-gray-200 rounded-full"
          >
            <Mic className="w-5 h-5" />
          </Button>

          <Button
            variant="ghost"
            size="icon"
            onClick={() => {
              setShowEmojiPicker(!showEmojiPicker);
              setShowOptionsMenu(false);
            }}
            className={`w-9 h-9 text-gray-500 hover:text-gray-700 hover:bg-gray-200 rounded-full ${
              showEmojiPicker ? 'bg-gray-200' : ''
            }`}
          >
            <Smile className="w-5 h-5" />
          </Button>

          <Button
            variant="ghost"
            size="icon"
            className="w-9 h-9 text-gray-500 hover:text-gray-700 hover:bg-gray-200 rounded-full"
          >
            <Clock className="w-5 h-5" />
          </Button>
        </div>

        {/* Message input */}
        <div className="flex-1 relative">
          <Input
            placeholder="Type your message here or press / key for quick replies."
            value={message}
            onChange={(e) => handleMessageChange(e.target.value)}
            onKeyPress={handleKeyPress}
            className="bg-white border-gray-300 rounded-full py-3 px-4 pr-12 text-sm focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-200 min-h-[44px]"
          />
        </div>

        {/* Send button */}
        <Button
          onClick={handleSendMessage}
          disabled={!message.trim() && selectedFiles.length === 0}
          className={`rounded-full px-6 py-3 font-medium transition-all duration-200 min-h-[44px] ${
            message.trim() || selectedFiles.length > 0
              ? 'bg-green-500 hover:bg-green-600 text-white shadow-md hover:shadow-lg'
              : 'bg-gray-300 text-gray-500 cursor-not-allowed'
          }`}
        >
          Send
        </Button>
      </div>

      {/* ===== css animations ===== */}
      <style jsx>{`
        @keyframes slide-in-from-bottom-4 {
          from {
            transform: translateY(16px);
            opacity: 0;
          }
          to {
            transform: translateY(0);
            opacity: 1;
          }
        }
        @keyframes slide-in-from-bottom-2 {
          from {
            transform: translateY(8px);
            opacity: 0;
          }
          to {
            transform: translateY(0);
            opacity: 1;
          }
        }
        .animate-in {
          animation-duration: 0.3s;
          animation-timing-function: cubic-bezier(0.16, 1, 0.3, 1);
          animation-fill-mode: both;
        }
        .slide-in-from-bottom-4 {
          animation-name: slide-in-from-bottom-4;
        }
        .slide-in-from-bottom-2 {
          animation-name: slide-in-from-bottom-2;
        }
      `}</style>
    </div>
  );
}
