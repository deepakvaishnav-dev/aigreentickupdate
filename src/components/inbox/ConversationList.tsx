import React, { useState, useRef, useEffect } from 'react';
import {
  Search,
  Phone,
  MoreVertical,
  X,
  Filter,
  ChevronDown,
  Calendar,
  Users,
  Clock,
  Download,
  Trash2,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Separator } from '@/components/ui/separator';

interface Conversation {
  id: string;
  name: string;
  phone: string;
  lastMessage: string;
  timestamp: string;
  avatar: string;
  isActive: boolean;
  isImportant?: boolean;
  tag?: string;
}

interface ConversationListProps {
  conversations: Conversation[];
  selectedConversation: any;
  onSelectConversation: (conversation: any) => void;
  searchQuery: string;
  onSearchChange: (query: string) => void;
}

function ConversationOptionsPopover({
  isOpen,
  onClose,
  onImportChats,
  onDeleteChat,
  conversation,
  position,
}: {
  isOpen: boolean;
  onClose: () => void;
  onImportChats: (conversationId: string) => void;
  onDeleteChat: (conversationId: string) => void;
  conversation: Conversation;
  position: { top: number; right: number };
}) {
  const popoverRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        popoverRef.current &&
        !popoverRef.current.contains(event.target as Node)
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

  if (!isOpen) return null;

  return (
    <Card
      ref={popoverRef}
      className="fixed w-80 border-0 shadow-xl z-50 overflow-hidden"
      style={{
        top: position.top,
        right: position.right,
      }}
    >
      <CardHeader className="pb-3">
        <div className="flex items-center space-x-3">
          <Avatar className="w-10 h-10">
            <AvatarFallback className="bg-green-500 text-white font-bold">
              {conversation.avatar}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1">
            <h3 className="font-semibold text-gray-900">{conversation.name}</h3>
            <div className="flex items-center space-x-2 mt-1">
              <Phone className="w-3 h-3 text-gray-400" />
              <span className="text-xs text-gray-500">
                {conversation.phone}
              </span>
              {conversation.isImportant && (
                <Badge variant="destructive" className="text-xs">
                  Important
                </Badge>
              )}
            </div>
          </div>
          <Button variant="ghost" size="sm" className="h-6 w-6 p-0">
            <MoreVertical className="w-4 h-4 text-gray-400" />
          </Button>
        </div>
      </CardHeader>

      <CardContent>
        <h4 className="font-medium text-gray-900 mb-3">Conversation Options</h4>

        <div className="space-y-2">
          <Button
            variant="ghost"
            onClick={() => {
              onImportChats(conversation.id);
              onClose();
            }}
            className="w-full justify-start h-auto p-3 hover:bg-blue-50 group"
          >
            <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center group-hover:bg-blue-200 transition-colors mr-3">
              <Download className="w-5 h-5 text-blue-600" />
            </div>
            <div className="text-left">
              <div className="font-medium text-gray-900">Import Chats</div>
              <div className="text-sm text-gray-500">
                Import chats from old Inbox v3
              </div>
            </div>
          </Button>

          <Button
            variant="ghost"
            onClick={() => {
              onDeleteChat(conversation.id);
              onClose();
            }}
            className="w-full justify-start h-auto p-3 hover:bg-red-50 group"
          >
            <div className="w-10 h-10 bg-red-100 rounded-lg flex items-center justify-center group-hover:bg-red-200 transition-colors mr-3">
              <Trash2 className="w-5 h-5 text-red-600" />
            </div>
            <div className="text-left">
              <div className="font-medium text-gray-900">Delete chat</div>
              <div className="text-sm text-gray-500">Remove permanently</div>
            </div>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

export default function ConversationList({
  conversations = [
    {
      id: '1',
      name: 'John Doe',
      phone: '+1 234 567 8900',
      lastMessage: 'Hey, how are you doing today?',
      timestamp: '2m',
      avatar: 'JD',
      isActive: true,
      isImportant: true,
      tag: 'Client',
    },
    {
      id: '2',
      name: 'Sarah Smith',
      phone: '+1 234 567 8901',
      lastMessage: 'Can we schedule a meeting for tomorrow?',
      timestamp: '15m',
      avatar: 'SS',
      isActive: false,
      tag: 'Business',
    },
    {
      id: '3',
      name: 'Mike Johnson',
      phone: '+1 234 567 8902',
      lastMessage: 'Thanks for the quick response!',
      timestamp: '1h',
      avatar: 'MJ',
      isActive: false,
    },
  ],
  selectedConversation,
  onSelectConversation = () => {},
  searchQuery = '',
  onSearchChange = () => {},
}: ConversationListProps) {
  const [showFilterDropdown, setShowFilterDropdown] = useState(false);
  const [filterOrigin, setFilterOrigin] = useState('All');
  const [filterAgent, setFilterAgent] = useState('All');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [activeFiltersCount, setActiveFiltersCount] = useState(0);
  const [activePopover, setActivePopover] = useState<string | null>(null);
  const [popoverPosition, setPopoverPosition] = useState({ top: 0, right: 0 });

  useEffect(() => {
    let count = 0;
    if (filterOrigin !== 'All') count++;
    if (filterAgent !== 'All') count++;
    if (startDate) count++;
    if (endDate) count++;
    setActiveFiltersCount(count);
  }, [filterOrigin, filterAgent, startDate, endDate]);

  const handleResetFilters = () => {
    setFilterOrigin('All');
    setFilterAgent('All');
    setStartDate('');
    setEndDate('');
  };

  const handleApplyFilters = () => {
    setShowFilterDropdown(false);
  };

  const handleMoreVerticalClick = (
    e: React.MouseEvent,
    conversationId: string
  ) => {
    e.stopPropagation();
    const rect = e.currentTarget.getBoundingClientRect();
    setPopoverPosition({
      top: rect.bottom + 5,
      right: window.innerWidth - rect.right,
    });
    setActivePopover(activePopover === conversationId ? null : conversationId);
  };

  const handleImportChats = (conversationId: string) => {
    console.log('Import chats for conversation:', conversationId);
  };

  const handleDeleteChat = (conversationId: string) => {
    console.log('Delete conversation:', conversationId);
  };

  return (
    <div className="w-96 bg-white border-r border-gray-200 flex flex-col">
      {/* Header Section */}
      <div className="p-4 border-b border-gray-100">
        {/* Search Input */}
        <div className="relative mb-4">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
          <Input
            placeholder="find anything"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            className="pl-10 bg-gray-50 border-gray-200"
          />
        </div>

        {/* Filter Buttons */}
        <div className="flex items-center space-x-2">
          <Button className="bg-blue-500/90 hover:bg-blue-600 text-white rounded-full backdrop-blur-sm">
            Import Chats
            <X className="w-3 h-3 ml-2" />
          </Button>

          <Button
            variant="outline"
            className="border-gray-300 rounded-full bg-white/80 backdrop-blur-sm"
          >
            All
          </Button>

          <Button
            variant="outline"
            className="border-gray-300 rounded-full bg-white/80 backdrop-blur-sm"
          >
            Read
          </Button>

          {/* Filter Dropdown */}
          <Popover
            open={showFilterDropdown}
            onOpenChange={setShowFilterDropdown}
          >
            <PopoverTrigger asChild>
              <Button
                variant="outline"
                className={`border-gray-300 rounded-full transition-all duration-300 relative ${
                  showFilterDropdown
                    ? 'bg-gradient-to-r from-green-50 to-emerald-50 border-green-400 text-green-700 shadow-md'
                    : 'hover:bg-gray-50'
                }`}
              >
                <Filter
                  className={`w-3 h-3 mr-1 transition-transform duration-300 ${
                    showFilterDropdown ? 'rotate-180' : ''
                  }`}
                />
                Filter
                {activeFiltersCount > 0 && (
                  <Badge className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full w-5 h-5 p-0 flex items-center justify-center text-xs animate-pulse">
                    {activeFiltersCount}
                  </Badge>
                )}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-80 p-0" align="start">
              <Card className="p-0  shadow-none">
                {/* Filter Header */}
                <CardHeader className="bg-gradient-to-r from-green-500 to-emerald-600 p-2 text-white rounded-t-lg">
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-semibold flex items-center">
                      <Filter className="w-5 h-5 mr-2" />
                      Filter Conversations
                    </h3>
                    <Badge className="text-green-100 bg-green-400/20 border-transparent">
                      {activeFiltersCount} active
                    </Badge>
                  </div>
                </CardHeader>

                {/* Filter Content */}
                <CardContent className="p-4">
                  {/* Origin Filter */}
                  <div className="mb-4">
                    <label className="block text-sm font-semibold text-gray-700 mb-2 flex items-center">
                      <Phone className="w-4 h-4 mr-1 text-gray-500" />
                      Origin
                    </label>
                    <Select
                      value={filterOrigin}
                      onValueChange={setFilterOrigin}
                    >
                      <SelectTrigger className="w-full bg-white/90 backdrop-blur-sm focus:ring-2 focus:ring-green-500">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="All">All Sources</SelectItem>
                        <SelectItem value="WhatsApp">WhatsApp</SelectItem>
                        <SelectItem value="Meta">Meta</SelectItem>
                        <SelectItem value="Direct">Direct</SelectItem>
                        <SelectItem value="Telegram">Telegram</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Agent Filter */}
                  <div className="mb-4">
                    <label className="block text-sm font-semibold text-gray-700 mb-2 flex items-center">
                      <Users className="w-4 h-4 mr-1 text-gray-500" />
                      Assigned Agent
                    </label>
                    <Select value={filterAgent} onValueChange={setFilterAgent}>
                      <SelectTrigger className="w-full bg-white/90 backdrop-blur-sm focus:ring-2 focus:ring-green-500">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="All">All Agents</SelectItem>
                        <SelectItem value="Agent 1">Sarah Johnson</SelectItem>
                        <SelectItem value="Agent 2">Mike Davis</SelectItem>
                        <SelectItem value="Agent 3">Emily Chen</SelectItem>
                        <SelectItem value="Unassigned">Unassigned</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Date Range Filter */}
                  <div className="mb-6">
                    <label className="block text-sm font-semibold text-gray-700 mb-2 flex items-center">
                      <Clock className="w-4 h-4 mr-1 text-gray-500" />
                      Date Range
                    </label>
                    <div className="grid grid-cols-2 gap-3">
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
                          className="pr-10 focus:ring-2 focus:ring-green-500"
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
                          className="pr-10 focus:ring-2 focus:ring-green-500"
                        />
                        <Calendar className="absolute right-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                      </div>
                    </div>
                  </div>

                  {/* Filter Actions */}
                  <div className="flex items-center justify-between gap-3">
                    <Button
                      variant="outline"
                      onClick={handleResetFilters}
                      className="text-red-600 border-red-200 hover:bg-red-50 hover:border-red-300 flex-1"
                    >
                      <X className="w-4 h-4 mr-1" />
                      Reset
                    </Button>
                    <Button
                      onClick={handleApplyFilters}
                      className="bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white flex-1 shadow-md hover:shadow-lg"
                    >
                      Apply Filters
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </PopoverContent>
          </Popover>
        </div>
      </div>

      {/* Conversations List */}
      <div className="flex-1 overflow-y-auto bg-white/30 backdrop-blur-sm">
        {conversations.map((conversation) => (
          <div
            key={conversation.id}
            className={`flex items-start p-4 hover:bg-white/60 cursor-pointer border-l-4 transition-all duration-200 backdrop-blur-sm ${
              conversation.isActive
                ? 'border-green-500 bg-green-50/80'
                : 'border-transparent hover:border-gray-200'
            }`}
            onClick={() => onSelectConversation(conversation)}
          >
            {/* Avatar */}
            <Avatar className="w-12 h-12 mr-3 shadow-md">
              <AvatarFallback className="bg-gradient-to-br from-green-400 to-green-600 text-white font-semibold">
                {conversation.avatar}
              </AvatarFallback>
            </Avatar>

            {/* Conversation Content */}
            <div className="flex-1 min-w-0">
              {/* Header */}
              <div className="flex items-center justify-between mb-1">
                <h4 className="font-medium text-gray-900">
                  {conversation.name}
                </h4>
                <span className="text-xs text-gray-500">
                  {conversation.timestamp}
                </span>
              </div>

              {/* Message and Actions */}
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2 flex-1">
                  <Phone className="w-3 h-3 text-gray-400" />
                  <p className="text-sm text-gray-600 truncate">
                    {conversation.lastMessage}
                  </p>
                </div>
                <div className="flex items-center space-x-2">
                  {conversation.isImportant && (
                    <Badge
                      variant="destructive"
                      className="animate-pulse text-xs"
                    >
                      Important
                    </Badge>
                  )}
                  {conversation.tag && (
                    <Badge variant="secondary" className="text-xs">
                      {conversation.tag}
                    </Badge>
                  )}
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={(e) => handleMoreVerticalClick(e, conversation.id)}
                    className="h-6 w-6 p-0 text-gray-400 hover:text-gray-600"
                  >
                    <MoreVertical className="w-3 h-3" />
                  </Button>
                </div>
              </div>

              {/* Phone Number */}
              <div className="mt-1">
                <p className="text-xs text-gray-500">{conversation.phone}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Conversation Options Popover */}
      {activePopover && (
        <ConversationOptionsPopover
          isOpen={activePopover !== null}
          onClose={() => setActivePopover(null)}
          onImportChats={handleImportChats}
          onDeleteChat={handleDeleteChat}
          conversation={conversations.find((c) => c.id === activePopover)!}
          position={popoverPosition}
        />
      )}

      <style jsx>{`
        /* Date input styling */
        input[type='date']::-webkit-calendar-picker-indicator {
          opacity: 0;
          cursor: pointer;
        }

        input[type='text']::-webkit-calendar-picker-indicator {
          display: none;
        }

        /* Custom scrollbar */
        .overflow-y-auto::-webkit-scrollbar {
          width: 4px;
        }

        .overflow-y-auto::-webkit-scrollbar-track {
          background: #f1f1f1;
        }

        .overflow-y-auto::-webkit-scrollbar-thumb {
          background: #c1c1c1;
          border-radius: 2px;
        }

        .overflow-y-auto::-webkit-scrollbar-thumb:hover {
          background: #a8a8a8;
        }
      `}</style>
    </div>
  );
}
