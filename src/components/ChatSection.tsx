import React, { useState, useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
  Search,
  MessageCircle,
  Phone,
  MoreVertical,
  Send,
  Paperclip,
  Smile,
  Star,
  Trash2,
  Bell,
  Filter,
  Plus,
  Settings,
  User,
  CheckCircle2,
  Clock,
  X,
  Menu,
  Languages,
  Save,
  Download,
  Calendar,
  ChevronDown,
  Mic,
} from 'lucide-react';

export default function WhatsAppCRM() {
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const messagesContainerRef = useRef<HTMLDivElement>(null);
  const filterButtonRef = useRef<HTMLButtonElement>(null);
  const [isInitialLoad, setIsInitialLoad] = useState(true);

  const [selectedConversation, setSelectedConversation] = useState({
    id: '1',
    name: 'Codeyon Number',
    phone: '+918430088300',
    avatar: 'C',
    isOnline: true,
    messages: [
      {
        id: 'm1',
        text: 'hey there',
        sender: 'contact',
        timestamp: '10/06/25',
        status: 'delivered',
      },
      {
        id: 'm2',
        text: 'hello from the meta',
        sender: 'user',
        timestamp: '10/06/25',
        status: 'delivered',
      },
      {
        id: 'm3',
        text: 'this is a button message',
        sender: 'user',
        timestamp: '10/06/25',
        status: 'delivered',
        buttons: ['button one', 'button two'],
      },
    ],
  });

  const [newMessage, setNewMessage] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [chatNote, setChatNote] = useState('');
  const [rating, setRating] = useState(0);
  const [showFilterModal, setShowFilterModal] = useState(false);
  const [filterOrigin, setFilterOrigin] = useState('All');
  const [filterAgent, setFilterAgent] = useState('All');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  const conversations = [
    {
      id: '1',
      name: 'Codeyon Number',
      phone: '17575062336',
      lastMessage: 'hey',
      timestamp: 'Jun 11',
      avatar: 'C',
      isActive: true,
      isImportant: true,
    },
    {
      id: '2',
      name: 'Codeyon Number',
      phone: '+91 this is a button message',
      lastMessage: 'this is a button message',
      timestamp: 'Jun 10',
      avatar: 'C',
      isActive: false,
      tag: 'Meta',
    },
  ];

  // Scroll to bottom function with smooth animation
  const scrollToBottom = (behavior: ScrollBehavior = 'smooth') => {
    messagesEndRef.current?.scrollIntoView({ behavior });
  };

  // Initial load animation
  useEffect(() => {
    if (isInitialLoad && messagesContainerRef.current) {
      // Show messages from top first
      messagesContainerRef.current.scrollTop = 0;

      // Then smoothly scroll to bottom after a short delay
      setTimeout(() => {
        scrollToBottom('smooth');
        setIsInitialLoad(false);
      }, 500);
    }
  }, [isInitialLoad]);

  // Scroll to bottom when messages change
  useEffect(() => {
    if (!isInitialLoad) {
      scrollToBottom('smooth');
    }
  }, [selectedConversation.messages.length, isInitialLoad]);

  // Scroll to bottom when conversation changes
  useEffect(() => {
    if (!isInitialLoad) {
      setTimeout(() => {
        scrollToBottom('auto');
      }, 100);
    }
  }, [selectedConversation.id, isInitialLoad]);

  const handleSendMessage = () => {
    if (!newMessage.trim()) return;

    const newMsg = {
      id: `m${Date.now()}`,
      text: newMessage,
      sender: 'user',
      timestamp: new Date().toLocaleDateString('en-GB', {
        day: '2-digit',
        month: '2-digit',
        year: '2-digit',
      }),
      status: 'sent',
    };

    setSelectedConversation((prev) => ({
      ...prev,
      messages: [...prev.messages, newMsg],
    }));

    setNewMessage('');
  };

  const handleApplyFilters = () => {
    // Apply filter logic here
    setShowFilterModal(false);
  };

  const handleResetFilters = () => {
    setFilterOrigin('All');
    setFilterAgent('All');
    setStartDate('');
    setEndDate('');
  };

  return (
    <div className="h-screen bg-white flex flex-col">
      {/* Main Content */}
      <div className="flex-1 flex">
        {/* Left Sidebar */}
        <div className="w-96 bg-white border-r border-gray-200 flex flex-col">
          {/* Search and Filters */}
          <div className="p-4 border-b border-gray-100">
            <div className="relative mb-4">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <Input
                placeholder="find anything"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 bg-gray-50 border-gray-200 rounded-lg"
              />
            </div>

            <div className="flex items-center space-x-2">
              <Button
                size="sm"
                className="bg-blue-500 hover:bg-blue-600 text-white rounded-full px-4"
              >
                Import Chats
                <X className="w-3 h-3 ml-2" />
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="border-gray-300 rounded-full px-4"
              >
                All
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="border-gray-300 rounded-full px-4"
              >
                Read
              </Button>
            </div>
          </div>

          {/* Conversations List */}
          <div className="flex-1 overflow-y-auto">
            {conversations.map((conversation) => (
              <div
                key={conversation.id}
                className={`flex items-start p-4 hover:bg-gray-50 cursor-pointer border-l-4 ${
                  conversation.isActive
                    ? 'border-green-500 bg-green-50'
                    : 'border-transparent'
                }`}
                onClick={() => setSelectedConversation(conversation)}
              >
                <div className="w-12 h-12 bg-green-500 rounded-full flex items-center justify-center text-white font-semibold mr-3">
                  {conversation.avatar}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-1">
                    <h4 className="font-medium text-gray-900">
                      {conversation.name}
                    </h4>
                    <span className="text-xs text-gray-500">
                      {conversation.timestamp}
                    </span>
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2 flex-1">
                      <Phone className="w-3 h-3 text-gray-400" />
                      <p className="text-sm text-gray-600 truncate">
                        {conversation.lastMessage}
                      </p>
                    </div>
                    <div className="flex items-center space-x-2">
                      {conversation.isImportant && (
                        <Badge className="bg-red-100 text-red-600 text-xs">
                          Important
                        </Badge>
                      )}
                      {conversation.tag && (
                        <Badge className="bg-blue-100 text-blue-600 text-xs">
                          {conversation.tag}
                        </Badge>
                      )}
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-6 w-6 p-0 text-gray-400"
                      >
                        <MoreVertical className="w-3 h-3" />
                      </Button>
                    </div>
                  </div>

                  <div className="mt-1">
                    <p className="text-xs text-gray-500">
                      {conversation.phone}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Chat Area */}
        <div className="flex-1 flex flex-col">
          {/* Chat Header */}
          <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between bg-white">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-green-500 rounded-full flex items-center justify-center text-white font-semibold">
                {selectedConversation.avatar}
              </div>
              <div>
                <h3 className="font-semibold text-gray-900">
                  {selectedConversation.name}
                </h3>
                <p className="text-sm text-gray-500">
                  {selectedConversation.phone}
                </p>
              </div>
            </div>

            <div className="flex items-center space-x-2">
              <Button
                ref={filterButtonRef}
                variant="ghost"
                size="sm"
                onClick={() => setShowFilterModal(!showFilterModal)}
                className={`relative ${showFilterModal ? 'bg-gray-100' : ''}`}
              >
                <Filter className="w-4 h-4" />
              </Button>
              <Button variant="ghost" size="sm">
                <Languages className="w-4 h-4" />
              </Button>
            </div>
          </div>

          {/* Messages */}
          <div
            ref={messagesContainerRef}
            className="flex-1 overflow-y-auto p-6 scroll-smooth"
            style={{
              backgroundImage: "url('../assets/images/backgrounds/bg.png')",
            }}
          >
            <div className="space-y-4">
              {/* Date Divider */}
              <div className="flex items-center justify-center my-4">
                <span className="text-xs text-gray-500 bg-white px-3 py-1 rounded-full shadow-sm">
                  10/06/25
                </span>
              </div>

              {selectedConversation.messages.map((message, index) => (
                <div
                  key={message.id}
                  className={`flex ${
                    message.sender === 'user' ? 'justify-end' : 'justify-start'
                  } animate-fadeIn`}
                  style={{
                    animationDelay: isInitialLoad ? `${index * 100}ms` : '0ms',
                  }}
                >
                  <div
                    className={`max-w-sm ${
                      message.sender === 'user'
                        ? 'bg-green-100'
                        : 'bg-white shadow-sm'
                    } rounded-lg`}
                  >
                    <div className="px-4 py-2">
                      <p className="text-sm text-gray-900">{message.text}</p>
                    </div>

                    {message.buttons && (
                      <div className="border-t border-gray-200 p-2 space-y-2">
                        {message.buttons.map((button, index) => (
                          <button
                            key={index}
                            className="w-full text-left px-3 py-2 bg-white rounded hover:bg-gray-50 transition-colors text-sm text-green-600 font-medium border border-gray-200"
                          >
                            {button}
                          </button>
                        ))}
                      </div>
                    )}

                    <div className="flex items-center justify-end px-4 pb-2">
                      <span className="text-xs text-gray-500">
                        {message.timestamp}
                      </span>
                      {message.sender === 'user' && (
                        <CheckCircle2 className="w-3 h-3 text-blue-500 ml-1" />
                      )}
                    </div>
                  </div>
                </div>
              ))}

              {/* Invisible element to scroll to */}
              <div ref={messagesEndRef} />
            </div>
          </div>

          {/* Message Input */}
          <div className="p-4 border-t border-gray-200 bg-white">
            <div className="flex items-center space-x-3">
              <Button variant="ghost" size="sm">
                <Smile className="w-5 h-5 text-gray-500" />
              </Button>
              <Button variant="ghost" size="sm">
                <Paperclip className="w-5 h-5 text-gray-500" />
              </Button>
              <div className="flex-1">
                <Input
                  placeholder="Type a message"
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                  className="border-gray-300 rounded-full"
                />
              </div>
              <Button variant="ghost" size="sm">
                <Mic className="w-5 h-5 text-gray-500" />
              </Button>
              <Button
                onClick={handleSendMessage}
                disabled={!newMessage.trim()}
                className="bg-green-500 hover:bg-green-600 text-white rounded-full p-2"
              >
                <Send className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>

        {/* Right Sidebar */}
        <div className="w-96 bg-white border-l border-gray-200 flex flex-col">
          {/* Chat Note Header */}
          <div className="p-4 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <MessageCircle className="w-5 h-5 text-gray-600" />
                <span className="font-medium text-gray-900">Chat note</span>
                <Badge className="bg-gray-100 text-gray-600">0</Badge>
              </div>
              <Button
                size="sm"
                className="bg-green-500 hover:bg-green-600 text-white"
              >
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
                <button
                  key={i}
                  onClick={() => setRating(i + 1)}
                  className="p-0"
                >
                  <Star
                    className={`w-5 h-5 ${
                      i < rating
                        ? 'fill-yellow-400 text-yellow-400'
                        : 'text-gray-300'
                    }`}
                  />
                </button>
              ))}
            </div>
            <textarea
              placeholder="Add your notes here..."
              value={chatNote}
              onChange={(e) => setChatNote(e.target.value)}
              className="w-full p-3 bg-gray-50 border border-gray-200 rounded-lg resize-none h-24"
            />
          </div>

          {/* Contact Details */}
          <div className="flex-1 p-4 overflow-y-auto">
            <div className="text-center mb-6">
              <div className="w-20 h-20 bg-green-500 rounded-full flex items-center justify-center text-white font-bold text-2xl mx-auto mb-4">
                CN
              </div>
              <h3 className="font-semibold text-gray-900 text-lg">
                Codeyon Number
              </h3>
              <p className="text-sm text-gray-500">+918430088300</p>

              <Button
                variant="ghost"
                size="sm"
                className="text-red-500 hover:bg-red-50 mt-2"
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
                  <Badge className="bg-green-100 text-green-600">
                    <Plus className="w-3 h-3 mr-1" />
                    Set chat label
                  </Badge>
                </div>
              </div>

              {/* Assign Agent */}
              <div className="border-t border-gray-200 pt-4">
                <div className="flex items-center justify-between">
                  <span className="font-medium text-gray-900">
                    Assign agent
                  </span>
                  <Button variant="outline" size="sm" className="text-gray-600">
                    Agents
                    <ChevronDown className="w-3 h-3 ml-1" />
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Filter Modal */}
      {showFilterModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-start justify-center z-50 pt-20 animate-fadeIn">
          <div className="bg-white rounded-lg shadow-2xl w-[720px] max-h-[80vh] overflow-hidden animate-slideDown">
            {/* Header */}
            <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-gray-900">
                Filter Conversation
              </h2>
              <button
                onClick={() => setShowFilterModal(false)}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6">
              {/* Search Message */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Search Message
                </label>
                <Input
                  placeholder="Search in conversation..."
                  className="w-full"
                />
              </div>

              {/* Date Range */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-3">
                  Date Range
                </label>
                <div className="space-y-4">
                  <div className="relative">
                    <Input
                      type="text"
                      placeholder="Start Date"
                      value={startDate}
                      onFocus={(e) => (e.target.type = 'date')}
                      onBlur={(e) =>
                        !e.target.value && (e.target.type = 'text')
                      }
                      onChange={(e) => setStartDate(e.target.value)}
                      className="w-full pr-10"
                    />
                    <Calendar className="absolute right-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                  </div>
                  <div className="relative">
                    <Input
                      type="text"
                      placeholder="End Date"
                      value={endDate}
                      onFocus={(e) => (e.target.type = 'date')}
                      onBlur={(e) =>
                        !e.target.value && (e.target.type = 'text')
                      }
                      onChange={(e) => setEndDate(e.target.value)}
                      className="w-full pr-10"
                    />
                    <Calendar className="absolute right-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                  </div>
                </div>
              </div>

              {/* Load More Messages Button */}
              <div className="mb-6">
                <button className="w-full py-3 text-green-600 font-medium border-2 border-dashed border-gray-300 rounded-lg hover:border-green-500 hover:bg-green-50 transition-all duration-200 flex items-center justify-center space-x-2">
                  <div className="flex space-x-1">
                    <span
                      className="w-1 h-1 bg-green-600 rounded-full animate-bounce"
                      style={{ animationDelay: '0ms' }}
                    ></span>
                    <span
                      className="w-1 h-1 bg-green-600 rounded-full animate-bounce"
                      style={{ animationDelay: '150ms' }}
                    ></span>
                    <span
                      className="w-1 h-1 bg-green-600 rounded-full animate-bounce"
                      style={{ animationDelay: '300ms' }}
                    ></span>
                  </div>
                  <span>Load More Messages</span>
                </button>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-between">
                <button
                  onClick={handleResetFilters}
                  className="flex items-center space-x-2 text-gray-600 hover:text-gray-800 transition-colors"
                >
                  <div className="w-8 h-8 rounded-full border border-gray-300 flex items-center justify-center hover:border-gray-400 transition-colors">
                    <MoreVertical className="w-4 h-4 rotate-90" />
                  </div>
                  <span className="text-sm font-medium">Reset</span>
                </button>

                <Button
                  onClick={handleApplyFilters}
                  className="bg-green-500 hover:bg-green-600 text-white px-6 py-2.5 rounded-lg font-medium transition-all duration-200 hover:shadow-lg hover:scale-105"
                >
                  Apply Filters
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* CSS Styles for animations */}
      <style jsx>{`
        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: translateY(10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes slideDown {
          from {
            opacity: 0;
            transform: translateY(-20px) scale(0.95);
          }
          to {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }

        @keyframes bounce {
          0%,
          100% {
            transform: translateY(0);
          }
          50% {
            transform: translateY(-4px);
          }
        }

        .animate-fadeIn {
          animation: fadeIn 0.3s ease-out forwards;
          opacity: 0;
        }

        .animate-slideDown {
          animation: slideDown 0.3s cubic-bezier(0.34, 1.56, 0.64, 1) forwards;
        }

        .animate-bounce {
          animation: bounce 0.6s ease-in-out infinite;
        }

        .scroll-smooth {
          scroll-behavior: smooth;
        }

        /* Custom scrollbar styling */
        .overflow-y-auto::-webkit-scrollbar {
          width: 6px;
        }

        .overflow-y-auto::-webkit-scrollbar-track {
          background: #f3f4f6;
        }

        .overflow-y-auto::-webkit-scrollbar-thumb {
          background: #d1d5db;
          border-radius: 3px;
        }

        .overflow-y-auto::-webkit-scrollbar-thumb:hover {
          background: #9ca3af;
        }

        /* Date input styling */
        input[type='date']::-webkit-calendar-picker-indicator {
          opacity: 0;
          cursor: pointer;
        }

        input[type='text']::-webkit-calendar-picker-indicator {
          display: none;
        }
      `}</style>
    </div>
  );
}
