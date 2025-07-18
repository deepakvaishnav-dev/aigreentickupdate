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
  Loader2,
} from 'lucide-react';
import EmojiPicker from 'emoji-picker-react';

import { useAppDispatch, useAppSelector } from '@/redux/store';
import {
  sendMessage,
  fetchConversation,
  selectSelectedConversation,
  selectChannels,
  selectSendingMessage,
  selectSendError,
} from '@/redux/messageSlice';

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
  const dispatch = useAppDispatch();
  const selectedConversation = useAppSelector(selectSelectedConversation);
  const channels = useAppSelector(selectChannels);
  const isSending = useAppSelector(selectSendingMessage);
  const sendError = useAppSelector(selectSendError);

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

  const handleSendMessage = async () => {
    if (!message.trim() && selectedFiles.length === 0) return;
    if (!selectedConversation) {
      console.error('No conversation selected');
      return;
    }
    if (isSending) return; // Prevent double sending

    try {
      // Updated payload structure to match backend requirements
      await dispatch(
        sendMessage({
          message: message.trim(),
          recipient_mobile: selectedConversation.contact_number,
          recipient_name: selectedConversation.contact_name,
          template_id: null,
          reaction: '',
          isReply: false,
          media_type:
            selectedFiles.length > 0 ? getMediaType(selectedFiles[0].file) : '',
          media_url: '',
          filename: selectedFiles.length > 0 ? selectedFiles[0].file.name : '',
          caption: selectedFiles.length > 0 ? message.trim() : '',
          channel: channels[0]?.whatsapp_no || '',
        })
      ).unwrap();

      setMessage('');
      onMessageChange('');
      setShowEmojiPicker(false);

      selectedFiles.forEach((p) => p.url && URL.revokeObjectURL(p.url));
      setSelectedFiles([]);

      onSendMessage();

      if (channels[0]) {
        await dispatch(
          fetchConversation({
            contactNumber: selectedConversation.contact_number,
            selectedChannel: channels[0].whatsapp_no,
            page: 1,
          })
        );
      }
    } catch (error) {
      console.error('Failed to send message:', error);
    }
  };

  const getMediaType = (file: File): string => {
    if (file.type.startsWith('image/')) return 'image';
    if (file.type.startsWith('video/')) return 'video';
    if (file.type.startsWith('audio/')) return 'audio';
    return 'document';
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

  return (
    <div className="border-t border-gray-200 bg-white">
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

      {/* Options Menu */}
      {showOptionsMenu && (
        <div
          ref={optionsRef}
          className="absolute bottom-full left-0 right-0 mb-2 mx-4 bg-white rounded-xl shadow-lg border border-gray-200 z-50 animate-in slide-in-from-bottom-4"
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
                    className={`flex flex-col items-center p-3 rounded-lg transition-all duration-200 text-center w-full ${opt.bgColor} border border-gray-100 hover:border-gray-200 hover:shadow-sm group`}
                  >
                    <div
                      className={`w-10 h-10 rounded-full flex items-center justify-center mb-2 ${opt.color} bg-white group-hover:scale-110 transition-transform duration-200`}
                    >
                      <Icon className="w-5 h-5" />
                    </div>
                    <div className="font-medium text-gray-700 text-xs">
                      {opt.label}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Emoji Picker */}
      {showEmojiPicker && (
        <div
          ref={emojiRef}
          className="absolute bottom-full right-16 mb-2 z-50 shadow-xl rounded-xl overflow-hidden"
        >
          <EmojiPicker
            onEmojiClick={handleEmojiClick}
            width={320}
            height={380}
            lazyLoadEmojis
          />
        </div>
      )}

      {/* File Previews */}
      {selectedFiles.length > 0 && (
        <div className="px-4 py-3 border-b border-gray-100">
          <div className="flex flex-wrap gap-2 animate-in slide-in-from-bottom-2">
            {selectedFiles.map((p, idx) => (
              <div key={idx} className="relative group">
                {p.url ? (
                  <img
                    src={p.url}
                    alt={p.file.name}
                    className="w-16 h-16 object-cover rounded-lg border border-gray-200 shadow-sm"
                  />
                ) : (
                  <div className="w-16 h-16 flex flex-col items-center justify-center bg-gray-50 rounded-lg border border-gray-200 text-xs text-gray-600 p-1">
                    <FileText className="w-5 h-5 mb-1 text-gray-400" />
                    <span className="truncate w-full text-center text-[10px]">
                      {p.file.name.length > 8
                        ? `${p.file.name.slice(0, 8)}...`
                        : p.file.name}
                    </span>
                  </div>
                )}
                <button
                  type="button"
                  className="absolute -top-1 -right-1 bg-red-500 hover:bg-red-600 text-white rounded-full w-5 h-5 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200 shadow-sm"
                  onClick={() => removeFile(idx)}
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Error Message */}
      {sendError && (
        <div className="px-4 py-2 bg-red-50 border-b border-red-100 text-red-600 text-sm">
          <span className="font-medium">Error:</span> {sendError}
        </div>
      )}

      {/* No Conversation Warning */}
      {!selectedConversation && (
        <div className="px-4 py-2 bg-amber-50 border-b border-amber-100 text-amber-700 text-sm">
          Please select a conversation to send messages
        </div>
      )}

      {/* Main Input Area */}
      <div className="px-4 py-3">
        <div className="flex items-end gap-2">
          {/* Action Buttons */}
          <div className="flex items-center gap-1">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => {
                setShowOptionsMenu(!showOptionsMenu);
                setShowEmojiPicker(false);
              }}
              className="w-8 h-8 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-full transition-colors duration-200"
              disabled={isSending}
              title="More options"
            >
              <Plus
                className={`w-4 h-4 transition-transform duration-200 ${
                  showOptionsMenu ? 'rotate-45' : ''
                }`}
              />
            </Button>

            <Button
              variant="ghost"
              size="icon"
              onClick={handleAttachmentClick}
              className="w-8 h-8 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-full transition-colors duration-200"
              disabled={isSending}
              title="Attach file"
            >
              <Paperclip className="w-4 h-4" />
            </Button>

            <Button
              variant="ghost"
              size="icon"
              onClick={() => {
                setShowEmojiPicker(!showEmojiPicker);
                setShowOptionsMenu(false);
              }}
              className={`w-8 h-8 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-full transition-colors duration-200 ${
                showEmojiPicker ? 'bg-gray-100 text-gray-700' : ''
              }`}
              disabled={isSending}
              title="Add emoji"
            >
              <Smile className="w-4 h-4" />
            </Button>
          </div>

          {/* Message Input */}
          <div className="flex-1 relative">
            <Input
              placeholder={
                isSending
                  ? 'Sending...'
                  : !selectedConversation
                  ? 'Select a conversation first...'
                  : 'Type a message...'
              }
              value={message}
              onChange={(e) => handleMessageChange(e.target.value)}
              onKeyPress={handleKeyPress}
              disabled={isSending || !selectedConversation}
              className="bg-background border-input rounded-full py-2.5 px-4 text-sm focus:ring-2 focus:ring-ring focus:border-transparent transition-all duration-200 resize-none min-h-[40px] disabled:bg-muted disabled:text-muted-foreground"
            />
          </div>

          {/* Send Button */}
          <Button
            onClick={handleSendMessage}
            disabled={
              (!message.trim() && selectedFiles.length === 0) ||
              isSending ||
              !selectedConversation
            }
            size="icon"
            className={`rounded-full w-10 h-10 flex-shrink-0 transition-all duration-200 ${
              (message.trim() || selectedFiles.length > 0) &&
              selectedConversation &&
              !isSending
                ? 'bg-primary hover:bg-primary/90 text-primary-foreground shadow-md hover:shadow-lg hover:scale-105'
                : 'bg-muted text-muted-foreground cursor-not-allowed'
            }`}
            title={
              isSending
                ? 'Sending...'
                : !selectedConversation
                ? 'Select a conversation first'
                : 'Send message'
            }
          >
            {isSending ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Send className="w-4 h-4" />
            )}
          </Button>
        </div>
      </div>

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
