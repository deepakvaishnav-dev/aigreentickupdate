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
  VolumeX,
  Pin,
  Wifi,
  WifiOff,
  Camera,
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
  toggleConversationPin,
  toggleConversationMute,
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

// Enhanced styles with improved avatar and connection indicators
const customStyles = `
  .scrollbar-hide::-webkit-scrollbar { width: 0px; background: transparent; }
  .conversation-list * { transition: all 0.15s ease-in-out; }
  .loading-shimmer {
    background: linear-gradient(90deg, hsl(var(--muted)) 25%, hsl(var(--muted)) / 50% 50%, hsl(var(--muted)) 75%);
    background-size: 200% 100%;
    animation: shimmer 2s infinite;
  }
  @keyframes shimmer {
    0% { background-position: 200% 0; }
    100% { background-position: -200% 0; }
  }
  .unread-badge { 
    box-shadow: 0 0 8px hsl(var(--primary)) / 0.3;
    animation: unreadPulse 2s ease-in-out infinite;
  }
  @keyframes unreadPulse {
    0%, 100% { transform: scale(1); }
    50% { transform: scale(1.05); }
  }
  .online-indicator {
    position: absolute;
    bottom: 0;
    right: 0;
    width: 14px;
    height: 14px;
    background: #25d366;
    border: 2.5px solid white;
    border-radius: 50%;
    box-shadow: 0 0 6px rgba(37, 211, 102, 0.4);
    animation: onlinePulse 2s ease-in-out infinite;
  }
  @keyframes onlinePulse {
    0%, 100% { transform: scale(1); }
    50% { transform: scale(1.1); }
  }
  .typing-indicator {
    position: absolute;
    top: -2px;
    right: -2px;
    width: 16px;
    height: 16px;
    background: #128c7e;
    border: 2px solid white;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    animation: typingPulse 1s ease-in-out infinite;
  }
  .typing-dots {
    display: flex;
    gap: 1px;
  }
  .typing-dot {
    width: 2px;
    height: 2px;
    background: white;
    border-radius: 50%;
    animation: typingDots 1.4s ease-in-out infinite;
  }
  .typing-dot:nth-child(1) { animation-delay: 0s; }
  .typing-dot:nth-child(2) { animation-delay: 0.2s; }
  .typing-dot:nth-child(3) { animation-delay: 0.4s; }
  @keyframes typingDots {
    0%, 60%, 100% { transform: scale(1); opacity: 0.5; }
    30% { transform: scale(1.2); opacity: 1; }
  }
  @keyframes typingPulse {
    0%, 100% { transform: scale(1); }
    50% { transform: scale(1.1); }
  }
  .muted-conversation { opacity: 0.75; }
  .muted-conversation:hover { opacity: 1; }
  .pinned-indicator { 
    animation: pinPulse 3s ease-in-out infinite;
    color: #f59e0b;
  }
  @keyframes pinPulse {
    0%, 100% { opacity: 0.6; }
    50% { opacity: 1; }
  }
  .connection-indicator {
    transition: all 0.3s ease;
    animation: connectionPulse 2s ease-in-out infinite;
  }
  .connection-indicator.connected {
    background: linear-gradient(135deg, #25d366, #128c7e);
    box-shadow: 0 0 6px rgba(37, 211, 102, 0.3);
  }
  .connection-indicator.disconnected {
    background: linear-gradient(135deg, #ef4444, #dc2626);
    animation: disconnectedBlink 1s ease-in-out infinite;
  }
  @keyframes connectionPulse {
    0%, 100% { opacity: 1; }
    50% { opacity: 0.7; }
  }
  @keyframes disconnectedBlink {
    0%, 50% { opacity: 1; }
    51%, 100% { opacity: 0.3; }
  }
  .conversation-item {
    transition: all 0.2s ease;
    border-left: 3px solid transparent;
    position: relative;
  }
  .conversation-item:hover {
    background-color: hsl(var(--accent));
    border-left-color: hsl(var(--primary)) / 0.3;
    transform: translateX(2px);
  }
  .conversation-item.selected {
    background-color: hsl(var(--accent));
    border-left-color: hsl(var(--primary));
  }
  .conversation-item.has-unread {
    border-left-color: hsl(var(--primary)) / 0.5;
  }
  .contact-avatar {
    position: relative;
    overflow: hidden;
    border-radius: 50%;
    background: linear-gradient(135deg, #25d366 0%, #128c7e 100%);
    display: flex;
    align-items: center;
    justify-content: center;
  }
  .contact-avatar img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    transition: transform 0.2s ease;
  }
  .contact-avatar:hover img {
    transform: scale(1.05);
  }
  .message-preview {
    display: -webkit-box;
    -webkit-line-clamp: 1;
    -webkit-box-orient: vertical;
    overflow: hidden;
  }
  .conversation-actions {
    opacity: 0;
    transition: opacity 0.2s ease;
  }
  .conversation-item:hover .conversation-actions {
    opacity: 1;
  }
  .avatar-fallback {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 100%;
    height: 100%;
    font-weight: 600;
    color: white;
    font-size: 1rem;
    text-transform: uppercase;
    letter-spacing: 0.5px;
  }
  .connection-status {
    background: rgba(0, 0, 0, 0.1);
    backdrop-filter: blur(4px);
    border-radius: 8px;
    padding: 8px 12px;
    margin: 8px 16px;
    border: 1px solid rgba(255, 255, 255, 0.1);
  }
  .connection-status.disconnected {
    background: rgba(239, 68, 68, 0.1);
    border-color: rgba(239, 68, 68, 0.2);
  }
  .connection-status.connected {
    background: rgba(37, 211, 102, 0.1);
    border-color: rgba(37, 211, 102, 0.2);
  }
`;

