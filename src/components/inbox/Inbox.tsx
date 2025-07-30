import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import {
  Menu,
  X,
  ArrowLeft,
  Info,
  MessageSquare,
  Users,
  Settings,
} from 'lucide-react';
import { useAppDispatch, useAppSelector } from '@/redux/store';
import {
  fetchMessages,
  fetchConversation,
  sendMessage,
  selectConversation,
  selectSelectedConversation,
  selectCurrentConversationMessages,
  selectConversationLoading,
  selectChannels,
  selectSendingMessage,
  selectSocketConnected,
  selectUnreadMessagesCount,
  markConversationAsRead,
} from '@/redux/messageSlice';
import { useSocket } from '@/hooks/useSocket';

// Import your existing components
import ConversationList from './ConversationList';
import ChatHeader from './ChatHeader';
import ChatMessages from './ChatMessages';
import MessageInput from './MessageInput';
import ChatSidebar from './ChatSidebar';
import FilterModal from './FilterModal';

// Responsive breakpoints
const BREAKPOINTS = {
  sm: 640,
  md: 768,
  lg: 1024,
  xl: 1280,
};

export default function Inbox() {
  const dispatch = useAppDispatch();

  // Redux selectors
  const selectedConversation = useAppSelector(selectSelectedConversation);
  const conversationMessages = useAppSelector(
    selectCurrentConversationMessages
  );
  const conversationLoading = useAppSelector(selectConversationLoading);
  const channels = useAppSelector(selectChannels);
  const sendingMessage = useAppSelector(selectSendingMessage);
  const socketConnected = useAppSelector(selectSocketConnected);
  const totalUnreadCount = useAppSelector(selectUnreadMessagesCount);

  // Responsive state
  const [windowWidth, setWindowWidth] = useState(
    typeof window !== 'undefined' ? window.innerWidth : 1024
  );
  const [isMobile, setIsMobile] = useState(false);
  const [isTablet, setIsTablet] = useState(false);
  const [activeView, setActiveView] = useState('conversations'); // 'conversations', 'chat', 'sidebar'
  const [showMobileSidebar, setShowMobileSidebar] = useState(false);
  const [showConversationList, setShowConversationList] = useState(false);

  // Original state
  const [isInitialLoad, setIsInitialLoad] = useState(true);
  const [newMessage, setNewMessage] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [chatNote, setChatNote] = useState('');
  const [rating, setRating] = useState(0);
  const [showFilterModal, setShowFilterModal] = useState(false);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [selectedAgent, setSelectedAgent] = useState(null);
  const [currentUser, setCurrentUser] = useState(null);

  const selectedChannel = channels[0]?.whatsapp_no || '';

  // Window resize handler
  useEffect(() => {
    const handleResize = () => {
      const width = window.innerWidth;
      setWindowWidth(width);
      setIsMobile(width < BREAKPOINTS.md);
      setIsTablet(width >= BREAKPOINTS.md && width < BREAKPOINTS.lg);

      // Auto-adjust view based on screen size
      if (width >= BREAKPOINTS.lg) {
        setActiveView('conversations');
        setShowMobileSidebar(false);
        setShowConversationList(false);
      } else if (width < BREAKPOINTS.md) {
        // On mobile, if no conversation is selected, show conversations
        if (!selectedConversation) {
          setActiveView('conversations');
        }
      }
    };

    handleResize(); // Initial call
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [selectedConversation]);

  // Get current user
  useEffect(() => {
    const getCurrentUser = async () => {
      try {
        const userData =
          localStorage.getItem('currentUser') ||
          sessionStorage.getItem('currentUser');
        if (userData) {
          const user = JSON.parse(userData);
          setCurrentUser(user);
        }
      } catch (error) {
        console.error('Failed to get current user:', error);
      }
    };
    getCurrentUser();
  }, []);

  // Socket connection
  const { isConnected, connectionInfo, sendTyping, updatePresence } =
    useSocket(currentUser);

  // Update presence when socket connects
  useEffect(() => {
    if (currentUser && socketConnected) {
      updatePresence('online');
    }
  }, [currentUser, socketConnected, updatePresence]);

  // Fetch conversation when selected
  useEffect(() => {
    if (selectedConversation && selectedChannel) {
      setIsInitialLoad(true);
      dispatch(markConversationAsRead(selectedConversation.contact_number));
      dispatch(
        fetchConversation({
          contactNumber: selectedConversation.contact_number,
          selectedChannel: selectedChannel,
          page: 1,
        })
      );
    }
  }, [selectedConversation, selectedChannel, dispatch]);

  // Initial messages fetch
  useEffect(() => {
    dispatch(fetchMessages());
  }, [dispatch]);

  // Format messages for display
  const formattedMessages = conversationMessages.map((msg) => ({
    id: msg.id.toString(),
    text: msg.text,
    sender: msg.type === 'sent' ? 'user' : 'contact',
    timestamp: new Date(msg.created_at).toLocaleString('en-GB', {
      day: '2-digit',
      month: '2-digit',
      year: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    }),
    status: msg.status,
    messageType: msg.method,
    isMedia: msg.is_media === '1',
    buttons: undefined,
  }));

  // Format selected conversation
  const formattedSelectedConversation = selectedConversation
    ? {
        id: selectedConversation.id.toString(),
        name: selectedConversation.contact_name,
        phone: selectedConversation.contact_number,
        avatar: selectedConversation.contact_name.charAt(0).toUpperCase(),
        isOnline: selectedConversation.isActive,
        isTyping: selectedConversation.isTyping || false,
        messages: formattedMessages,
      }
    : null;

  // Handle conversation selection
  const handleSelectConversation = (conversation) => {
    setIsInitialLoad(true);
    handleTypingChange(false);

    // On mobile, switch to chat view when conversation is selected
    if (isMobile) {
      setActiveView('chat');
      setShowConversationList(false);
    }
  };

  // Handle sending messages
  const handleSendMessage = async () => {
    if (!newMessage.trim() || !selectedConversation || sendingMessage) return;

    const messageToSend = newMessage.trim();
    setNewMessage('');
    setIsInitialLoad(false);

    try {
      await dispatch(
        sendMessage({
          message: messageToSend,
          recipient_mobile: selectedConversation.contact_number,
          recipient_name: selectedConversation.contact_name,
          template_id: null,
          reaction: '',
          isReply: false,
          media_type: 'text',
          media_url: '',
          filename: '',
          caption: '',
          channel: selectedChannel,
        })
      ).unwrap();

      if (selectedChannel) {
        dispatch(
          fetchConversation({
            contactNumber: selectedConversation.contact_number,
            selectedChannel: selectedChannel,
            page: 1,
          })
        );
      }
    } catch (error) {
      console.error('Failed to send message:', error);
      setNewMessage(messageToSend);
    }
  };

  // Handle typing indicators
  const handleTypingChange = (isTyping) => {
    if (selectedConversation) {
      sendTyping(isTyping);
    }
  };

  const handleMessageChange = (value) => {
    setNewMessage(value);
    if (value.trim() && !newMessage.trim()) {
      handleTypingChange(true);
    }
    if (!value.trim() && newMessage.trim()) {
      handleTypingChange(false);
    }
  };

  const handleInputBlur = () => {
    handleTypingChange(false);
  };

  // Navigation handlers for mobile
  const handleBackToConversations = () => {
    setActiveView('conversations');
    setShowConversationList(false);
  };

  const handleShowSidebar = () => {
    if (isMobile) {
      setShowMobileSidebar(true);
    } else {
      setActiveView('sidebar');
    }
  };

  const handleCloseSidebar = () => {
    setShowMobileSidebar(false);
  };

  const toggleConversationList = () => {
    setShowConversationList(!showConversationList);
  };

  // Update document title with unread count
  useEffect(() => {
    const baseTitle = 'Inbox - ChatApp';
    if (totalUnreadCount > 0) {
      document.title = `(${totalUnreadCount}) ${baseTitle}`;
    } else {
      document.title = baseTitle;
    }
  }, [totalUnreadCount]);

  // Render mobile navigation bar
  const MobileNavBar = () => (
    <div className="lg:hidden bg-white border-b border-border px-4 py-3 flex items-center justify-between">
      {activeView === 'chat' && selectedConversation ? (
        <>
          <Button
            variant="ghost"
            size="sm"
            onClick={handleBackToConversations}
            className="p-2"
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div className="flex-1 mx-3">
            <h2 className="font-semibold text-foreground truncate">
              {formattedSelectedConversation?.name}
            </h2>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={handleShowSidebar}
            className="p-2"
          >
            <Info className="w-5 h-5" />
          </Button>
        </>
      ) : (
        <>
          <div className="flex items-center space-x-3">
            <h1 className="text-xl font-semibold text-foreground">Chats</h1>
            {totalUnreadCount > 0 && (
              <div className="bg-primary text-primary-foreground text-xs rounded-full px-2 py-1 min-w-[20px] text-center">
                {totalUnreadCount > 99 ? '99+' : totalUnreadCount}
              </div>
            )}
          </div>
          <div className="flex items-center space-x-2">
            <div
              className={`w-2 h-2 rounded-full ${
                isConnected ? 'bg-green-500' : 'bg-red-500'
              }`}
            />
            <Button variant="ghost" size="sm" className="p-2">
              <Settings className="w-5 h-5" />
            </Button>
          </div>
        </>
      )}
    </div>
  );

  // // Render tablet header
  // const TabletHeader = () => (
  //   <div className="hidden md:lg:flex bg-white border-b border-border px-4 py-3 items-center justify-between">
  //     <div className="flex items-center space-x-4">
  //       <Button
  //         variant="ghost"
  //         size="sm"
  //         onClick={toggleConversationList}
  //         className="p-2"
  //       >
  //         <Menu className="w-5 h-5" />
  //       </Button>
  //       <h1 className="text-xl font-semibold text-foreground">
  //         {activeView === 'chat' && selectedConversation
  //           ? formattedSelectedConversation?.name
  //           : 'Inbox'}
  //       </h1>
  //     </div>
  //     <div className="flex items-center space-x-2">
  //       <div
  //         className={`w-2 h-2 rounded-full ${
  //           isConnected ? 'bg-green-500' : 'bg-red-500'
  //         }`}
  //       />
  //       {selectedConversation && (
  //         <Button
  //           variant="ghost"
  //           size="sm"
  //           onClick={handleShowSidebar}
  //           className="p-2"
  //         >
  //           <Info className="w-5 h-5" />
  //         </Button>
  //       )}
  //     </div>
  //   </div>
  // );

  return (
    <div className="h-[100vh] flex flex-col overflow-hidden">
      {/* Mobile Navigation */}
      <MobileNavBar />

      
      <div className="flex-1 flex min-h-0 overflow-hidden">
       
        {windowWidth >= BREAKPOINTS.lg && (
          <>
         
            <div className="w-[400px] xl:w-[450px] border-r border-border bg-card flex-shrink-0 h-full">
              <ConversationList
                onSelectConversation={handleSelectConversation}
                currentUser={currentUser}
              />
            </div>

           
            <div className="flex-1 flex flex-col min-w-0  h-full overflow-hidden">
              {selectedConversation ? (
                <>
                  <div className="flex-shrink-0 border-b border-border">
                    <ChatHeader
                      selectedConversation={formattedSelectedConversation}
                      showFilterModal={showFilterModal}
                      onToggleFilter={() =>
                        setShowFilterModal(!showFilterModal)
                      }
                      selectedAgent={selectedAgent}
                      onAgentChange={setSelectedAgent}
                      socketConnected={socketConnected}
                    />
                  </div>
                  <div className="flex-1 relative min-h-0 bg-muted/30 overflow-hidden">
                    <div className="absolute inset-0 pb-20">
                      <div className="h-full overflow-y-auto scrollbar-hide">
                        <ChatMessages
                          messages={formattedMessages}
                          isInitialLoad={isInitialLoad}
                          isLoading={conversationLoading}
                          currentUser={currentUser}
                          selectedConversation={formattedSelectedConversation}
                        />
                      </div>
                    </div>
                    <div className="absolute bottom-16 left-0 right-0  border-t border-border shadow-lg z-10">
                      <MessageInput
                        newMessage={newMessage}
                        onMessageChange={handleMessageChange}
                        onSendMessage={handleSendMessage}
                        onInputBlur={handleInputBlur}
                        isSending={sendingMessage}
                        placeholder={
                          formattedSelectedConversation?.isTyping
                            ? `${formattedSelectedConversation.name} is typing...`
                            : `Message ${
                                formattedSelectedConversation?.name || ''
                              }...`
                        }
                        disabled={!socketConnected}
                      />
                    </div>
                  </div>
                </>
              ) : (
                <WelcomeScreen
                  isConnected={isConnected}
                  totalUnreadCount={totalUnreadCount}
                  socketConnected={socketConnected}
                />
              )}
            </div>

            {/* Sidebar */}
            {selectedConversation && (
              <div className="w-[400px] xl:w-[450px] border-l border-border bg-muted/30 flex-shrink-0 h-full">
                <ChatSidebar
                  selectedConversation={formattedSelectedConversation}
                  chatNote={chatNote}
                  onChatNoteChange={setChatNote}
                  rating={rating}
                  onRatingChange={setRating}
                />
              </div>
            )}
          </>
        )}

        {/* Tablet Layout (md-lg) */}
        {isTablet && (
          <>
            {/* Slide-out Conversation List */}
            {showConversationList && (
              <div className="fixed inset-0 z-50 lg:hidden">
                <div
                  className="absolute inset-0 bg-black/50"
                  onClick={() => setShowConversationList(false)}
                />
                <div className="absolute left-0 top-0 h-full w-80 bg-card border-r border-border shadow-xl">
                  <div className="flex items-center justify-between p-4 border-b border-border">
                    <h2 className="text-lg font-semibold text-foreground">
                      Conversations
                    </h2>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setShowConversationList(false)}
                      className="p-2"
                    >
                      <X className="w-5 h-5" />
                    </Button>
                  </div>
                  <ConversationList
                    onSelectConversation={handleSelectConversation}
                    currentUser={currentUser}
                  />
                </div>
              </div>
            )}

            {/* Main Chat View */}
            <div className="flex-1 flex flex-col min-w-0  h-full overflow-hidden">
              {selectedConversation ? (
                <>
                  <div className="flex-1 relative min-h-0 bg-muted/30 overflow-hidden">
                    <div className="absolute inset-0 pb-20">
                      <div className="h-full overflow-y-auto scrollbar-hide">
                        <ChatMessages
                          messages={formattedMessages}
                          isInitialLoad={isInitialLoad}
                          isLoading={conversationLoading}
                          currentUser={currentUser}
                          selectedConversation={formattedSelectedConversation}
                        />
                      </div>
                    </div>
                    <div className="absolute bottom-0 left-0 right-0  border-t border-border shadow-lg z-10">
                      <MessageInput
                        newMessage={newMessage}
                        onMessageChange={handleMessageChange}
                        onSendMessage={handleSendMessage}
                        onInputBlur={handleInputBlur}
                        isSending={sendingMessage}
                        placeholder={
                          formattedSelectedConversation?.isTyping
                            ? `${formattedSelectedConversation.name} is typing...`
                            : `Message ${
                                formattedSelectedConversation?.name || ''
                              }...`
                        }
                        disabled={!socketConnected}
                      />
                    </div>
                  </div>
                </>
              ) : (
                <WelcomeScreen
                  isConnected={isConnected}
                  totalUnreadCount={totalUnreadCount}
                  socketConnected={socketConnected}
                />
              )}
            </div>
          </>
        )}

        {/* Mobile Layout (sm) */}
        {isMobile && (
          <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
            {activeView === 'conversations' && (
              <ConversationList
                onSelectConversation={handleSelectConversation}
                currentUser={currentUser}
              />
            )}

            {activeView === 'chat' && selectedConversation && (
              <div className="flex-1 flex flex-col min-w-0 h-full overflow-hidden">
                <div className="flex-1 relative min-h-0 bg-muted/30 overflow-hidden">
                  <div className="absolute inset-0 pb-20">
                    <div className="h-full overflow-y-auto scrollbar-hide">
                      <ChatMessages
                        messages={formattedMessages}
                        isInitialLoad={isInitialLoad}
                        isLoading={conversationLoading}
                        currentUser={currentUser}
                        selectedConversation={formattedSelectedConversation}
                      />
                    </div>
                  </div>
                  <div className="absolute bottom-0 left-0 right-0  border-t border-border shadow-lg z-10">
                    <MessageInput
                      newMessage={newMessage}
                      onMessageChange={handleMessageChange}
                      onSendMessage={handleSendMessage}
                      onInputBlur={handleInputBlur}
                      isSending={sendingMessage}
                      placeholder={
                        formattedSelectedConversation?.isTyping
                          ? `${formattedSelectedConversation.name} is typing...`
                          : `Message ${
                              formattedSelectedConversation?.name || ''
                            }...`
                      }
                      disabled={!socketConnected}
                    />
                  </div>
                </div>
              </div>
            )}

            {!selectedConversation && activeView !== 'conversations' && (
              <WelcomeScreen
                isConnected={isConnected}
                totalUnreadCount={totalUnreadCount}
                socketConnected={socketConnected}
              />
            )}
          </div>
        )}
      </div>

      {/* Mobile Sidebar Modal */}
      {showMobileSidebar && selectedConversation && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 bg-black/50"
            onClick={handleCloseSidebar}
          />
          <div className="absolute right-0 top-0 h-full w-full max-w-sm bg-card shadow-xl">
            <div className="flex items-center justify-between p-4 border-b border-border">
              <h2 className="text-lg font-semibold text-foreground">
                Chat Info
              </h2>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleCloseSidebar}
                className="p-2"
              >
                <X className="w-5 h-5" />
              </Button>
            </div>
            <ChatSidebar
              selectedConversation={formattedSelectedConversation}
              chatNote={chatNote}
              onChatNoteChange={setChatNote}
              rating={rating}
              onRatingChange={setRating}
            />
          </div>
        </div>
      )}

      {/* Filter Modal */}
      <FilterModal
        show={showFilterModal}
        onClose={() => setShowFilterModal(false)}
        startDate={startDate}
        endDate={endDate}
        onStartDateChange={setStartDate}
        onEndDateChange={setEndDate}
        onApplyFilters={() => setShowFilterModal(false)}
        onResetFilters={() => {
          setStartDate('');
          setEndDate('');
        }}
      />

      <style jsx>{`
        .scrollbar-hide {
          scrollbar-width: none;
          -ms-overflow-style: none;
        }
        .scrollbar-hide::-webkit-scrollbar {
          display: none;
        }
        .min-h-0 {
          min-height: 0;
        }
      `}</style>
    </div>
  );
}

