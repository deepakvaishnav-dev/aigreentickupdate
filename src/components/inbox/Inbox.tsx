import React, { useState } from 'react';
import ConversationList from './ConversationList';
import ChatHeader from './ChatHeader';
import ChatMessages from './ChatMessages';
import MessageInput from './MessageInput';
import ChatSidebar from './ChatSidebar';
import FilterModal from './FilterModal';

export default function Inbox() {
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
    setIsInitialLoad(false);
  };

  const handleSelectConversation = (conversation) => {
    setSelectedConversation(conversation);
    setIsInitialLoad(true);
  };

  const handleApplyFilters = () => {
    // Apply filter logic here
    setShowFilterModal(false);
  };

  const handleResetFilters = () => {
    setStartDate('');
    setEndDate('');
  };

  return (
    <div className="h-screen bg-white flex flex-col">
      {/* Main Content */}
      <div className="flex-1 flex">
        {/* Left Sidebar */}
        <ConversationList
          conversations={conversations}
          selectedConversation={selectedConversation}
          onSelectConversation={handleSelectConversation}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
        />

        {/* Chat Area */}
        <div className="flex-1 flex flex-col">
          <ChatHeader
            selectedConversation={selectedConversation}
            showFilterModal={showFilterModal}
            onToggleFilter={() => setShowFilterModal(!showFilterModal)}
          />

          <ChatMessages
            messages={selectedConversation.messages}
            isInitialLoad={isInitialLoad}
          />

          <MessageInput
            newMessage={newMessage}
            onMessageChange={setNewMessage}
            onSendMessage={handleSendMessage}
          />
        </div>

        {/* Right Sidebar */}
        <ChatSidebar
          selectedConversation={selectedConversation}
          chatNote={chatNote}
          onChatNoteChange={setChatNote}
          rating={rating}
          onRatingChange={setRating}
        />
      </div>

      {/* Filter Modal */}
      <FilterModal
        show={showFilterModal}
        onClose={() => setShowFilterModal(false)}
        startDate={startDate}
        endDate={endDate}
        onStartDateChange={setStartDate}
        onEndDateChange={setEndDate}
        onApplyFilters={handleApplyFilters}
        onResetFilters={handleResetFilters}
      />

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
