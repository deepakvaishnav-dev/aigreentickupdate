import React, { useState, useRef, useEffect } from 'react';
import {
  Search,
  Plus,
  ChevronDown,
  ChevronUp,
  Filter,
  ArrowLeft,
  Bot,
  MessageSquare,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

interface Conversation {
  id: string;
  name: string;
  phone: string;
  lastMessage: string;
  timestamp: string;
  status: 'expired' | 'active';
  messageType?: 'bot' | 'user';
  hasBot?: boolean;
  emojis?: string;
}

interface ContactOption {
  name: string;
  phone: string;
  emojis?: string;
}

const conversations: Conversation[] = [
  {
    id: '1',
    name: 'KRUSHNA',
    phone: '918432482806',
    lastMessage: 'Hello to you too! You just triggered an automati...',
    timestamp: '07:01 PM',
    status: 'expired',
    messageType: 'user',
    hasBot: true,
    emojis: '👑 ♨️',
  },
  {
    id: '2',
    name: 'sonu',
    phone: '918379081309',
    lastMessage: 'Cylinder Booking',
    timestamp: '03:01 PM',
    status: 'expired',
    hasBot: true,
  },
  {
    id: '3',
    name: 'Piyush Agrawal',
    phone: '918357950987',
    lastMessage: 'Hi',
    timestamp: '09:06 PM',
    status: 'expired',
  },
  {
    id: '4',
    name: 'Rajat Goyal',
    phone: '919772165018',
    lastMessage: 'Hi',
    timestamp: '09:06 PM',
    status: 'expired',
  },
  {
    id: '5',
    name: 'Shri Balaji Message',
    phone: '919784690987',
    lastMessage: 'Shri Message reacted 😡 to "hi"',
    timestamp: '09:06 PM',
    status: 'expired',
    hasBot: true,
  },
];

const contactOptions: ContactOption[] = [
  { name: 'KRUSHNA', phone: '918432482806', emojis: '👑 ♨️' },
  { name: 'Piyush Agrawal', phone: '918357950987' },
  { name: 'Rajat Goyal', phone: '919772165018' },
  { name: 'sonu', phone: '918379081309' },
  { name: 'Shri Balaji Message', phone: '919784690987' },
];

const channels = [
  { id: 'all', name: 'All', icon: null },
  { id: 'whatsapp', name: 'WhatsApp', icon: '', badge: null },
  { id: 'instagram', name: 'Instagram', icon: '', badge: 'New' },
 
];

const chatFilters = [
  'All Chats',
  'Active chats',
  'CTWA',
  'G-CTWA',
  'Broadcasts',
  'Unassigned',
  'Unread',
  'Last 24 Hours',
];

export default function WATIConversationList() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedChannel, setSelectedChannel] = useState('all');
  const [searchType, setSearchType] = useState('name');
  const [showAllChatsDropdown, setShowAllChatsDropdown] = useState(false);
  const [selectedChatFilter, setSelectedChatFilter] = useState('All Chats');
  const [showContactModal, setShowContactModal] = useState(false);
  const [selectedConversation, setSelectedConversation] = useState<string | null>(null);
  const [phoneNumber, setPhoneNumber] = useState('+91');
  
  // Refs for dropdown positioning
  const dropdownRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setShowAllChatsDropdown(false);
      }
    };

    if (showAllChatsDropdown) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }
  }, [showAllChatsDropdown]);

  const filteredConversations = conversations.filter(conv =>
    conv.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    conv.phone.includes(searchQuery)
  );

  const groupedConversations = filteredConversations.reduce((acc, conv) => {
    const today = new Date().toDateString();
    const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000).toDateString();
    
    // For demo, we'll use simple logic
    if (conv.id === '1') {
      acc['Today'] = acc['Today'] || [];
      acc['Today'].push(conv);
    } else if (conv.id === '2') {
      acc['Yesterday'] = acc['Yesterday'] || [];
      acc['Yesterday'].push(conv);
    } else if (conv.id === '3' || conv.id === '4') {
      acc['Jul 9th'] = acc['Jul 9th'] || [];
      acc['Jul 9th'].push(conv);
    } else {
      acc['Jul 8th'] = acc['Jul 8th'] || [];
      acc['Jul 8th'].push(conv);
    }
    
    return acc;
  }, {} as Record<string, Conversation[]>);

  const handleContactSelect = (contact: ContactOption) => {
    setShowContactModal(false);
    setPhoneNumber('+91');
    // Handle contact selection
    console.log('Selected contact:', contact);
  };

  const ContactModal = () => {
    if (!showContactModal) return null;

    return (
      <div className="absolute inset-0 bg-black/20 backdrop-blur-sm z-50 flex items-start justify-center pt-20">
        <div className="bg-white rounded-lg w-full max-w-sm mx-4 shadow-xl">
          <div className="p-4 border-b">
            <div className="flex items-center space-x-3">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowContactModal(false)}
                className="p-0"
              >
                <ArrowLeft className="w-5 h-5" />
              </Button>
              <h2 className="font-semibold text-lg">Choose Contact</h2>
            </div>
          </div>
          
          <div className="p-4 space-y-4">
            <div className="flex items-center space-x-2">
              <div className="flex items-center space-x-1">
                <span className="text-2xl">🇮🇳</span>
              </div>
              <Input
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
                placeholder="+91"
                className="flex-1"
              />
            </div>
            
            <div className="text-center text-gray-500">Or</div>
            
            <div className="relative">
              <Input
                placeholder="Search contacts..."
                className="w-full"
              />
              <ChevronDown className="absolute right-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
            </div>
            
            <div className="max-h-60 overflow-y-auto space-y-1">
              {contactOptions.map((contact, index) => (
                <div
                  key={index}
                  onClick={() => handleContactSelect(contact)}
                  className="p-3 hover:bg-gray-50 cursor-pointer rounded border-b border-gray-100"
                >
                  <div className="font-medium text-gray-900">
                    {contact.name} {contact.emojis} ({contact.phone})
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div ref={containerRef} className="w-100 bg-white border-r border-gray-200 flex flex-col h-screen relative">
     
      <div className="flex border-b border-gray-200 bg-gray-50">
        {channels.map((channel) => (
          <button
            key={channel.id}
            onClick={() => setSelectedChannel(channel.id)}
            className={`flex-1 px-3 py-3 text-sm font-medium relative ${
              selectedChannel === channel.id
                ? 'text-gray-900 bg-white border-b-2 border-blue-500'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            <div className="flex items-center justify-center space-x-1">
              {channel.icon && <span>{channel.icon}</span>}
              <span>{channel.name}</span>
              {channel.badge && (
                <Badge className="bg-red-500 text-white text-xs px-1 py-0">
                  {channel.badge}
                </Badge>
              )}
            </div>
          </button>
        ))}
      </div>

      {/* Search Section */}
      <div className="p-4 border-b border-gray-200 space-y-3">
        <div className="flex items-center space-x-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <Input
              placeholder="Search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 bg-gray-50 border-gray-200"
            />
          </div>
          <Select value={searchType} onValueChange={setSearchType}>
            <SelectTrigger className="w-32 bg-gray-50">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="name">Name or Phone</SelectItem>
              <SelectItem value="messages">Messages</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Chat Filter Dropdown - Fixed positioning */}
      <div className="px-4 py-2 border-b border-gray-200 relative" ref={dropdownRef}>
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <button
              onClick={() => setShowAllChatsDropdown(!showAllChatsDropdown)}
              className="flex items-center space-x-1 text-gray-700 hover:text-gray-900"
            >
              <span className="font-medium">{selectedChatFilter}</span>
              {showAllChatsDropdown ? (
                <ChevronUp className="w-4 h-4" />
              ) : (
                <ChevronDown className="w-4 h-4" />
              )}
            </button>
            <div className="text-sm text-gray-500">
              {filteredConversations.length} Chats • 0 Unread
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <Button variant="ghost" size="sm">
              <Filter className="w-4 h-4" />
            </Button>
            <Button
              onClick={() => setShowContactModal(true)}
              size="sm"
              className="bg-green-500 hover:bg-green-600 text-white"
            >
              <Plus className="w-4 h-4" />
            </Button>
          </div>
        </div>
        
        {/* Dropdown - Positioned within container */}
        {showAllChatsDropdown && (
          <div className="absolute top-full left-4 right-4 mt-1 bg-white border border-gray-200 rounded-lg shadow-lg py-1 z-20 max-h-60 overflow-y-auto">
            {chatFilters.map((filter) => (
              <button
                key={filter}
                onClick={() => {
                  setSelectedChatFilter(filter);
                  setShowAllChatsDropdown(false);
                }}
                className={`w-full text-left px-3 py-2 text-sm hover:bg-gray-50 transition-colors ${
                  selectedChatFilter === filter ? 'bg-blue-50 text-blue-600' : 'text-gray-700'
                }`}
              >
                {filter}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Conversations List */}
      <div className="flex-1 overflow-y-auto">
        {Object.entries(groupedConversations).map(([date, convs]) => (
          <div key={date}>
            <div className="px-4 py-2 text-sm font-medium text-gray-600 bg-gray-50 border-b border-gray-100 sticky top-0 z-10">
              {date}
            </div>
            {convs.map((conversation) => (
              <div
                key={conversation.id}
                onClick={() => setSelectedConversation(conversation.id)}
                className={`flex items-start p-4 hover:bg-gray-50 cursor-pointer border-l-4 transition-colors ${
                  selectedConversation === conversation.id
                    ? 'border-green-500 bg-green-50'
                    : 'border-transparent'
                }`}
              >
                <div className="relative mr-3">
                  <div className="w-10 h-10 bg-green-500 rounded-full flex items-center justify-center text-white font-bold text-sm">
                    {conversation.name.charAt(0)}
                  </div>
                  <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-400 rounded-full border-2 border-white"></div>
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-1">
                    <div className="flex items-center space-x-2">
                      <h4 className="font-medium text-gray-900 truncate">
                        {conversation.name} {conversation.emojis}
                      </h4>
                      {conversation.hasBot && (
                        <Bot className="w-4 h-4 text-gray-400" />
                      )}
                      {conversation.messageType === 'user' && (
                        <MessageSquare className="w-4 h-4 text-gray-400" />
                      )}
                    </div>
                  </div>

                  <p className="text-sm text-gray-600 truncate mb-1">
                    {conversation.lastMessage}
                  </p>

                  <div className="flex items-center justify-between">
                    <Badge 
                      className={`text-xs px-2 py-1 ${
                        conversation.status === 'expired'
                          ? 'bg-orange-100 text-orange-800'
                          : 'bg-green-100 text-green-800'
                      }`}
                    >
                      {conversation.status === 'expired' ? 'Expired' : 'Active'}
                    </Badge>
                    <span className="text-xs text-gray-500">
                      {conversation.timestamp}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ))}
      </div>

      {/* Contact Modal - Positioned within container */}
      <ContactModal />
    </div>
  );
}