// Welcome Screen Component
const WelcomeScreen = ({ isConnected, totalUnreadCount, socketConnected }) => (
  <div className="flex-1 flex items-center justify-center relative overflow-hidden bg-gradient-to-br from-muted/30 to-background">
    <div className="text-center z-10 max-w-md mx-auto px-6">
      <div className="relative mb-8">
        <div className="w-24 h-24 bg-primary rounded-2xl flex items-center justify-center mx-auto shadow-lg">
          <MessageSquare className="w-12 h-12 text-primary-foreground" />
        </div>
      </div>

      <div className="space-y-4">
        <h3 className="text-xl font-semibold text-foreground">
          Welcome to your inbox
        </h3>
        <p className="text-muted-foreground leading-relaxed">
          Select a conversation to start messaging, or create a new conversation
          to connect with your contacts.
        </p>

        <div className="flex items-center justify-center space-x-2 text-sm">
          <div
            className={`w-2 h-2 rounded-full ${
              isConnected ? 'bg-green-500' : 'bg-red-500'
            }`}
          />
          <span className={isConnected ? 'text-green-600' : 'text-red-600'}>
            {isConnected ? 'Connected' : 'Disconnected'}
          </span>
        </div>

        {totalUnreadCount > 0 && (
          <div className="bg-primary/10 rounded-lg p-4 mt-6">
            <p className="text-primary font-medium">
              You have {totalUnreadCount} unread message
              {totalUnreadCount > 1 ? 's' : ''}
            </p>
          </div>
        )}

        <div className="flex flex-col sm:flex-row gap-3 justify-center mt-8">
          <Button
            className="px-6 py-3 shadow-md hover:shadow-lg"
            disabled={!socketConnected}
          >
            Start New Chat
          </Button>
          <Button variant="outline" className="px-6 py-3">
            View All Contacts
          </Button>
        </div>
      </div>
    </div>
  </div>
);
