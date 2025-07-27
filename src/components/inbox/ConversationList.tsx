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
  Loader2,
} from 'lucide-react';
import PhoneInput from 'react-phone-number-input';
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

import { useAppDispatch, useAppSelector } from '@/redux/store';
import {
  fetchMessages,
  fetchConversation,
  sendMessage,
  selectConversation,
  selectConversations,
  selectSelectedConversation,
  selectChannels,
  selectMessagesLoading,
  selectMessagesError,
  selectFilteredConversations,
  selectUnreadCount,
  setSearchQuery,
  clearError,
  selectPaginationInfo,
} from '@/redux/messageSlice';

const channels = [{ id: 'all', name: 'All', icon: null }];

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
  const dispatch = useAppDispatch();
  const conversations = useAppSelector(selectFilteredConversations) || [];
  const selectedConversation = useAppSelector(selectSelectedConversation);
  const apiChannels = useAppSelector(selectChannels) || [];
  const loading = useAppSelector(selectMessagesLoading) || false;
  const error = useAppSelector(selectMessagesError);
  const unreadCount = useAppSelector(selectUnreadCount) || 0;
  const paginationInfo = useAppSelector(selectPaginationInfo);

  const [selectedChannel, setSelectedChannel] = useState('all');
  const [searchType, setSearchType] = useState('name');
  const [showAllChatsDropdown, setShowAllChatsDropdown] = useState(false);
  const [selectedChatFilter, setSelectedChatFilter] = useState('All Chats');
  const [showChooseContact, setShowChooseContact] = useState(false);
  const [phoneNumber, setPhoneNumber] = useState('+91');
  const [contactSearchQuery, setContactSearchQuery] = useState('');
  const [localSearchQuery, setLocalSearchQuery] = useState('');
  const [isLoadingMore, setIsLoadingMore] = useState(false);

  const dropdownRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        await dispatch(fetchMessages()).unwrap();
      } catch (error) {
        console.error('Failed to fetch messages:', error);
      }
    };

    fetchData();
  }, [dispatch]);

  useEffect(() => {
    const debounceTimer = setTimeout(() => {
      dispatch(setSearchQuery(localSearchQuery));
    }, 300);

    return () => clearTimeout(debounceTimer);
  }, [localSearchQuery, dispatch]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setShowAllChatsDropdown(false);
      }
    };

    if (showAllChatsDropdown) {
      document.addEventListener('mousedown', handleClickOutside);
      return () =>
        document.removeEventListener('mousedown', handleClickOutside);
    }
  }, [showAllChatsDropdown]);

  useEffect(() => {
    const scrollContainer = scrollContainerRef.current;
    if (!scrollContainer) return;

    const handleScroll = async () => {
      const { scrollTop, scrollHeight, clientHeight } = scrollContainer;
      const scrollThreshold = 200;

      const isNearBottom =
        scrollTop + clientHeight >= scrollHeight - scrollThreshold;
      const canLoadMore = paginationInfo.currentPage < paginationInfo.lastPage;

      if (isNearBottom && canLoadMore && !loading && !isLoadingMore) {
        setIsLoadingMore(true);

        try {
          await dispatch(
            fetchMessages({
              page: paginationInfo.currentPage + 1,
              selectedChannel:
                selectedChannel !== 'all' ? selectedChannel : undefined,
              search: localSearchQuery,
            })
          ).unwrap();
        } catch (error) {
          console.error('Failed to load more conversations:', error);
        } finally {
          setIsLoadingMore(false);
        }
      }
    };

    scrollContainer.addEventListener('scroll', handleScroll);
    return () => scrollContainer.removeEventListener('scroll', handleScroll);
  }, [
    dispatch,
    paginationInfo.currentPage,
    paginationInfo.lastPage,
    loading,
    isLoadingMore,
    selectedChannel,
    localSearchQuery,
  ]);

  const formatTimestamp = (timestamp: string | number) => {
    const date =
      typeof timestamp === 'number'
        ? new Date(timestamp * 1000)
        : new Date(timestamp);

    const now = new Date();
    const diffInHours = (now.getTime() - date.getTime()) / (1000 * 60 * 60);

    if (diffInHours < 24) {
      return date.toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: true,
      });
    } else if (diffInHours < 48) {
      return 'Yesterday';
    } else {
      return date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
      });
    }
  };

  const getConversationStatus = (conversation: any) => {
    return conversation.isActive ? 'active' : 'expired';
  };

  const groupedConversations = React.useMemo(() => {
    if (!conversations || conversations.length === 0) {
      return {};
    }

    return conversations.reduce((acc, conv) => {
      if (!conv || !conv.lastMessageTime) {
        return acc;
      }

      const messageDate = new Date(conv.lastMessageTime);
      const today = new Date();
      const yesterday = new Date(today.getTime() - 24 * 60 * 60 * 1000);

      let dateKey: string;

      if (messageDate.toDateString() === today.toDateString()) {
        dateKey = 'Today';
      } else if (messageDate.toDateString() === yesterday.toDateString()) {
        dateKey = 'Yesterday';
      } else {
        dateKey = messageDate.toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric',
        });
      }

      if (!acc[dateKey]) {
        acc[dateKey] = [];
      }
      acc[dateKey].push(conv);

      return acc;
    }, {} as Record<string, typeof conversations>);
  }, [conversations]);

  const handleConversationSelect = async (conversation: any) => {
    console.log('Selecting conversation:', conversation);

    dispatch(selectConversation(conversation.contact_id || conversation.id));

    if (apiChannels.length > 0) {
      const selectedChannelNumber = apiChannels[0].whatsapp_no;

      console.log('Fetching conversation for:', {
        contactNumber: conversation.contact_number,
        selectedChannel: selectedChannelNumber,
      });

      try {
        await dispatch(
          fetchConversation({
            contactNumber: conversation.contact_number,
            selectedChannel: selectedChannelNumber,
            page: 1,
          })
        ).unwrap();

        console.log('Conversation fetched successfully');
      } catch (error) {
        console.error('Failed to fetch conversation:', error);
      }
    } else {
      console.error('No channels available for fetching conversation');
    }
  };

  const handleSendMessage = async (to: string, message: string) => {
    try {
      await dispatch(
        sendMessage({
          to,
          message,
          type: 'text',
          channel_id:
            selectedChannel !== 'all' ? parseInt(selectedChannel) : undefined,
        })
      ).unwrap();
    } catch (error) {
      console.error('Failed to send message:', error);
    }
  };

  const handleContactSelect = (contactId: number, contactName: string) => {
    setShowChooseContact(false);
    setPhoneNumber('+91');
    setContactSearchQuery('');
    dispatch(selectConversation(contactId));
  };

  const handleBackToChats = () => {
    setShowChooseContact(false);
    setPhoneNumber('+91');
    setContactSearchQuery('');
  };

  const handleNextClick = () => {
    if (phoneNumber.length > 3) {
      console.log('Starting conversation with:', phoneNumber);
      setShowChooseContact(false);
      setPhoneNumber('+91');
      setContactSearchQuery('');
      dispatch(selectConversation(phoneNumber));
    }
  };

  useEffect(() => {
    return () => {
      dispatch(clearError());
    };
  }, [dispatch]);

  if (showChooseContact) {
    return (
      <div className="h-full bg-card border-r border-border flex flex-col">
        {/* Header - Fixed */}
        <div className="flex-shrink-0 p-4 border-b border-border bg-card">
          <div className="flex items-center space-x-3">
            <Button
              variant="ghost"
              size="sm"
              onClick={handleBackToChats}
              className="p-1 hover:bg-accent text-muted-foreground hover:text-foreground"
            >
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <h2 className="font-semibold text-xl text-card-foreground">
              Choose Contact
            </h2>
          </div>
        </div>

        {/* Content - Scrollable */}
        <div className="flex-1 overflow-y-auto scrollbar-hide">
          <div className="p-6 space-y-6">
            {/* Phone Number Input */}
            <div className="space-y-2">
              <label className="block text-sm font-medium text-card-foreground">
                Enter Phone Number
              </label>
              <PhoneInput
                international
                defaultCountry="IN"
                value={phoneNumber}
                onChange={(value) => setPhoneNumber(value || '+91')}
                className="w-full px-3 py-3 phone-input border border-input rounded-lg text-sm focus:ring-2 focus:ring-primary focus:border-primary bg-background text-foreground"
              />
            </div>

            {/* Or Divider */}
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-border" />
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-2 bg-card text-muted-foreground font-medium">
                  Or
                </span>
              </div>
            </div>

            {/* Search Existing Contacts */}
            <div className="space-y-2">
              <label className="block text-sm font-medium text-card-foreground">
                Select Existing Contact
              </label>
              <Select
                onValueChange={(value) => {
                  const conversation = conversations.find(
                    (c) => c.id.toString() === value
                  );
                  if (conversation) {
                    handleContactSelect(
                      conversation.contact_id,
                      conversation.contact_name
                    );
                  }
                }}
              >
                <SelectTrigger className="w-full h-12 text-left focus:ring-2 focus:ring-primary bg-background border-input text-foreground">
                  <SelectValue placeholder="Search existing contacts..." />
                </SelectTrigger>
                <SelectContent className="max-h-60 bg-popover border-border">
                  {conversations.map((conversation) => (
                    <SelectItem
                      key={conversation.id}
                      value={conversation.id.toString()}
                      className="cursor-pointer text-popover-foreground hover:bg-accent"
                    >
                      <div className="flex items-center space-x-3">
                        <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center text-primary-foreground text-sm font-medium">
                          {conversation.contact_name.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <div className="font-medium text-foreground">
                            {conversation.contact_name}
                          </div>
                          <div className="text-sm text-muted-foreground">
                            {conversation.contact_number}
                          </div>
                        </div>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>

        {/* Footer Buttons - Fixed */}
        <div className="flex-shrink-0 p-6 border-t border-border bg-muted/30">
          <div className="flex items-center justify-between space-x-4">
            <Button
              variant="outline"
              onClick={handleBackToChats}
              className="px-6 py-2 h-11 text-base border-border hover:bg-accent text-foreground"
            >
              Cancel
            </Button>
            <Button
              onClick={handleNextClick}
              className="px-6 py-2 h-11 text-base bg-primary hover:bg-primary/90 text-primary-foreground disabled:opacity-50"
              disabled={phoneNumber.length <= 3}
            >
              Start Chat
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className="h-full bg-card border-r border-border flex flex-col"
    >
      {/* Channel Tabs - Fixed */}
      <div className="flex-shrink-0 border-b border-border bg-muted/30">
        <div className="flex">
          {channels.map((channel) => (
            <button
              key={channel.id}
              onClick={() => setSelectedChannel(channel.id)}
              className={`flex-1 px-3 py-3 text-sm font-medium relative transition-colors ${
                selectedChannel === channel.id
                  ? 'text-foreground bg-card border-b-2 border-primary'
                  : 'text-muted-foreground hover:text-foreground hover:bg-accent'
              }`}
            >
              <div className="flex items-center justify-center space-x-1">
                {channel.icon && (
                  <span className="text-base">{channel.icon}</span>
                )}
                <span>{channel.name}</span>
                {channel.badge && (
                  <Badge className="bg-destructive text-destructive-foreground text-xs px-1.5 py-0.5 ml-1">
                    {channel.badge}
                  </Badge>
                )}
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Search Section - Fixed */}
      <div className="flex-shrink-0 p-3 border-b border-border bg-card">
        <div className="space-y-2">
          <div className="flex items-center space-x-2">
            <div className="relative flex-1">
              <Search className="absolute left-2.5 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
              <Input
                placeholder="Search conversations..."
                value={localSearchQuery}
                onChange={(e) => setLocalSearchQuery(e.target.value)}
                className="pl-9 bg-background border-input focus:ring-2 focus:ring-primary focus:border-primary h-9 text-sm text-foreground"
              />
            </div>
            <Select value={searchType} onValueChange={setSearchType}>
              <SelectTrigger className="w-32 bg-background border-input text-foreground focus:ring-2 focus:ring-primary h-9 text-sm">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-popover border-border">
                <SelectItem value="name" className="text-popover-foreground">
                  Name
                </SelectItem>
                <SelectItem
                  value="messages"
                  className="text-popover-foreground"
                >
                  Messages
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      {/* Filter Controls - Fixed */}
      <div
        className="flex-shrink-0 px-3 py-2 border-b border-border relative bg-card"
        ref={dropdownRef}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <button
              onClick={() => setShowAllChatsDropdown(!showAllChatsDropdown)}
              className="flex items-center space-x-1 text-muted-foreground hover:text-foreground transition-colors"
            >
              <span className="font-medium text-sm">{selectedChatFilter}</span>
              {showAllChatsDropdown ? (
                <ChevronUp className="w-3.5 h-3.5" />
              ) : (
                <ChevronDown className="w-3.5 h-3.5" />
              )}
            </button>
            <div className="text-xs text-muted-foreground">
              {conversations.length} • {unreadCount} unread
            </div>
          </div>
          <div className="flex items-center space-x-1.5">
            <Button
              variant="ghost"
              size="sm"
              className="hover:bg-accent text-muted-foreground hover:text-foreground h-8 w-8 p-0"
            >
              <Filter className="w-3.5 h-3.5" />
            </Button>
            <Button
              onClick={() => setShowChooseContact(true)}
              size="sm"
              className="bg-primary hover:bg-primary/90 text-primary-foreground h-8 px-3"
            >
              <Plus className="w-3.5 h-3.5" />
            </Button>
          </div>
        </div>

        {/* Dropdown Menu */}
        {showAllChatsDropdown && (
          <div className="absolute top-full left-4 right-4 mt-1 bg-popover border border-border rounded-lg shadow-lg py-1 z-20 max-h-60 overflow-y-auto scrollbar-hide">
            {chatFilters.map((filter) => (
              <button
                key={filter}
                onClick={() => {
                  setSelectedChatFilter(filter);
                  setShowAllChatsDropdown(false);
                }}
                className={`w-full text-left px-3 py-2 text-sm hover:bg-accent transition-colors ${
                  selectedChatFilter === filter
                    ? 'bg-primary/10 text-primary font-medium'
                    : 'text-popover-foreground'
                }`}
              >
                {filter}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Error Message - Fixed */}
      {error && (
        <div className="flex-shrink-0 p-4 bg-destructive/10 border-l-4 border-destructive text-destructive">
          <div className="flex">
            <div className="flex-1">
              <p className="text-sm font-medium">Error loading conversations</p>
              <p className="text-sm">{error}</p>
            </div>
            <button
              onClick={() => dispatch(fetchMessages())}
              className="text-sm underline hover:no-underline font-medium"
            >
              Try again
            </button>
          </div>
        </div>
      )}

      {/* Loading State - Fixed */}
      {loading && conversations.length === 0 && (
        <div className="flex-shrink-0 flex items-center justify-center p-8">
          <div className="flex items-center space-x-3">
            <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" />
            <span className="text-muted-foreground font-medium">
              Loading conversations...
            </span>
          </div>
        </div>
      )}

      {/* Conversations List - Scrollable */}
      <div
        ref={scrollContainerRef}
        className="flex-1 min-h-0 overflow-y-auto scrollbar-hide"
      >
        {!loading && conversations.length === 0 && (
          <div className="flex flex-col items-center justify-center p-8 text-muted-foreground h-full">
            <div className="text-center">
              <MessageSquare className="w-16 h-16 mb-4 text-muted-foreground/50 mx-auto" />
              <h3 className="text-lg font-medium text-foreground mb-2">
                No conversations yet
              </h3>
              <p className="text-sm text-muted-foreground mb-6">
                Start a new conversation using the + button above
              </p>
              <Button
                onClick={() => setShowChooseContact(true)}
                className="bg-primary hover:bg-primary/90 text-primary-foreground"
              >
                <Plus className="w-4 h-4 mr-2" />
                Start New Chat
              </Button>
            </div>
          </div>
        )}

        {Object.entries(groupedConversations).map(([date, convs]) => (
          <div key={date}>
            {/* Date Header - Sticky */}
            <div className="px-3 py-1.5 text-xs font-medium text-muted-foreground bg-muted/50 border-b border-border sticky top-0 z-10">
              {date}
            </div>

            {/* Conversations for this date */}
            {convs.map((conversation) => {
              const status = getConversationStatus(conversation);
              const isSelected = selectedConversation?.id === conversation.id;

              return (
                <div
                  key={conversation.id}
                  onClick={() => handleConversationSelect(conversation)}
                  className={`flex items-center px-3 py-3.5 hover:bg-accent cursor-pointer border-l-4 transition-all duration-200 ${
                    isSelected
                      ? 'border-primary bg-primary/5'
                      : 'border-transparent'
                  }`}
                >
                  {/* Avatar */}
                  <div className="relative mr-3 flex-shrink-0">
                    <div className="w-10 h-10 bg-primary rounded-full flex items-center justify-center text-primary-foreground font-semibold text-sm">
                      {conversation.contact_name.charAt(0).toUpperCase()}
                    </div>
                    <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-chart-2 rounded-full border-2 border-card"></div>
                  </div>

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    {/* Header Row */}
                    <div className="flex items-center justify-between mb-1.5">
                      <div className="flex items-center space-x-1.5 min-w-0 flex-1">
                        <h4 className="font-semibold text-card-foreground truncate text-sm">
                          {conversation.contact_name}
                        </h4>
                        {conversation.lastMessage?.method === 'bot' && (
                          <Bot className="w-3.5 h-3.5 text-muted-foreground flex-shrink-0" />
                        )}
                      </div>
                      <span className="text-xs text-muted-foreground flex-shrink-0 ml-2 font-medium">
                        {formatTimestamp(conversation.lastMessageTime)}
                      </span>
                    </div>

                    {/* Message and Status Row */}
                    <div className="flex items-center justify-between mt-1">
                      <div className="flex-1 min-w-0 mr-3">
                        <p className="text-xs text-muted-foreground truncate">
                          {conversation.lastMessage?.text || 'No messages yet'}
                        </p>
                      </div>

                      <div className="flex items-center space-x-2 flex-shrink-0">
                        <Badge
                          variant="secondary"
                          className={`text-xs px-2 py-1 font-medium ${
                            status === 'expired'
                              ? 'bg-chart-4/10 text-chart-4 border-chart-4/20'
                              : 'bg-chart-2/10 text-chart-2 border-chart-2/20'
                          }`}
                        >
                          {status === 'expired' ? 'Expired' : 'Active'}
                        </Badge>

                        {conversation.unreadCount > 0 && (
                          <Badge className="bg-destructive text-destructive-foreground text-xs px-2 py-1 min-w-[24px] text-center font-semibold">
                            {conversation.unreadCount > 99
                              ? '99+'
                              : conversation.unreadCount}
                          </Badge>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ))}

        {/* Loading More */}
        {isLoadingMore && (
          <div className="flex items-center justify-center p-6">
            <div className="flex items-center space-x-3">
              <Loader2 className="w-4 h-4 animate-spin text-muted-foreground" />
              <span className="text-sm text-muted-foreground">
                Loading more conversations...
              </span>
            </div>
          </div>
        )}

        {/* End of List */}
        {!loading &&
          !isLoadingMore &&
          conversations.length > 0 &&
          paginationInfo.currentPage >= paginationInfo.lastPage && (
            <div className="flex items-center justify-center p-6 text-muted-foreground">
              <span className="text-sm">
                You've reached the end of your conversations
              </span>
            </div>
          )}
      </div>

      {/* Global Styles */}
      <style jsx>{`
        /* Hide scrollbar */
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

        /* Phone input styling */
        .phone-input input {
          border: none !important;
          outline: none !important;
          box-shadow: none !important;
        }

        .phone-input input:focus {
          border: none !important;
          outline: none !important;
          box-shadow: none !important;
        }

        /* Hover animations */
        .hover-lift:hover {
          transform: translateY(-1px);
          box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
        }

        /* Focus states */
        .focus-ring:focus {
          outline: 2px solid hsl(var(--primary));
          outline-offset: 2px;
        }
      `}</style>
    </div>
  );
}
