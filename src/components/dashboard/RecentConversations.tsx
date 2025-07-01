import React from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { MessageCircle, ArrowRight } from 'lucide-react';

interface RecentConversationsProps {
  conversations?: any[];
  onViewAll?: () => void;
}

const RecentConversations: React.FC<RecentConversationsProps> = ({
  conversations = [],
  onViewAll,
}) => {
  return (
    <Card className="bg-white/90 backdrop-blur-sm border-0 shadow-lg rounded-xl mb-6">
      <CardHeader className="pb-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="flex items-center justify-center w-8 h-8 bg-gradient-to-br from-green-400 to-green-600 rounded-lg">
              <MessageCircle className="w-4 h-4 text-white" />
            </div>
            <div>
              <CardTitle className="text-lg font-semibold text-gray-900">
                Recent Conversations
              </CardTitle>
              <CardDescription className="text-gray-600 mt-1">
                Latest messages from your contacts
              </CardDescription>
            </div>
          </div>
          <Button
            variant="ghost"
            className="text-green-600 hover:text-green-700 hover:bg-green-50 p-2"
            onClick={onViewAll}
          >
            View All
            <ArrowRight className="w-4 h-4 ml-1" />
          </Button>
        </div>
      </CardHeader>
      <CardContent className="pt-0">
        {conversations.length > 0 ? (
          <div className="space-y-3">
            {conversations.map((conversation, index) => (
              <div
                key={index}
                className="flex items-center space-x-3 p-3 rounded-lg hover:bg-gray-50 transition-colors"
              >
                <div className="w-10 h-10 bg-gradient-to-br from-green-400 to-green-600 rounded-full flex items-center justify-center">
                  <span className="text-white text-sm font-medium">
                    {conversation.name?.charAt(0) || 'U'}
                  </span>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900 truncate">
                    {conversation.name || 'Unknown Contact'}
                  </p>
                  <p className="text-sm text-gray-500 truncate">
                    {conversation.lastMessage || 'No recent messages'}
                  </p>
                </div>
                <div className="text-xs text-gray-400">
                  {conversation.timestamp || ''}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center h-32 text-center">
            <div className="flex items-center justify-center w-16 h-16 bg-gradient-to-br from-gray-200 to-gray-300 rounded-2xl mb-4 shadow-inner">
              <MessageCircle className="w-8 h-8 text-gray-500" />
            </div>
            <p className="text-sm text-gray-500">No recent conversations</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default RecentConversations;
