import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  fetchDashboardData,
  selectDashboardData,
  selectDashboardLoading,
  selectDashboardError,
  selectDashboardLastUpdated,
  clearError,
} from '@/redux/dashboardSlice';

// Import all the smaller components
import DashboardHeader from './DashboardHeader';
import StatsGrid from './StatsGrid';
import UserProfileCard from './UserProfileCard';
import RecentConversations from './RecentConversations';
import MessageActivityCard from './MessageActivityCard';
import UnreadMessagesCard from './UnreadMessagesCard';
import ActiveChatbotsCard from './ActiveChatbotsCard';
import ErrorBoundary from './ErrorBoundary';

export default function Dashboard() {
  const dispatch = useDispatch();
  const dashboardData = useSelector(selectDashboardData);
  const loading = useSelector(selectDashboardLoading);
  const error = useSelector(selectDashboardError);
  const lastUpdated = useSelector(selectDashboardLastUpdated);

  console.log(dashboardData);

  useEffect(() => {
    dispatch(fetchDashboardData());
  }, [dispatch]);

  const handleRefresh = () => {
    dispatch(fetchDashboardData());
  };

  const handleDismissError = () => {
    dispatch(clearError());
  };

  const handleViewAllConversations = () => {
    // Navigate to conversations page
    console.log('Navigate to conversations');
  };

  const handleCreateChatbot = () => {
    // Navigate to chatbot creation page
    console.log('Navigate to chatbot creation');
  };

  const handleManageChatbot = (chatbotId: string) => {
    // Navigate to chatbot management page
    console.log('Manage chatbot:', chatbotId);
  };

  // Error state
  if (error) {
    return (
      <ErrorBoundary
        error={error}
        onRetry={handleRefresh}
        onDismiss={handleDismissError}
      />
    );
  }

  return (
    <div className="min-h-screen  bg-gradient-to-br from-green-100 via-blue-50 to-purple-100 p-4 lg:p-12">
      {/* Dashboard Header */}
      <DashboardHeader
        userName={dashboardData?.user?.name}
        loading={loading}
        lastUpdated={lastUpdated}
        onRefresh={handleRefresh}
      />

      {/* Stats Grid */}
      <StatsGrid data={dashboardData} loading={loading} />

      {/* User Profile Card */}
      <UserProfileCard user={dashboardData?.user} />

      {/* Recent Conversations */}
      <RecentConversations
        conversations={dashboardData?.recent_conversations}
        onViewAll={handleViewAllConversations}
      />

      {/* Bottom Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Message Activity - Takes 2 columns */}
        <MessageActivityCard
          activityData={dashboardData?.message_activity}
          loading={loading}
        />

        {/* Right Column */}
        <div className="space-y-6">
          {/* Unread Messages */}
          <UnreadMessagesCard
            unreadMessages={dashboardData?.unread_messages}
            unreadCount={dashboardData?.unread_count}
          />

          {/* Active Chatbots */}
          <ActiveChatbotsCard
            chatbots={dashboardData?.chatbots}
            chatbotCount={dashboardData?.chatbot_count}
            onCreateChatbot={handleCreateChatbot}
            onManageChatbot={handleManageChatbot}
          />
        </div>
      </div>
    </div>
  );
}
