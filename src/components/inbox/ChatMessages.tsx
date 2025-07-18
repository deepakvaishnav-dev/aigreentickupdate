import React, { useRef, useEffect } from 'react';
import { CheckCircle2, Loader2 } from 'lucide-react';
import bgimage from '@/assets/images/backgrounds/whitebg.jpg';

interface Message {
  id: string;
  text: string;
  sender: 'user' | 'contact';
  timestamp: string;
  status: string;
  buttons?: string[];
}

interface ChatMessagesProps {
  messages: Message[];
  isInitialLoad: boolean;
  isLoading?: boolean;
}

export default function ChatMessages({
  messages,
  isInitialLoad,
  isLoading = false,
}: ChatMessagesProps) {
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const messagesContainerRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = (behavior: ScrollBehavior = 'smooth') => {
    messagesEndRef.current?.scrollIntoView({ behavior, block: 'end' });
  };

  useEffect(() => {
    if (messages.length > 0) {
      setTimeout(() => {
        scrollToBottom(isInitialLoad ? 'auto' : 'smooth');
      }, 100);
    }
  }, [messages, isInitialLoad]);

  const formatMessageTime = (timestamp: string) => {
    if (timestamp.includes(',')) {
      const timePart = timestamp.split(',')[1]?.trim();
      if (timePart) {
        return timePart.replace(/am/g, 'AM').replace(/pm/g, 'PM');
      }
    }
    return timestamp;
  };

  const groupMessagesByDate = (messages: Message[]) => {
    const groups: { [date: string]: Message[] } = {};

    messages.forEach((message) => {
      let messageDate;
      try {
        if (message.timestamp.includes(',')) {
          const datePart = message.timestamp.split(',')[0].trim();
          const [day, month, year] = datePart.split('/');
          const fullYear = 2000 + parseInt(year);
          messageDate = new Date(fullYear, parseInt(month) - 1, parseInt(day));
        } else {
          messageDate = new Date(message.timestamp);
        }

        if (isNaN(messageDate.getTime())) {
          messageDate = new Date();
        }
      } catch {
        messageDate = new Date();
      }

      const today = new Date();
      const yesterday = new Date(today);
      yesterday.setDate(yesterday.getDate() - 1);

      const isToday = messageDate.toDateString() === today.toDateString();
      const isYesterday =
        messageDate.toDateString() === yesterday.toDateString();

      let dateLabel;
      if (isToday) {
        dateLabel = 'Today';
      } else if (isYesterday) {
        dateLabel = 'Yesterday';
      } else {
        dateLabel = messageDate.toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric',
          year: 'numeric',
        });
      }

      if (!groups[dateLabel]) {
        groups[dateLabel] = [];
      }
      groups[dateLabel].push(message);
    });

    return groups;
  };

  const groupedMessages =
    messages.length > 0 ? groupMessagesByDate(messages) : {};

  return (
    <div
      ref={messagesContainerRef}
      className="h-full flex flex-col"
      style={{
        backgroundImage: `url(${bgimage})`,
        backgroundSize: 'contain',
        backgroundPosition: 'center',
        backgroundRepeat: 'repeat',
      }}
    >
      {/* Loading State - Centered */}
      {isLoading && messages.length === 0 ? (
        <div className="flex-1 flex items-center justify-center">
          <div className="flex items-center space-x-3 bg-white/80 backdrop-blur-sm rounded-lg px-6 py-4 shadow-sm">
            <Loader2 className="w-5 h-5 animate-spin text-gray-500" />
            <span className="text-gray-600 font-medium">
              Loading conversation...
            </span>
          </div>
        </div>
      ) : messages.length === 0 ? (
        /* Empty State - Centered */
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center bg-white/80 backdrop-blur-sm rounded-lg px-8 py-6 shadow-sm">
            <div className="w-16 h-16 mx-auto mb-4 bg-gray-100 rounded-full flex items-center justify-center">
              <svg
                className="w-8 h-8 text-gray-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.5}
                  d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
                />
              </svg>
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              No messages yet
            </h3>
            <p className="text-gray-500">
              Start the conversation by sending a message below
            </p>
          </div>
        </div>
      ) : (
        /* Messages Content - Scrollable */
        <div className="flex-1 overflow-y-auto scrollbar-hide">
          <div className="p-4 pb-6">
            <div className="space-y-4">
              {Object.entries(groupedMessages).map(([date, dateMessages]) => (
                <div key={date}>
                  {/* Date Separator */}
                  <div className="flex items-center justify-center my-6">
                    <div className="bg-white/90 backdrop-blur-sm border border-gray-200 rounded-full px-4 py-2 shadow-sm">
                      <span className="text-xs font-medium text-gray-600">
                        {date}
                      </span>
                    </div>
                  </div>

                  {/* Messages for this date */}
                  <div className="space-y-3">
                    {dateMessages.map((message, index) => {
                      const isConsecutive =
                        index > 0 &&
                        dateMessages[index - 1].sender === message.sender;

                      return (
                        <div
                          key={message.id}
                          className={`flex ${
                            message.sender === 'user'
                              ? 'justify-end'
                              : 'justify-start'
                          } w-full px-1`}
                        >
                          <div
                            className={`inline-block max-w-[320px] min-w-[80px] ${
                              message.sender === 'user'
                                ? 'bg-green-500 text-white'
                                : 'bg-white text-gray-900 border border-gray-200'
                            } rounded-2xl shadow-sm ${
                              isConsecutive ? 'mt-1' : 'mt-3'
                            }`}
                            style={{
                              borderBottomRightRadius:
                                message.sender === 'user' && isConsecutive
                                  ? '6px'
                                  : '16px',
                              borderBottomLeftRadius:
                                message.sender === 'contact' && isConsecutive
                                  ? '6px'
                                  : '16px',
                            }}
                          >
                            {/* Message Content */}
                            <div className="px-4 pt-3 pb-2">
                              <p className="text-sm break-words whitespace-pre-wrap leading-relaxed mb-2">
                                {message.text}
                              </p>

                              {/* Message Footer */}
                              <div className="flex items-end justify-end space-x-1">
                                <span
                                  className={`text-xs ${
                                    message.sender === 'user'
                                      ? 'text-green-100'
                                      : 'text-gray-500'
                                  }`}
                                >
                                  {formatMessageTime(message.timestamp)}
                                </span>
                                {message.sender === 'user' && (
                                  <CheckCircle2 className="w-3 h-3 text-green-200 flex-shrink-0" />
                                )}
                              </div>
                            </div>

                            {/* Message Buttons */}
                            {message.buttons && message.buttons.length > 0 && (
                              <div className="border-t border-gray-200 p-3 space-y-2">
                                {message.buttons.map((button, buttonIndex) => (
                                  <button
                                    key={buttonIndex}
                                    className="w-full text-left px-3 py-2 bg-gray-50 hover:bg-gray-100 rounded-lg transition-colors text-sm text-green-600 font-medium border border-gray-200 break-words"
                                  >
                                    {button}
                                  </button>
                                ))}
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}

              {/* Scroll anchor */}
              <div ref={messagesEndRef} className="h-2" />
            </div>
          </div>
        </div>
      )}

      <style jsx>{`
        /* Hide scrollbar for messages container */
        .scrollbar-hide {
          scrollbar-width: none; /* Firefox */
          -ms-overflow-style: none; /* IE/Edge */
        }

        .scrollbar-hide::-webkit-scrollbar {
          display: none; /* Chrome, Safari, Opera */
        }

        /* Smooth scrolling behavior */
        .scrollbar-hide {
          scroll-behavior: smooth;
        }

        /* Message animations */
        @keyframes messageSlideIn {
          from {
            opacity: 0;
            transform: translateY(10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        /* Backdrop blur fallback */
        .backdrop-blur-sm {
          backdrop-filter: blur(4px);
        }

        /* Ensure proper text rendering */
        .break-words {
          word-wrap: break-word;
          overflow-wrap: break-word;
        }

        /* Button hover effects */
        button:hover {
          transform: translateY(-1px);
          box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
        }

        /* Message spacing adjustments */
        .message-consecutive {
          margin-top: 2px;
        }

        .message-new {
          margin-top: 12px;
        }
      `}</style>
    </div>
  );
}
