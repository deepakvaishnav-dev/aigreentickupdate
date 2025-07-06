import React, { useRef, useEffect } from 'react';
import { CheckCircle2 } from 'lucide-react';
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
}

export default function ChatMessages({
  messages,
  isInitialLoad,
}: ChatMessagesProps) {
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const messagesContainerRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = (behavior: ScrollBehavior = 'smooth') => {
    messagesEndRef.current?.scrollIntoView({ behavior });
  };

  useEffect(() => {
    if (isInitialLoad && messagesContainerRef.current) {
      messagesContainerRef.current.scrollTop = 0;

      setTimeout(() => {
        scrollToBottom('smooth');
      }, 500);
    }
  }, [isInitialLoad]);

  useEffect(() => {
    if (!isInitialLoad) {
      scrollToBottom('smooth');
    }
  }, [messages.length, isInitialLoad]);

  return (
    <div
      ref={messagesContainerRef}
      className="flex-1 overflow-y-auto p-6 scroll-smooth"
      style={{
        backgroundImage: `url(${bgimage})`,
        backgroundSize: 'contain',
      }}
    >
      <div className="space-y-4">
        <div className="flex items-center justify-center my-4">
          <span className="text-xs text-gray-500 bg-white px-3 py-1 rounded-full shadow-sm">
            10/06/25
          </span>
        </div>

        {messages.map((message, index) => (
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
                  {message.buttons.map((button, buttonIndex) => (
                    <button
                      key={buttonIndex}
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

        <div ref={messagesEndRef} />
      </div>
    </div>
  );
}
