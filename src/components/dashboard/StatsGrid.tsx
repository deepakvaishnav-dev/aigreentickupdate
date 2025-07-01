import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { MessageCircle, TrendingUp, BarChart3, Bot } from 'lucide-react';

interface StatsData {
  chatbot_count?: number;
  template_count?: number;
  report_count?: number;
  balance?: number;
}

interface StatsGridProps {
  data: StatsData | null;
  loading: boolean;
}

const StatsGrid: React.FC<StatsGridProps> = ({ data, loading }) => {
  const statsConfig = [
    {
      title: 'AI Chatbots',
      value: data?.chatbot_count || 0,
      icon: Bot,
      gradient: 'from-green-400 to-green-600',
      textGradient: 'from-green-600 to-green-700',
    },
    {
      title: 'Templates',
      value: data?.template_count || 0,
      icon: MessageCircle,
      gradient: 'from-blue-400 to-blue-600',
      textGradient: 'from-blue-600 to-blue-700',
    },
    {
      title: 'Reports',
      value: data?.report_count || 0,
      icon: BarChart3,
      gradient: 'from-yellow-400 to-yellow-600',
      textGradient: 'from-yellow-600 to-yellow-700',
    },
    {
      title: 'Balance',
      value: `₹${data?.balance || 0}`,
      icon: TrendingUp,
      gradient: 'from-purple-400 to-purple-600',
      textGradient: 'from-purple-600 to-purple-700',
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
      {statsConfig.map((stat, index) => {
        const Icon = stat.icon;
        return (
          <Card
            key={index}
            className="bg-white/90 backdrop-blur-sm border-0 shadow-lg hover:shadow-xl transition-all duration-300 rounded-xl"
          >
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="text-sm font-medium text-gray-600">
                  {stat.title}
                </div>
                <div
                  className={`flex items-center justify-center w-10 h-10 bg-gradient-to-br ${stat.gradient} rounded-xl shadow-md`}
                >
                  <Icon className="w-5 h-5 text-white" />
                </div>
              </div>
              <div
                className={`text-3xl font-bold bg-gradient-to-r ${stat.textGradient} bg-clip-text text-transparent`}
              >
                {loading ? '...' : stat.value}
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
};

export default StatsGrid;
