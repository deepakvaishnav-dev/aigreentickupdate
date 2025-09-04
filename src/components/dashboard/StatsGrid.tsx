import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import {
  MessageCircle,
  TrendingUp,
  BarChart3,
  Calendar,
  Loader2,
} from 'lucide-react';

interface StatsData {
  template_count?: number;
  report_count?: number;
  balance?: number;
  demo_end?: string;
  is_demo?: string;
}

interface StatsGridProps {
  data: StatsData | null;
  loading: boolean;
}

const StatsGrid: React.FC<StatsGridProps> = ({ data, loading }) => {
  // Calculate days remaining - using same logic as UserProfileCard
  const calculateDaysRemaining = (demoEndDate: string) => {
    const endDate = new Date(demoEndDate);
    const currentDate = new Date();

    const timeDifference = endDate.getTime() - currentDate.getTime();

    const daysRemaining = Math.ceil(timeDifference / (1000 * 60 * 60 * 24));

    return daysRemaining;
  };

  const daysRemaining = data?.user?.demo_end
    ? calculateDaysRemaining(data.user.demo_end)
    : 0;
  const isDemoAccount = data?.user?.is_demo === 'on';

  // Debug logging to see what's happening
  console.log('StatsGrid Debug:', {
    demo_end: data?.user?.demo_end,
    is_demo: data?.user?.is_demo,
    daysRemaining,
    isDemoAccount,
  });

  // Determine colors based on days remaining and account type
  const getDaysRemainingColors = () => {
    if (daysRemaining <= 0) {
      return {
        bgColor: 'bg-destructive/10',
        iconBg: 'bg-destructive',
        textColor: 'text-destructive',
        borderColor: 'border-destructive/20',
      };
    } else if (daysRemaining <= 7) {
      return {
        bgColor: 'bg-yellow-100/50',
        iconBg: 'bg-yellow-500',
        textColor: 'text-yellow-700',
        borderColor: 'border-yellow-200',
      };
    } else {
      return {
        bgColor: 'bg-green-100/50',
        iconBg: 'bg-green-600',
        textColor: 'text-green-700',
        borderColor: 'border-green-200',
      };
    }
  };

  const daysColors = getDaysRemainingColors();

  const statsConfig = [
    {
      title: isDemoAccount ? 'Demo Days Left' : 'Account Days Left',
      value: daysRemaining <= 0 ? 'Expired' : `${daysRemaining} days`,
      icon: Calendar,
      ...daysColors,
    },
    {
      title: 'Templates',
      value: data?.template_count || 0,
      icon: MessageCircle,
      bgColor: 'bg-chart-1/10',
      iconBg: 'bg-chart-1',
      iconColor: 'text-white',
      textColor: 'text-chart-1',
      borderColor: 'border-chart-1/20',
    },
    {
      title: 'Reports',
      value: data?.report_count || 0,
      icon: BarChart3,
      bgColor: 'bg-chart-2/10',
      iconBg: 'bg-chart-2',
      iconColor: 'text-white',
      textColor: 'text-chart-2',
      borderColor: 'border-chart-2/20',
    },
    {
      title: 'Balance',
      value: `₹${data?.balance || 0}`,
      icon: TrendingUp,
      bgColor: 'bg-chart-3/10',
      iconBg: 'bg-chart-3',
      iconColor: 'text-white',
      textColor: 'text-chart-3',
      borderColor: 'border-chart-3/20',
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
      {statsConfig.map((stat, index) => {
        const Icon = stat.icon;
        return (
          <Card
            key={index}
            className={`bg-card border-border transition-all duration-300 hover:scale-[1.02] group ${stat.bgColor} ${stat.borderColor} border-2`}
          >
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="text-sm font-medium text-muted-foreground group-hover:text-foreground transition-colors">
                  {stat.title}
                </div>
                <div
                  className={`flex items-center justify-center w-12 h-12 ${stat.iconBg} rounded-xl transition-all duration-300 group-hover:scale-110`}
                >
                  <Icon className="w-6 h-6 text-white" />
                </div>
              </div>

              <div className="flex items-center justify-between">
                <div
                  className={`text-3xl font-bold ${stat.textColor} transition-colors`}
                >
                  {loading ? (
                    <div className="flex items-center space-x-2">
                      <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
                      <span className="text-muted-foreground">...</span>
                    </div>
                  ) : (
                    stat.value
                  )}
                </div>

                {!loading && index !== 0 && (
                  <div className="flex flex-col items-end space-y-1">
                    <div className="flex items-center text-xs text-muted-foreground">
                      <TrendingUp className="w-3 h-3 mr-1" />
                      <span>+12%</span>
                    </div>
                    <div className="text-xs text-muted-foreground">
                      vs last month
                    </div>
                  </div>
                )}

                {!loading && index === 0 && daysRemaining > 0 && (
                  <div className="flex flex-col items-end space-y-1">
                    <div className="text-xs text-muted-foreground">
                      {isDemoAccount ? 'Demo Account' : 'Active Account'}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {daysRemaining <= 7 ? 'Expiring Soon' : 'Active'}
                    </div>
                  </div>
                )}
              </div>

              {!loading && (
                <div className="mt-4 space-y-2">
                  <div className="w-full bg-muted/50 rounded-full h-1.5 overflow-hidden">
                    <div
                      className={`h-full ${stat.iconBg} transition-all duration-500 ease-out`}
                      style={{
                        width: `${
                          index === 0 && daysRemaining > 0
                            ? Math.min(100, (daysRemaining / 30) * 100)
                            : Math.min(
                                100,
                                typeof stat.value === 'string'
                                  ? Math.random() * 80 + 20
                                  : (stat.value / 100) * 80 + 20
                              )
                        }%`,
                      }}
                    ></div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
};

export default StatsGrid;
