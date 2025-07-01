import React from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { RefreshCw, Calendar, User, Loader2 } from 'lucide-react';

interface DashboardHeaderProps {
  userName?: string;
  loading: boolean;
  lastUpdated: number | null;
  onRefresh: () => void;
}

const DashboardHeader: React.FC<DashboardHeaderProps> = ({
  userName,
  loading,
  lastUpdated,
  onRefresh,
}) => {
  const formatLastUpdated = (timestamp: number | null) => {
    if (!timestamp) return 'Never';
    return new Date(timestamp).toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className="mb-6">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-3">
          <div className="flex items-center justify-center w-12 h-12 bg-green-500 rounded-full shadow-lg">
            <User className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              Welcome back, {loading ? 'Loading...' : userName || 'User'}
            </h1>
            <p className="text-sm text-gray-600 mt-1">
              • Last updated: {formatLastUpdated(lastUpdated)}
            </p>
          </div>
        </div>
        <Button
          variant="outline"
          size="sm"
          className="bg-white/80 backdrop-blur-sm hover:bg-white/90 border-gray-200"
          onClick={onRefresh}
          disabled={loading}
        >
          {loading ? (
            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
          ) : (
            <RefreshCw className="w-4 h-4 mr-2" />
          )}
          {loading ? 'Loading...' : 'Refresh'}
        </Button>
      </div>

      <div className="flex items-center space-x-3">
        <Badge className="bg-green-500 hover:bg-green-600 text-white shadow-md px-3 py-1">
          7 Days
        </Badge>
        <Badge
          variant="outline"
          className="bg-white/80 backdrop-blur-sm hover:bg-white/90 border-gray-200 px-3 py-1"
        >
          <Calendar className="w-3 h-3 mr-1" />
          30 Days
        </Badge>
      </div>
    </div>
  );
};

export default DashboardHeader;
