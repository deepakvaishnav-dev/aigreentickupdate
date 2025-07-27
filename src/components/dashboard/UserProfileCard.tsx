import React from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { User, Shield, Calendar, MapPin, Phone, Mail } from 'lucide-react';

interface UserData {
  name: string;
  email: string;
  mobile: string;
  country: {
    name: string;
    mobile_code: string;
  };
  is_demo: string;
  demo_end?: string;
  created_at: string;
}

interface UserProfileCardProps {
  user: UserData | null;
}

const UserProfileCard: React.FC<UserProfileCardProps> = ({ user }) => {
  if (!user) return null;

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const isDemo = user.is_demo === 'on';
  const isDemoExpiringSoon =
    isDemo &&
    user.demo_end &&
    new Date(user.demo_end).getTime() - Date.now() < 7 * 24 * 60 * 60 * 1000; // 7 days

  return (
    <Card className="bg-card border-border transition-all duration-300 hover:border-primary/20 mb-6">
      <CardHeader className="pb-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="flex items-center justify-center w-12 h-12 bg-primary rounded-xl">
              <User className="w-6 h-6 text-primary-foreground" />
            </div>
            <div>
              <CardTitle className="text-xl font-semibold text-card-foreground">
                Account Information
              </CardTitle>
              <CardDescription className="text-muted-foreground mt-1">
                Your account details and current status
              </CardDescription>
            </div>
          </div>

          {/* Account Status Badge */}
          <div className="flex items-center space-x-2">
            <Badge
              variant={isDemo ? 'outline' : 'default'}
              className={`${
                isDemo
                  ? 'bg-chart-4/10 text-chart-4 border-chart-4/20'
                  : 'bg-chart-2 text-white border-0'
              } font-medium`}
            >
              <Shield className="w-3 h-3 mr-1" />
              {isDemo ? 'Demo Account' : 'Active Account'}
            </Badge>

            {isDemoExpiringSoon && (
              <Badge
                variant="outline"
                className="bg-destructive/10 text-destructive border-destructive/20"
              >
                Expiring Soon
              </Badge>
            )}
          </div>
        </div>
      </CardHeader>

      <CardContent className="pt-0">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Email */}
          <div className="space-y-3 p-4 bg-muted/30 rounded-lg border border-border/50">
            <div className="flex items-center space-x-2">
              <Mail className="w-4 h-4 text-chart-1" />
              <p className="text-sm font-medium text-muted-foreground">
                Email Address
              </p>
            </div>
            <p className="font-medium text-card-foreground break-all">
              {user.email}
            </p>
          </div>

          {/* Mobile */}
          <div className="space-y-3 p-4 bg-muted/30 rounded-lg border border-border/50">
            <div className="flex items-center space-x-2">
              <Phone className="w-4 h-4 text-chart-2" />
              <p className="text-sm font-medium text-muted-foreground">
                Mobile Number
              </p>
            </div>
            <p className="font-medium text-card-foreground">
              +{user.country.mobile_code} {user.mobile}
            </p>
          </div>

          {/* Country */}
          <div className="space-y-3 p-4 bg-muted/30 rounded-lg border border-border/50">
            <div className="flex items-center space-x-2">
              <MapPin className="w-4 h-4 text-chart-3" />
              <p className="text-sm font-medium text-muted-foreground">
                Country
              </p>
            </div>
            <p className="font-medium text-card-foreground">
              {user.country.name}
            </p>
          </div>

          {/* Demo End Date (if demo account) */}
          {isDemo && user.demo_end && (
            <div className="space-y-3 p-4 bg-chart-4/5 rounded-lg border border-chart-4/20">
              <div className="flex items-center space-x-2">
                <Calendar className="w-4 h-4 text-chart-4" />
                <p className="text-sm font-medium text-muted-foreground">
                  Demo Expires
                </p>
              </div>
              <div className="space-y-1">
                <p className="font-medium text-card-foreground">
                  {formatDate(user.demo_end)}
                </p>
                <p className="text-xs text-chart-4">
                  {Math.ceil(
                    (new Date(user.demo_end).getTime() - Date.now()) /
                      (1000 * 60 * 60 * 24)
                  )}{' '}
                  days remaining
                </p>
              </div>
            </div>
          )}

          {/* Member Since */}
          <div className="space-y-3 p-4 bg-muted/30 rounded-lg border border-border/50">
            <div className="flex items-center space-x-2">
              <Calendar className="w-4 h-4 text-chart-5" />
              <p className="text-sm font-medium text-muted-foreground">
                Member Since
              </p>
            </div>
            <p className="font-medium text-card-foreground">
              {formatDate(user.created_at)}
            </p>
          </div>

          {/* Account Name */}
          <div className="space-y-3 p-4 bg-muted/30 rounded-lg border border-border/50">
            <div className="flex items-center space-x-2">
              <User className="w-4 h-4 text-primary" />
              <p className="text-sm font-medium text-muted-foreground">
                Full Name
              </p>
            </div>
            <p className="font-medium text-card-foreground">{user.name}</p>
          </div>
        </div>

        {/* Demo Account Warning */}
        {isDemo && (
          <div className="mt-6 p-4 bg-chart-4/5 border border-chart-4/20 rounded-lg">
            <div className="flex items-start space-x-3">
              <Shield className="w-5 h-5 text-chart-4 mt-0.5 flex-shrink-0" />
              <div className="flex-1">
                <h4 className="font-medium text-card-foreground mb-1">
                  Demo Account Notice
                </h4>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  You're currently using a demo account with limited features.
                  {user.demo_end && (
                    <>
                      {' '}
                      Your demo access will expire on{' '}
                      {formatDate(user.demo_end)}.
                    </>
                  )}{' '}
                  Upgrade to a full account to unlock all features and remove
                  limitations.
                </p>
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default UserProfileCard;
