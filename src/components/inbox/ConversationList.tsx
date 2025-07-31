import React, { useState, useRef, useEffect } from 'react';
import {
  Search,
  Plus,
  ArrowLeft,
  Bot,
  MessageSquare,
  Loader2,
  MoreHorizontal,
  AlertCircle,
  Users,
  Zap,
  Archive,
  Check,
  CheckCheck,
  User,
  Phone,
  Video,
  File,
  Music,
} from 'lucide-react';
import PhoneInput from 'react-phone-number-input';
import 'react-phone-number-input/style.css';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { useAppDispatch, useAppSelector } from '@/redux/store';

// Import your existing selectors
import {
  fetchMessages,
  fetchConversation,
  selectConversation,
  selectSelectedConversation,
  selectFilteredConversations,
  selectChannels,
  selectMessagesLoading,
  selectMessagesError,
  selectPaginationInfo,
  setSearchQuery,
  clearError,
  markConversationAsRead,
  selectSocketConnected,
  selectUnreadMessagesCount,
  selectIsContactTyping,
  selectIsContactOnline,
} from '@/redux/messageSlice';

// Import socket hook
import { useSocket } from '@/hooks/useSocket';

const channels = [
  { id: 'all', name: 'All', icon: MessageSquare, description: 'All messages' },
  {
    id: 'unread',
    name: 'Unread',
    icon: AlertCircle,
    description: 'Unread messages',
  },
  { id: 'active', name: 'Active', icon: Zap, description: 'Active chats' },
  {
    id: 'archived',
    name: 'Archived',
    icon: Archive,
    description: 'Archived chats',
  },
];

const ContactAvatar = ({ contact, size = 48, className = '' }) => {
  const [imageError, setImageError] = useState(false);
  const [imageLoading, setImageLoading] = useState(false);

  const avatarUrl =
    contact.avatar ||
    contact.profile_picture ||
    contact.profilePicture ||
    contact.image ||
    contact.photo ||
    contact.picture ||
    contact.profile_image ||
    contact.avatar_url;

  // Get initials from contact name
  const contactName =
    contact.contact_name ||
    contact.name ||
    contact.display_name ||
    contact.first_name ||
    'Unknown';

  const initials = contactName.charAt(0)?.toUpperCase() || '?';

  const handleImageLoad = () => {
    setImageLoading(false);
    setImageError(false);
  };

  const handleImageError = () => {
    setImageLoading(false);
    setImageError(true);
  };

  // Set loading state when we have a URL
  React.useEffect(() => {
    if (avatarUrl && !imageError) {
      setImageLoading(true);
    } else {
      setImageLoading(false);
    }
  }, [avatarUrl, imageError]);

  return (
    <div
      className={`relative overflow-hidden rounded-full bg-[#25d366] flex items-center justify-center transition-transform duration-200 ease-[cubic-bezier(0.4,0,0.2,1)] hover:scale-[1.02] ${className}`}
      style={{ width: size, height: size }}
    >
      {avatarUrl && !imageError ? (
        <>
          {imageLoading && (
            <div className="flex items-center justify-center w-full h-full font-semibold text-white text-base uppercase tracking-wide bg-gradient-to-r from-slate-300 via-slate-300/50 to-slate-300 bg-[length:200%_100%] animate-[shimmer_2s_infinite] bg-[position:200%_0]">
              {initials}
            </div>
          )}
          <img
            src={avatarUrl}
            alt={contactName}
            onLoad={handleImageLoad}
            onError={handleImageError}
            className={`w-full h-full object-cover transition-transform duration-200 ease-[cubic-bezier(0.4,0,0.2,1)] hover:scale-105 ${
              imageLoading ? 'hidden' : 'block'
            }`}
            crossOrigin="anonymous"
          />
        </>
      ) : (
        <div className="flex items-center justify-center w-full h-full font-semibold text-white text-base uppercase tracking-wide">
          {initials}
        </div>
      )}
    </div>
  );
};