// Avatar component with fallback and debugging
const ContactAvatar = ({ contact, size = 48, className = '' }) => {
  const [imageError, setImageError] = useState(false);
  const [imageLoading, setImageLoading] = useState(false);

  // Try multiple possible avatar property names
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
      className={`contact-avatar ${className}`}
      style={{ width: size, height: size }}
    >
      {avatarUrl && !imageError ? (
        <>
          {imageLoading && (
            <div className="avatar-fallback loading-shimmer">{initials}</div>
          )}
          <img
            src={avatarUrl}
            alt={contactName}
            onLoad={handleImageLoad}
            onError={handleImageError}
            style={{
              display: imageLoading ? 'none' : 'block',
              width: '100%',
              height: '100%',
              objectFit: 'cover',
            }}
            crossOrigin="anonymous"
          />
        </>
      ) : (
        <div className="avatar-fallback">{initials}</div>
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

  useEffect(() => {
    const debounceTimer = setTimeout(() => {
      dispatch(setSearchQuery(localSearchQuery));
    }, 300);
    return () => clearTimeout(debounceTimer);
  }, [localSearchQuery, dispatch]);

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

  // Your existing scroll handling
  useEffect(() => {
    const scrollContainer = scrollContainerRef.current;
    if (!scrollContainer) return;

    const handleScroll = async () => {
      const { scrollTop, scrollHeight, clientHeight } = scrollContainer;
      const scrollThreshold = 400;
      const prefetchThreshold = 800;

      const distanceFromBottom = scrollHeight - (scrollTop + clientHeight);
      const isNearBottom = distanceFromBottom <= scrollThreshold;
      const isPrefetchZone = distanceFromBottom <= prefetchThreshold;

      const canLoadMore = paginationInfo.currentPage < paginationInfo.lastPage;
      const nextPage = paginationInfo.currentPage + 1;

      if (isNearBottom && canLoadMore && !loading && !isLoadingMore) {
        setIsLoadingMore(true);
        try {
          await dispatch(
            fetchMessages({
              page: nextPage,
              selectedChannel:
                selectedChannel !== 'all' ? selectedChannel : undefined,
              search: localSearchQuery,
              per_page: 15,
            })
          ).unwrap();
        } catch (error) {
          console.error('Failed to load more conversations:', error);
        } finally {
          setIsLoadingMore(false);
        }
      }
    };

    let scrollTimeout;
    const throttledScroll = () => {
      if (scrollTimeout) clearTimeout(scrollTimeout);
      scrollTimeout = setTimeout(handleScroll, 50);
    };

    scrollContainer.addEventListener('scroll', throttledScroll);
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
      if (a.isPinned && !b.isPinned) return -1;
      if (!a.isPinned && b.isPinned) return 1;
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

  const handlePinConversation = (e, contactNumber) => {
    e.stopPropagation();
    try {
      dispatch(toggleConversationPin(contactNumber));
    } catch (error) {
      console.warn('toggleConversationPin action not available:', error);
    }
  };

  const handleMuteConversation = (e, contactNumber) => {
    e.stopPropagation();
    try {
      dispatch(toggleConversationMute(contactNumber));
    } catch (error) {
      console.warn('toggleConversationMute action not available:', error);
    }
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
    };
  }, [dispatch]);

  if (showChooseContact) {
    return (
      <div className="conversation-list h-full border-r border-border flex flex-col">
        <style dangerouslySetInnerHTML={{ __html: customStyles }} />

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
        <div className="flex-1 overflow-y-auto">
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
                    className="flex items-center space-x-3 p-3 rounded-lg hover:bg-accent cursor-pointer transition-all duration-200"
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
      className="conversation-list h-full border-r border-border flex flex-col"
    >
      <style dangerouslySetInnerHTML={{ __html: customStyles }} />

      {/* Header with Enhanced Connection Status */}
      <div className="flex-shrink-0 p-4 border-b border-border">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-3">
            <h1 className="text-2xl font-semibold text-foreground">Chats</h1>

            {/* Enhanced Socket Connection Indicator */}
            <div className="flex items-center space-x-2">
              <div
                className={`connection-indicator w-3 h-3 rounded-full ${
                  isConnected ? 'connected' : 'disconnected'
                }`}
                title={
                  isConnected
                    ? 'Connected'
                    : `Disconnected (${connectionAttempts} attempts)`
                }
              />
              {isConnected ? (
                <Wifi className="w-4 h-4 text-green-600" />
              ) : (
                <WifiOff className="w-4 h-4 text-red-500" />
              )}
              {totalUnreadCount > 0 && (
                <Badge className="bg-red-500 text-white text-xs h-5 px-2 unread-badge">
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

        {/* Search */}
        <div className="relative mb-4">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
          <Input
            placeholder="Search or start new chat"
            value={localSearchQuery}
            onChange={(e) => setLocalSearchQuery(e.target.value)}
            className="pl-10 bg-muted/30 border-0 focus-visible:ring-1 focus-visible:ring-primary"
          />
        </div>

        {/* Filter Tabs */}
        <div className="flex space-x-0 mb-2">
          {channels.map((channel) => (
            <button
              key={channel.id}
              onClick={() => setSelectedChannel(channel.id)}
              className={`px-4 py-2 text-sm font-medium rounded-full transition-colors ${
                selectedChannel === channel.id
                  ? 'bg-primary text-primary-foreground'
                  : 'text-muted-foreground hover:text-foreground hover:bg-accent'
              }`}
            >
              {channel.name}
            </button>
          ))}
        </div>
      </div>

      {/* Enhanced Connection Status Banner */}
      {!isConnected && (
        <div className={`connection-status disconnected`}>
          <div className="flex items-center">
            <WifiOff className="w-4 h-4 text-red-500 mr-2" />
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
            <span className="text-muted-foreground">Loading chats...</span>
          </div>
        </div>
      )}

      {/* Conversations List */}
      <div
        ref={scrollContainerRef}
        className="flex-1 min-h-0 overflow-y-auto scrollbar-hide"
      >
        {!loading && conversations.length === 0 && (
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

        {/* Enhanced Conversation List */}
        {sortedConversations.map((conversation) => {
          const isSelected = selectedConversation?.id === conversation.id;
          const isTyping = isContactTyping(conversation.contact_number);
          const isOnline = isContactOnline(conversation.contact_number);

          return (
            <div
              key={conversation.id}
              onClick={() => handleConversationSelect(conversation)}
              className={`conversation-item flex items-center px-4 py-3 hover:bg-accent cursor-pointer transition-all duration-200 relative group ${
                isSelected ? 'selected bg-accent' : ''
              } ${conversation.isMuted ? 'muted-conversation' : ''} ${
                conversation.unreadCount > 0 ? 'has-unread' : ''
              }`}
            >
              {/* Pinned indicator */}
              {conversation.isPinned && (
                <Pin className="absolute left-1 top-2 w-3 h-3 pinned-indicator" />
              )}

              {/* Enhanced Avatar with Status Indicators */}
              <div className="relative mr-3 flex-shrink-0">
                <ContactAvatar contact={conversation} size={48} />

                {/* Online Status Indicator */}
                {(conversation.isActive || isOnline) && (
                  <div className="online-indicator"></div>
                )}

                {/* Typing Indicator */}
                {isTyping && (
                  <div className="typing-indicator">
                    <div className="typing-dots">
                      <div className="typing-dot"></div>
                      <div className="typing-dot"></div>
                      <div className="typing-dot"></div>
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

                    {/* Status indicators */}
                    <div className="flex items-center space-x-1 flex-shrink-0">
                      {conversation.isMuted && (
                        <VolumeX className="w-3 h-3 text-muted-foreground" />
                      )}
                      {isOnline && (
                        <div
                          className="w-2 h-2 bg-green-500 rounded-full"
                          title="Online"
                        />
                      )}
                    </div>
                  </div>

                  <div className="flex items-center space-x-2 flex-shrink-0 ml-2">
                    <span className="text-xs text-muted-foreground">
                      {formatTimestamp(conversation.lastMessageTime)}
                    </span>

                    {/* Action buttons - Enhanced visibility */}
                    <div className="conversation-actions flex items-center space-x-1">
                      <button
                        onClick={(e) =>
                          handlePinConversation(e, conversation.contact_number)
                        }
                        className="p-1 hover:bg-accent rounded transition-colors"
                        title={conversation.isPinned ? 'Unpin' : 'Pin'}
                      >
                        <Pin
                          className={`w-3 h-3 ${
                            conversation.isPinned
                              ? 'text-yellow-500'
                              : 'text-muted-foreground'
                          }`}
                        />
                      </button>

                      <button
                        onClick={(e) =>
                          handleMuteConversation(e, conversation.contact_number)
                        }
                        className="p-1 hover:bg-accent rounded transition-colors"
                        title={conversation.isMuted ? 'Unmute' : 'Mute'}
                      >
                        <VolumeX
                          className={`w-3 h-3 ${
                            conversation.isMuted
                              ? 'text-red-500'
                              : 'text-muted-foreground'
                          }`}
                        />
                      </button>
                    </div>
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
                        <p className="text-sm text-muted-foreground message-preview">
                          {getMessagePreview(conversation.lastMessage)}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center space-x-1 flex-shrink-0">
                    {conversation.unreadCount > 0 && (
                      <Badge
                        className={`unread-badge bg-primary text-primary-foreground text-xs h-5 px-2 min-w-[20px] text-center ${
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
                  <div className="w-12 h-12 bg-muted/60 rounded-full loading-shimmer"></div>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-1">
                    <div className="h-4 bg-muted/60 rounded loading-shimmer w-24"></div>
                    <div className="h-3 bg-muted/60 rounded loading-shimmer w-12"></div>
                  </div>
                  <div className="h-3 bg-muted/60 rounded loading-shimmer w-32"></div>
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
    </div>
  );
}
