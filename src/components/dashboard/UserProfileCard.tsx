import React from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { User } from 'lucide-react';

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

  return (
    <Card className="bg-white/90 backdrop-blur-sm border-0 shadow-lg rounded-xl mb-6">
      <CardHeader className="pb-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="flex items-center justify-center w-8 h-8 bg-gradient-to-br from-green-400 to-green-600 rounded-lg">
              <User className="w-4 h-4 text-white" />
            </div>
            <div>
              <CardTitle className="text-lg font-semibold text-gray-900">
                Account Information
              </CardTitle>
              <CardDescription className="text-gray-600 mt-1">
                Your account details and status
              </CardDescription>
            </div>
          </div>
        </div>
      </CardHeader>
      <CardContent className="pt-0">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <div className="space-y-2">
            <p className="text-sm text-gray-600">Email</p>
            <p className="font-medium text-gray-900">{user.email}</p>
          </div>
          <div className="space-y-2">
            <p className="text-sm text-gray-600">Mobile</p>
            <p className="font-medium text-gray-900">
              +{user.country.mobile_code} {user.mobile}
            </p>
          </div>
          <div className="space-y-2">
            <p className="text-sm text-gray-600">Country</p>
            <p className="font-medium text-gray-900">{user.country.name}</p>
          </div>
          <div className="space-y-2">
            <p className="text-sm text-gray-600">Account Status</p>
            <Badge variant={user.is_demo === 'on' ? 'outline' : 'default'}>
              {user.is_demo === 'on' ? 'Demo Account' : 'Active'}
            </Badge>
          </div>
          {user.is_demo === 'on' && user.demo_end && (
            <div className="space-y-2">
              <p className="text-sm text-gray-600">Demo Ends</p>
              <p className="font-medium text-gray-900">
                {new Date(user.demo_end).toLocaleDateString()}
              </p>
            </div>
          )}
          <div className="space-y-2">
            <p className="text-sm text-gray-600">Member Since</p>
            <p className="font-medium text-gray-900">
              {new Date(user.created_at).toLocaleDateString()}
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default UserProfileCard;