export default function ConversationList({
  onSelectConversation,
  currentUser,
}) {
  const dispatch = useAppDispatch();

  // Your existing selectors with safe fallbacks
  const conversations = useAppSelector(selectFilteredConversations) || [];
  const selectedConversation = useAppSelector(selectSelectedConversation);
  const apiChannels = useAppSelector(selectChannels) || [];
  const loading = useAppSelector(selectMessagesLoading) || false;
  const error = useAppSelector(selectMessagesError);
  const paginationInfo = useAppSelector(selectPaginationInfo);

  const socketConnected = useAppSelector((state) => {
    try {
      return selectSocketConnected(state);
    } catch {
      return false;
    }
  });

  const totalUnreadCount = useAppSelector((state) => {
    try {
      return selectUnreadMessagesCount(state);
    } catch {
      return 0;
    }
  });

  const allTypingUsers = useAppSelector((state) => {
    try {
      return state.messages?.typingUsers || {};
    } catch {
      return {};
    }
  });

  const allOnlineUsers = useAppSelector((state) => {
    try {
      return state.messages?.onlineUsers || {};
    } catch {
      return {};
    }
  });

  // Helper functions for status
  const isContactTyping = (contactNumber) => {
    return allTypingUsers[contactNumber] || false;
  };

  const isContactOnline = (contactNumber) => {
    return allOnlineUsers[contactNumber] || false;
  };

  // Socket connection with enhanced error handling
  const { isConnected, connectionInfo } = useSocket(currentUser);

  const [selectedChannel, setSelectedChannel] = useState('all');
  const [showChooseContact, setShowChooseContact] = useState(false);
  const [phoneNumber, setPhoneNumber] = useState('+91');
  const [contactSearchQuery, setContactSearchQuery] = useState('');
  const [localSearchQuery, setLocalSearchQuery] = useState('');
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [prefetchedPages, setPrefetchedPages] = useState(new Set());
  const [connectionAttempts, setConnectionAttempts] = useState(0);
  const [searchTimeout, setSearchTimeout] = useState(null);

  const dropdownRef = useRef(null);
  const containerRef = useRef(null);
  const scrollContainerRef = useRef(null);

  // Debug: Log conversation data structure (remove in production)
  React.useEffect(() => {
    if (conversations.length > 0) {
      console.log('Conversation data structure:', conversations[0]);
      console.log('Available properties:', Object.keys(conversations[0]));
    }
  }, [conversations]);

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

  // Enhanced debounced search with API call
  useEffect(() => {
    // Clear existing timeout
    if (searchTimeout) {
      clearTimeout(searchTimeout);
    }

    // Set new timeout for API search
    const newTimeout = setTimeout(async () => {
      console.log('Searching for:', localSearchQuery);

      try {
        // Reset to page 1 when searching
        await dispatch(
          fetchMessages({
            page: 1,
            search: localSearchQuery.trim() || undefined, // Only pass search if not empty
            selectedChannel:
              selectedChannel !== 'all' ? selectedChannel : undefined,
            per_page: 15,
          })
        ).unwrap();
      } catch (error) {
        console.error('Search failed:', error);
      }
    }, 500); // 500ms debounce for API calls

    setSearchTimeout(newTimeout);

    // Cleanup timeout on component unmount or dependency change
    return () => {
      if (newTimeout) {
        clearTimeout(newTimeout);
      }
    };
  }, [localSearchQuery, selectedChannel, dispatch]);

  useEffect(() => {
    setPrefetchedPages(new Set());
  }, [selectedChannel, localSearchQuery]);

  // Enhanced connection monitoring
  useEffect(() => {
    if (!isConnected && connectionAttempts < 5) {
      const retryTimer = setTimeout(() => {
        setConnectionAttempts((prev) => prev + 1);
        // Trigger reconnection logic here if available
      }, 2000 * Math.pow(2, connectionAttempts)); // Exponential backoff

      return () => clearTimeout(retryTimer);
    } else if (isConnected) {
      setConnectionAttempts(0);
    }
  }, [isConnected, connectionAttempts]);

  // Enhanced smooth scroll handling with momentum
  useEffect(() => {
    const scrollContainer = scrollContainerRef.current;
    if (!scrollContainer) return;

    let isScrolling = false;
    let scrollTimeout;

    const handleScroll = async () => {
      if (isScrolling) return;

      const { scrollTop, scrollHeight, clientHeight } = scrollContainer;
      const scrollThreshold = 400;
      const prefetchThreshold = 800;

      const distanceFromBottom = scrollHeight - (scrollTop + clientHeight);
      const isNearBottom = distanceFromBottom <= scrollThreshold;
      const isPrefetchZone = distanceFromBottom <= prefetchThreshold;

      const canLoadMore = paginationInfo.currentPage < paginationInfo.lastPage;
      const nextPage = paginationInfo.currentPage + 1;

      if (isNearBottom && canLoadMore && !loading && !isLoadingMore) {
        isScrolling = true;
        setIsLoadingMore(true);

        try {
          await dispatch(
            fetchMessages({
              page: nextPage,
              selectedChannel:
                selectedChannel !== 'all' ? selectedChannel : undefined,
              search: localSearchQuery.trim() || undefined,
              per_page: 15,
            })
          ).unwrap();
        } catch (error) {
          console.error('Failed to load more conversations:', error);
        } finally {
          setIsLoadingMore(false);
          isScrolling = false;
        }
      }
    };

    // Use requestAnimationFrame for smoother scroll handling
    const throttledScroll = () => {
      if (scrollTimeout) clearTimeout(scrollTimeout);
      scrollTimeout = setTimeout(() => {
        requestAnimationFrame(handleScroll);
      }, 16); // ~60fps
    };

    scrollContainer.addEventListener('scroll', throttledScroll, {
      passive: true,
    });

    return () => {
      scrollContainer.removeEventListener('scroll', throttledScroll);
      if (scrollTimeout) clearTimeout(scrollTimeout);
    };
  }, [
    dispatch,
    paginationInfo,
    loading,
    isLoadingMore,
    selectedChannel,
    localSearchQuery,
    prefetchedPages,
  ]);

  // Handle channel change and trigger new search
  const handleChannelChange = async (channelId) => {
    setSelectedChannel(channelId);

    try {
      await dispatch(
        fetchMessages({
          page: 1,
          search: localSearchQuery.trim() || undefined,
          selectedChannel: channelId !== 'all' ? channelId : undefined,
          per_page: 15,
        })
      ).unwrap();
    } catch (error) {
      console.error('Failed to fetch messages for channel:', error);
    }
  };

  // Utility functions
  const formatTimestamp = (timestamp) => {
    const date =
      typeof timestamp === 'number'
        ? new Date(timestamp * 1000)
        : new Date(timestamp);
    const now = new Date();
    const diffInHours = (now.getTime() - date.getTime()) / (1000 * 60 * 60);
    const diffInMinutes = diffInHours * 60;

    if (diffInMinutes < 1) return 'now';
    if (diffInMinutes < 60) return `${Math.floor(diffInMinutes)}m`;
    if (diffInHours < 24)
      return date.toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
      });
    if (diffInHours < 48) return 'Yesterday';
    if (diffInHours < 168)
      return date.toLocaleDateString('en-US', { weekday: 'short' });
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  const getMessageStatusIcon = (message) => {
    if (!message) return null;
    switch (message.status) {
      case 'sent':
        return <Check className="w-3 h-3 text-muted-foreground" />;
      case 'delivered':
        return <CheckCheck className="w-3 h-3 text-muted-foreground" />;
      case 'read':
        return <CheckCheck className="w-3 h-3 text-blue-500" />;
      default:
        return null;
    }
  };

  const truncateMessage = (text, maxLength = 35) => {
    if (!text) return 'No messages yet';
    return text.length > maxLength
      ? text.substring(0, maxLength) + '...'
      : text;
  };

  const getMessagePreview = (message) => {
    if (!message) return 'No messages yet';
    if (message.is_media === '1') {
      switch (message.method) {
        case 'image':
          return '📷 Photo';
        case 'video':
          return '🎥 Video';
        case 'document':
          return '📄 Document';
        case 'audio':
          return '🎵 Audio';
        default:
          return '📎 Media';
      }
    }
    return truncateMessage(message.text);
  };

  // Enhanced conversation sorting
  const sortedConversations = React.useMemo(() => {
    if (!conversations || conversations.length === 0) return [];
    return [...conversations].sort((a, b) => {
      if (a.unreadCount > 0 && b.unreadCount === 0) return -1;
      if (a.unreadCount === 0 && b.unreadCount > 0) return 1;
      const timeA = new Date(a.lastMessageTime).getTime();
      const timeB = new Date(b.lastMessageTime).getTime();
      return timeB - timeA;
    });
  }, [conversations]);

  // Your existing handlers
  const handleConversationSelect = async (conversation) => {
    console.log('Selecting conversation:', conversation);

    try {
      dispatch(markConversationAsRead(conversation.contact_number));
    } catch (error) {
      console.warn('markConversationAsRead action not available:', error);
    }

    dispatch(selectConversation(conversation.contact_id || conversation.id));

    if (apiChannels.length > 0) {
      const selectedChannelNumber = apiChannels[0].whatsapp_no;
      try {
        await dispatch(
          fetchConversation({
            contactNumber: conversation.contact_number,
            selectedChannel: selectedChannelNumber,
            page: 1,
          })
        ).unwrap();
      } catch (error) {
        console.error('Failed to fetch conversation:', error);
      }
    }

    onSelectConversation?.(conversation);
  };

  const handleContactSelect = (contactId, contactName) => {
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
      if (searchTimeout) {
        clearTimeout(searchTimeout);
      }
    };
  }, [dispatch, searchTimeout]);

  if (showChooseContact) {
    return (
      <div className="h-full border-r border-border flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex-shrink-0 p-4 border-b border-border">
          <div className="flex items-center space-x-3">
            <Button
              variant="ghost"
              size="sm"
              onClick={handleBackToChats}
              className="p-2 hover:bg-accent text-muted-foreground hover:text-foreground"
            >
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <div>
              <h2 className="font-semibold text-lg text-foreground">
                New chat
              </h2>
              <p className="text-sm text-muted-foreground">
                {conversations.length} contacts
              </p>
            </div>
          </div>
        </div>

        {/* Search */}
        <div className="flex-shrink-0 p-4 border-b border-border">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
            <Input
              placeholder="Search contacts..."
              value={contactSearchQuery}
              onChange={(e) => setContactSearchQuery(e.target.value)}
              className="pl-10 border-input"
            />
          </div>
        </div>

        {/* Phone Number Input */}
        <div className="flex-shrink-0 p-4 border-b border-border">
          <div className="space-y-3">
            <div className="flex items-center space-x-3 p-3 hover:bg-accent cursor-pointer rounded-lg">
              <div className="w-10 h-10 bg-primary rounded-full flex items-center justify-center">
                <Users className="w-5 h-5 text-primary-foreground" />
              </div>
              <div className="flex-1">
                <p className="font-medium text-foreground">New group</p>
              </div>
            </div>
            <div className="flex items-center space-x-3 p-3 hover:bg-accent cursor-pointer rounded-lg">
              <div className="w-10 h-10 bg-primary rounded-full flex items-center justify-center">
                <Plus className="w-5 h-5 text-primary-foreground" />
              </div>
              <div className="flex-1">
                <p className="font-medium text-foreground">New contact</p>
                <PhoneInput
                  international
                  defaultCountry="IN"
                  value={phoneNumber}
                  onChange={(value) => setPhoneNumber(value || '+91')}
                  className="text-sm text-muted-foreground mt-1"
                />
              </div>
              {phoneNumber.length > 3 && (
                <Button size="sm" onClick={handleNextClick}>
                  <MessageSquare className="w-4 h-4" />
                </Button>
              )}
            </div>
          </div>
        </div>

        {/* Contact List */}
        <div className="flex-1 overflow-y-auto scrollbar-none -webkit-overflow-scrolling-touch scroll-smooth transform-gpu will-change-scroll backface-hidden">
          <div className="p-4">
            <h3 className="text-sm font-medium text-muted-foreground mb-3 uppercase tracking-wide">
              Contacts on WhatsApp
            </h3>
            <div className="space-y-1">
              {conversations
                .filter(
                  (conv) =>
                    !contactSearchQuery ||
                    conv.contact_name
                      .toLowerCase()
                      .includes(contactSearchQuery.toLowerCase()) ||
                    conv.contact_number.includes(contactSearchQuery)
                )
                .map((conversation) => (
                  <div
                    key={conversation.id}
                    onClick={() =>
                      handleContactSelect(
                        conversation.contact_id || conversation.id,
                        conversation.contact_name
                      )
                    }
                    className="flex items-center space-x-3 p-3 rounded-lg hover:bg-accent cursor-pointer transition-all duration-200 ease-[cubic-bezier(0.4,0,0.2,1)]"
                  >
                    <ContactAvatar contact={conversation} size={40} />
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-foreground truncate">
                        {conversation.contact_name}
                      </p>
                      <p className="text-sm text-muted-foreground truncate">
                        {conversation.contact_number}
                      </p>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className="h-full border-r border-border flex flex-col overflow-hidden"
    >
      {/* Header with Simple Connection Status */}
      <div className="flex-shrink-0 p-4 border-b border-border">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-3">
            <h1 className="text-2xl font-semibold text-foreground">Chats</h1>

            {/* Simple Connection Dot */}
            <div className="flex items-center space-x-2">
              <div
                className={`w-2 h-2 rounded-full transition-all duration-300 ease-[cubic-bezier(0.4,0,0.2,1)] animate-pulse ${
                  isConnected
                    ? 'bg-[#25d366] shadow-[0_0_6px_rgba(37,211,102,0.3)] animate-[connectionPulse_2s_ease-in-out_infinite]'
                    : 'bg-red-500 animate-[disconnectedBlink_1s_ease-in-out_infinite]'
                }`}
                title={
                  isConnected
                    ? 'Connected'
                    : `Disconnected (${connectionAttempts} attempts)`
                }
              />
              {totalUnreadCount > 0 && (
                <Badge className="bg-[#25d366] text-white text-xs h-5 px-2 shadow-[0_0_8px_rgba(37,211,102,0.4)] animate-[unreadPulse_2s_ease-in-out_infinite]">
                  {totalUnreadCount > 99 ? '99+' : totalUnreadCount}
                </Badge>
              )}
            </div>
          </div>

          <div className="flex items-center space-x-1">
            <Button variant="ghost" size="sm" className="h-9 w-9 p-0">
              <MoreHorizontal className="w-5 h-5" />
            </Button>
            <Button
              onClick={() => setShowChooseContact(true)}
              size="sm"
              className="h-9 w-9 p-0"
              disabled={!isConnected}
            >
              <Plus className="w-5 h-5" />
            </Button>
          </div>
        </div>

        {/* Search with Loading Indicator */}
        <div className="relative mb-4">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
          <Input
            placeholder="Search or start new chat"
            value={localSearchQuery}
            onChange={(e) => setLocalSearchQuery(e.target.value)}
            className="pl-10 bg-muted/30 border-0 focus-visible:ring-1 focus-visible:ring-primary"
          />
          {loading && localSearchQuery && (
            <Loader2 className="absolute right-3 top-1/2 transform -translate-y-1/2 w-4 h-4 animate-spin text-muted-foreground" />
          )}
        </div>

        {/* Filter Tabs */}
        <div className="flex space-x-0 mb-2">
          {channels.map((channel) => (
            <button
              key={channel.id}
              onClick={() => handleChannelChange(channel.id)}
              className={`px-4 py-2 text-sm font-medium rounded-full transition-colors ease-[cubic-bezier(0.4,0,0.2,1)] duration-200 ${
                selectedChannel === channel.id
                  ? 'bg-primary text-primary-foreground'
                  : 'text-muted-foreground hover:text-foreground hover:bg-accent'
              }`}
              disabled={loading}
            >
              {channel.name}
            </button>
          ))}
        </div>
      </div>

      {/* Enhanced Connection Status Banner */}
      {!isConnected && (
        <div className="bg-red-500/10 backdrop-blur border border-red-500/20 rounded-lg p-2 mx-4 mb-2">
          <div className="flex items-center">
            <div className="w-4 h-4 bg-red-500 rounded-full mr-2 animate-pulse" />
            <div className="flex-1">
              <p className="text-sm font-medium text-red-700">
                Connection lost
              </p>
              <p className="text-xs text-red-600">
                Attempting to reconnect... (Attempt {connectionAttempts}/5)
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Error Message */}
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

      {/* Loading State */}
      {loading && conversations.length === 0 && (
        <div className="flex-shrink-0 flex items-center justify-center p-8">
          <div className="flex items-center space-x-3">
            <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" />
            <span className="text-muted-foreground">
              {localSearchQuery ? 'Searching...' : 'Loading chats...'}
            </span>
          </div>
        </div>
      )}

      {/* No Search Results */}
      {!loading && conversations.length === 0 && localSearchQuery && (
        <div className="flex flex-col items-center justify-center p-8 text-center h-full">
          <div className="w-20 h-20 bg-muted rounded-full flex items-center justify-center mb-4">
            <Search className="w-10 h-10 text-muted-foreground" />
          </div>
          <h3 className="text-lg font-medium text-foreground mb-2">
            No results found
          </h3>
          <p className="text-sm text-muted-foreground mb-6 max-w-sm">
            No conversations found for "{localSearchQuery}". Try a different
            search term.
          </p>
          <Button
            onClick={() => setLocalSearchQuery('')}
            variant="outline"
            size="sm"
          >
            Clear search
          </Button>
        </div>
      )}

      {/* Conversations List - Ultra Smooth Scrolling */}
      <div
        ref={scrollContainerRef}
        className="flex-1 min-h-0 overflow-y-auto scrollbar-none -webkit-overflow-scrolling-touch scroll-smooth transform-gpu will-change-scroll backface-hidden"
      >
        {!loading && conversations.length === 0 && !localSearchQuery && (
          <div className="flex flex-col items-center justify-center p-8 text-center h-full">
            <div className="w-20 h-20 bg-muted rounded-full flex items-center justify-center mb-4">
              <MessageSquare className="w-10 h-10 text-muted-foreground" />
            </div>
            <h3 className="text-lg font-medium text-foreground mb-2">
              No chats yet
            </h3>
            <p className="text-sm text-muted-foreground mb-6 max-w-sm">
              Start a conversation with your contacts to see them here.
            </p>
            <Button
              onClick={() => setShowChooseContact(true)}
              className="bg-primary hover:bg-primary/90 text-primary-foreground"
              disabled={!isConnected}
            >
              <Plus className="w-4 h-4 mr-2" />
              Start new chat
            </Button>
          </div>
        )}

        {/* Enhanced Conversation List - WhatsApp Style */}
        {sortedConversations.map((conversation) => {
          const isSelected = selectedConversation?.id === conversation.id;
          const isTyping = isContactTyping(conversation.contact_number);
          const isOnline = isContactOnline(conversation.contact_number);

          return (
            <div
              key={conversation.id}
              onClick={() => handleConversationSelect(conversation)}
              className={`flex items-center px-4 py-3 cursor-pointer relative group transition-all duration-150 ease-[cubic-bezier(0.4,0,0.2,1)] border-l-3 border-transparent transform-gpu will-change-transform backface-hidden hover:bg-accent hover:border-l-primary/30 hover:translate-x-0.5 active:translate-x-0 active:scale-[0.98] ${
                isSelected ? 'bg-accent border-l-primary' : ''
              } ${conversation.unreadCount > 0 ? 'border-l-[#25d366]' : ''}`}
            >
              {/* Enhanced Avatar with Status Indicators */}
              <div className="relative mr-3 flex-shrink-0">
                <ContactAvatar contact={conversation} size={48} />

                {/* Online Status Indicator */}
                {(conversation.isActive || isOnline) && (
                  <div className="absolute bottom-0 right-0 w-3.5 h-3.5 bg-[#25d366] border-2 border-white rounded-full shadow-[0_0_6px_rgba(37,211,102,0.4)] animate-[onlinePulse_2s_ease-in-out_infinite] z-10" />
                )}

                {/* Typing Indicator */}
                {isTyping && (
                  <div className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-[#128c7e] border-2 border-white rounded-full flex items-center justify-center animate-[typingPulse_1s_ease-in-out_infinite] z-10">
                    <div className="flex gap-0.5">
                      <div className="w-0.5 h-0.5 bg-white rounded-full animate-[typingDots_1.4s_ease-in-out_infinite_0s]" />
                      <div className="w-0.5 h-0.5 bg-white rounded-full animate-[typingDots_1.4s_ease-in-out_infinite_0.2s]" />
                      <div className="w-0.5 h-0.5 bg-white rounded-full animate-[typingDots_1.4s_ease-in-out_infinite_0.4s]" />
                    </div>
                  </div>
                )}
              </div>

              {/* Content */}
              <div className="flex-1 min-w-0">
                {/* Header Row */}
                <div className="flex items-center justify-between mb-1">
                  <div className="flex items-center space-x-2 min-w-0 flex-1">
                    <h4 className="font-medium text-foreground truncate">
                      {conversation.contact_name}
                    </h4>

                    {/* Simple online indicator dot */}
                    {isOnline && (
                      <div
                        className="w-2 h-2 bg-[#25d366] rounded-full flex-shrink-0"
                        title="Online"
                      />
                    )}
                  </div>

                  <div className="flex items-center space-x-2 flex-shrink-0 ml-2">
                    <span className="text-xs text-muted-foreground">
                      {formatTimestamp(conversation.lastMessageTime)}
                    </span>
                  </div>
                </div>

                {/* Message Row */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-1 flex-1 min-w-0 mr-3">
                    {/* Message type icons */}
                    {conversation.lastMessage?.method === 'bot' && (
                      <Bot className="w-4 h-4 text-blue-500 flex-shrink-0" />
                    )}
                    {getMessageStatusIcon(conversation.lastMessage)}

                    {/* Enhanced message preview */}
                    <div className="flex-1 min-w-0">
                      {isTyping ? (
                        <p className="text-sm text-blue-600 font-medium italic">
                          typing...
                        </p>
                      ) : (
                        <p className="text-sm text-muted-foreground truncate overflow-hidden whitespace-nowrap">
                          {getMessagePreview(conversation.lastMessage)}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center space-x-1 flex-shrink-0">
                    {conversation.unreadCount > 0 && (
                      <Badge
                        className={`bg-[#25d366] text-white text-xs h-5 px-2 min-w-[20px] text-center shadow-[0_0_8px_rgba(37,211,102,0.4)] animate-[unreadPulse_2s_ease-in-out_infinite] ${
                          conversation.unreadCount > 5 ? 'animate-pulse' : ''
                        }`}
                      >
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

        {/* Enhanced Loading conversation skeletons */}
        {isLoadingMore && (
          <>
            {[...Array(3)].map((_, index) => (
              <div
                key={`skeleton-${index}`}
                className="flex items-center px-4 py-3 animate-pulse"
              >
                <div className="relative mr-3 flex-shrink-0">
                  <div className="w-12 h-12 bg-gradient-to-r from-slate-300 via-slate-300/50 to-slate-300 bg-[length:200%_100%] animate-[shimmer_2s_infinite] bg-[position:200%_0] rounded-full" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-1">
                    <div className="h-4 bg-gradient-to-r from-slate-300 via-slate-300/50 to-slate-300 bg-[length:200%_100%] animate-[shimmer_2s_infinite] bg-[position:200%_0] rounded w-24" />
                    <div className="h-3 bg-gradient-to-r from-slate-300 via-slate-300/50 to-slate-300 bg-[length:200%_100%] animate-[shimmer_2s_infinite] bg-[position:200%_0] rounded w-12" />
                  </div>
                  <div className="h-3 bg-gradient-to-r from-slate-300 via-slate-300/50 to-slate-300 bg-[length:200%_100%] animate-[shimmer_2s_infinite] bg-[position:200%_0] rounded w-32" />
                </div>
              </div>
            ))}
          </>
        )}

        {/* Loading More Indicator */}
        {isLoadingMore && (
          <div className="flex items-center justify-center p-4 border-t border-border/50">
            <div className="flex items-center space-x-3">
              <Loader2 className="w-4 h-4 animate-spin text-primary" />
              <span className="text-sm text-muted-foreground font-medium">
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
            <div className="flex items-center justify-center p-6">
              <span className="text-sm text-muted-foreground">
                You're all caught up ✨
              </span>
            </div>
          )}
      </div>

      {/* Custom Tailwind Keyframes - Add to your global CSS */}
      <style jsx global>{`
        @keyframes shimmer {
          0% {
            background-position: 200% 0;
          }
          100% {
            background-position: -200% 0;
          }
        }

        @keyframes unreadPulse {
          0%,
          100% {
            transform: scale(1);
          }
          50% {
            transform: scale(1.05);
          }
        }

        @keyframes onlinePulse {
          0%,
          100% {
            transform: scale(1);
          }
          50% {
            transform: scale(1.1);
          }
        }

        @keyframes typingPulse {
          0%,
          100% {
            transform: scale(1);
          }
          50% {
            transform: scale(1.1);
          }
        }

        @keyframes typingDots {
          0%,
          60%,
          100% {
            transform: scale(1);
            opacity: 0.5;
          }
          30% {
            transform: scale(1.2);
            opacity: 1;
          }
        }

        @keyframes connectionPulse {
          0%,
          100% {
            opacity: 1;
          }
          50% {
            opacity: 0.7;
          }
        }

        @keyframes disconnectedBlink {
          0%,
          50% {
            opacity: 1;
          }
          51%,
          100% {
            opacity: 0.3;
          }
        }

        .scrollbar-none {
          scrollbar-width: none;
          -ms-overflow-style: none;
        }

        .scrollbar-none::-webkit-scrollbar {
          display: none;
        }
      `}</style>
    </div>
  );
}
