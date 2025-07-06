import React, { useState, useEffect } from 'react';
import {
  User,
  Mail,
  Phone,
  Building,
  MapPin,
  Globe,
  CreditCard,
  DollarSign,
  Shield,
  Calendar,
  Camera,
  Edit,
  Save,
  X,
  Settings,
  Bell,
  Key,
  Download,
  Upload,
  Activity,
  Clock,
  CheckCircle,
  AlertCircle,
  Copy,
  Eye,
  EyeOff,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';

interface User {
  id: number;
  role_id: number;
  created_by: number | null;
  country_id: number;
  name: string;
  mobile: string;
  profile_photo: string | null;
  rememberToken: string | null;
  api_token: string;
  email: string;
  company_name: string | null;
  city: string | null;
  market_msg_charge: number | null;
  utilty_msg_charge: number;
  auth_msg_charge: number;
  balance: number;
  balance_enabled: number;
  online_status: string;
  agent_id: number | null;
  credit: number;
  debit: number;
  status: string;
  domain: string | null;
  logo: string | null;
  is_demo: string;
  demo_end: string;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
  webhook_token: string | null;
  permission: any[];
}

export default function ProfilePage() {
  const [user, setUser] = useState<User | null>(null);
  const [activeTab, setActiveTab] = useState('profile');
  const [isEditing, setIsEditing] = useState(false);
  const [showApiToken, setShowApiToken] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    mobile: '',
    company_name: '',
    city: '',
    domain: '',
  });

  // Load user data from localStorage - Note: In production, use proper state management
  useEffect(() => {
    try {
      const userData = JSON.parse(
        '{"id":87,"role_id":3,"created_by":null,"country_id":98,"name":"Ashwin","mobile":"9799605400","profile_photo":null,"rememberToken":null,"api_token":"1468|J58MRs2XCX8B4WZug0uuxANkyS9KFHnRKdn4bN89ff484b08","email":"ashwin@grrassolutions.in","company_name":null,"city":null,"market_msg_charge":null,"utilty_msg_charge":0,"auth_msg_charge":0,"balance":0,"balance_enabled":1,"online_status":"0","agent_id":null,"credit":0,"debit":0,"status":"0","domain":null,"logo":null,"is_demo":"on","demo_end":"2025-06-27 00:00:00","created_at":"2025-06-17T10:05:34.000000Z","updated_at":"2025-07-01T20:40:50.000000Z","deleted_at":null,"webhook_token":null,"permission":[]}'
      );
      setUser(userData);
      setFormData({
        name: userData.name || '',
        email: userData.email || '',
        mobile: userData.mobile || '',
        company_name: userData.company_name || '',
        city: userData.city || '',
        domain: userData.domain || '',
      });
    } catch (error) {
      console.error('Error loading user data:', error);
    }
  }, []);

  const handleInputChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSave = () => {
    console.log('Saving profile data:', formData);
    setIsEditing(false);
  };

  const handleCancel = () => {
    if (user) {
      setFormData({
        name: user.name || '',
        email: user.email || '',
        mobile: user.mobile || '',
        company_name: user.company_name || '',
        city: user.city || '',
        domain: user.domain || '',
      });
    }
    setIsEditing(false);
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case '1':
        return (
          <Badge className="bg-green-100 text-green-800 border-green-200">
            <CheckCircle className="w-3 h-3 mr-1" />
            Active
          </Badge>
        );
      case '0':
        return (
          <Badge className="bg-red-100 text-red-800 border-red-200">
            <AlertCircle className="w-3 h-3 mr-1" />
            Inactive
          </Badge>
        );
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  const getOnlineStatusBadge = (status: string) => {
    return status === '1' ? (
      <Badge className="bg-green-100 text-green-800 border-green-200">
        <div className="w-2 h-2 bg-green-500 rounded-full mr-1 animate-pulse"></div>
        Online
      </Badge>
    ) : (
      <Badge className="bg-gray-100 text-gray-800 border-gray-200">
        <div className="w-2 h-2 bg-gray-500 rounded-full mr-1"></div>
        Offline
      </Badge>
    );
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
  };

  if (!user) {
    return (
      <div className="max-w-6xl mx-auto p-6">
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <User className="w-8 h-8 text-green-600" />
            </div>
            <p className="text-gray-600">Loading user profile...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-6 bg-white/30 backdrop-blur-sm min-h-screen">
      {/* Header Section */}
      <Card className="bg-green-50 border-green-200 shadow-lg">
        <CardContent className="p-6">
          <div className="flex items-start justify-between">
            <div className="flex items-center space-x-4">
              <div className="relative">
                <Avatar className="w-20 h-20 border-4 border-white shadow-lg">
                  <AvatarImage src={user.profile_photo || undefined} />
                  <AvatarFallback className="bg-gradient-to-br from-green-500 to-emerald-600 text-white text-2xl font-bold">
                    {user.name
                      .split(' ')
                      .map((n) => n[0])
                      .join('')}
                  </AvatarFallback>
                </Avatar>
                <Button
                  size="sm"
                  className="absolute -bottom-1 -right-1 w-8 h-8 rounded-full p-0 bg-white border-2 border-white shadow-lg hover:bg-gray-50"
                >
                  <Camera className="w-4 h-4 text-gray-600" />
                </Button>
              </div>
              <div>
                <h1 className="text-3xl font-bold text-gray-900">
                  {user.name}
                </h1>
                <p className="text-gray-600 mt-1">{user.email}</p>
                <div className="flex items-center space-x-2 mt-2">
                  {getStatusBadge(user.status)}
                  {getOnlineStatusBadge(user.online_status)}
                  {user.is_demo === 'on' && (
                    <Badge className="bg-orange-100 text-orange-800 border-orange-200">
                      Demo Account
                    </Badge>
                  )}
                </div>
              </div>
            </div>
            <div className="flex space-x-2">
              {!isEditing ? (
                <Button
                  onClick={() => setIsEditing(true)}
                  className="bg-green-500 hover:bg-green-600 text-white"
                >
                  <Edit className="w-4 h-4 mr-2" />
                  Edit Profile
                </Button>
              ) : (
                <div className="flex space-x-2">
                  <Button
                    onClick={handleSave}
                    size="sm"
                    className="bg-green-500 hover:bg-green-600 text-white"
                  >
                    <Save className="w-4 h-4 mr-2" />
                    Save
                  </Button>
                  <Button
                    onClick={handleCancel}
                    variant="outline"
                    size="sm"
                    className="border-green-300 text-green-700 hover:bg-green-50"
                  >
                    <X className="w-4 h-4 mr-2" />
                    Cancel
                  </Button>
                </div>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Tab Navigation */}
      <div className="flex space-x-1 bg-white/80 backdrop-blur-sm p-2 rounded-lg border border-green-200">
        {[
          { id: 'profile', label: 'Profile', icon: User },
          { id: 'billing', label: 'Billing', icon: CreditCard },
          { id: 'settings', label: 'Settings', icon: Settings },
          { id: 'activity', label: 'Activity', icon: Activity },
        ].map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center px-4 py-2 rounded-md text-sm font-medium transition-all duration-200 ${
                activeTab === tab.id
                  ? 'bg-gradient-to-r from-green-500 to-emerald-600 text-white shadow-md'
                  : 'text-gray-600 hover:text-green-700 hover:bg-green-50'
              }`}
            >
              <Icon className="w-4 h-4 mr-2" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      {activeTab === 'profile' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Personal Information */}
            <Card className="bg-white/80 backdrop-blur-sm p-0 border-green-200">
              <CardHeader className="bg-green-500 text-white rounded-t-lg p-4 m-0 -mx-px -mt-px">
                <CardTitle className="flex items-center">
                  <User className="w-5 h-5 mr-2" />
                  Personal Information
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6 space-y-4">
                <div>
                  <label className="text-sm font-medium text-gray-700 mb-1 block">
                    Full Name
                  </label>
                  {isEditing ? (
                    <Input
                      value={formData.name}
                      onChange={(e) =>
                        handleInputChange('name', e.target.value)
                      }
                      className="focus:ring-2 focus:ring-green-500 border-green-200"
                    />
                  ) : (
                    <p className="text-gray-900 font-medium">{user.name}</p>
                  )}
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700 mb-1 block">
                    Email
                  </label>
                  {isEditing ? (
                    <Input
                      type="email"
                      value={formData.email}
                      onChange={(e) =>
                        handleInputChange('email', e.target.value)
                      }
                      className="focus:ring-2 focus:ring-green-500 border-green-200"
                    />
                  ) : (
                    <div className="flex items-center">
                      <Mail className="w-4 h-4 mr-2 text-green-500" />
                      <p className="text-gray-900">{user.email}</p>
                    </div>
                  )}
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700 mb-1 block">
                    Mobile
                  </label>
                  {isEditing ? (
                    <Input
                      value={formData.mobile}
                      onChange={(e) =>
                        handleInputChange('mobile', e.target.value)
                      }
                      className="focus:ring-2 focus:ring-green-500 border-green-200"
                    />
                  ) : (
                    <div className="flex items-center">
                      <Phone className="w-4 h-4 mr-2 text-green-500" />
                      <p className="text-gray-900">{user.mobile}</p>
                    </div>
                  )}
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700 mb-1 block">
                    City
                  </label>
                  {isEditing ? (
                    <Input
                      value={formData.city}
                      onChange={(e) =>
                        handleInputChange('city', e.target.value)
                      }
                      className="focus:ring-2 focus:ring-green-500 border-green-200"
                    />
                  ) : (
                    <div className="flex items-center">
                      <MapPin className="w-4 h-4 mr-2 text-green-500" />
                      <p className="text-gray-900">
                        {user.city || 'Not specified'}
                      </p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Company Information */}
            <Card className="bg-white/80 p-0 backdrop-blur-sm border-green-200">
              <CardHeader className="bg-green-500 text-white rounded-t-lg p-4 m-0 -mx-px -mt-px">
                <CardTitle className="flex items-center">
                  <Building className="w-5 h-5 mr-2" />
                  Company Information
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6 space-y-4">
                <div>
                  <label className="text-sm font-medium text-gray-700 mb-1 block">
                    Company Name
                  </label>
                  {isEditing ? (
                    <Input
                      value={formData.company_name}
                      onChange={(e) =>
                        handleInputChange('company_name', e.target.value)
                      }
                      className="focus:ring-2 focus:ring-green-500 border-green-200"
                    />
                  ) : (
                    <p className="text-gray-900">
                      {user.company_name || 'Not specified'}
                    </p>
                  )}
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700 mb-1 block">
                    Domain
                  </label>
                  {isEditing ? (
                    <Input
                      value={formData.domain}
                      onChange={(e) =>
                        handleInputChange('domain', e.target.value)
                      }
                      className="focus:ring-2 focus:ring-green-500 border-green-200"
                    />
                  ) : (
                    <div className="flex items-center">
                      <Globe className="w-4 h-4 mr-2 text-green-500" />
                      <p className="text-gray-900">
                        {user.domain || 'Not specified'}
                      </p>
                    </div>
                  )}
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700 mb-1 block">
                    Role ID
                  </label>
                  <p className="text-gray-900">{user.role_id}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700 mb-1 block">
                    Agent ID
                  </label>
                  <p className="text-gray-900">
                    {user.agent_id || 'Not assigned'}
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Account Details */}
          <Card className="bg-white/80  p-0 backdrop-blur-sm border-green-200">
            <CardHeader className="bg-green-500 text-white rounded-t-lg p-4 m-0 -mx-px -mt-px">
              <CardTitle className="flex items-center">
                <Shield className="w-5 h-5 mr-2" />
                Account Details
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div>
                  <label className="text-sm font-medium text-gray-700 mb-1 block">
                    User ID
                  </label>
                  <p className="text-gray-900 font-mono text-lg">{user.id}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700 mb-1 block">
                    Country ID
                  </label>
                  <p className="text-gray-900">{user.country_id}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700 mb-1 block">
                    Created
                  </label>
                  <div className="flex items-center">
                    <Calendar className="w-4 h-4 mr-2 text-green-500" />
                    <p className="text-gray-900">
                      {formatDate(user.created_at)}
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {activeTab === 'billing' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Balance Card */}
            <Card className="bg-green-50 border-green-200">
              <CardHeader>
                <CardTitle className="flex items-center text-green-700">
                  <DollarSign className="w-5 h-5 mr-2" />
                  Current Balance
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-green-600">
                  {formatCurrency(user.balance)}
                </div>
                <p className="text-sm text-green-600 mt-1">
                  Balance {user.balance_enabled ? 'Enabled' : 'Disabled'}
                </p>
              </CardContent>
            </Card>

            {/* Credit Card */}
            <Card className="bg-blue-50 p-0 border-blue-200">
              <CardHeader>
                <CardTitle className="flex items-center text-blue-700">
                  <Upload className="w-5 h-5 mr-2" />
                  Total Credit
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-blue-600">
                  {formatCurrency(user.credit)}
                </div>
                <p className="text-sm text-blue-600 mt-1">
                  Total credited amount
                </p>
              </CardContent>
            </Card>

            {/* Debit Card */}
            <Card className="bg-red-50 border-red-200">
              <CardHeader>
                <CardTitle className="flex items-center text-red-700">
                  <Download className="w-5 h-5 mr-2" />
                  Total Debit
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-red-600">
                  {formatCurrency(user.debit)}
                </div>
                <p className="text-sm text-red-600 mt-1">
                  Total debited amount
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Message Charges */}
          <Card className="bg-white/80 p-0 backdrop-blur-sm border-green-200">
            <CardHeader className="bg-green-500 text-white rounded-t-lg p-4 m-0 -mx-px -mt-px">
              <CardTitle className="flex items-center">
                <CreditCard className="w-5 h-5 mr-2" />
                Message Charges
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="p-4 bg-gray-50 rounded-lg border border-gray-200">
                  <h4 className="font-semibold text-gray-900 mb-2">
                    Marketing Messages
                  </h4>
                  <p className="text-2xl font-bold text-gray-900">
                    {user.market_msg_charge
                      ? formatCurrency(user.market_msg_charge)
                      : 'N/A'}
                  </p>
                  <p className="text-sm text-gray-500">per message</p>
                </div>
                <div className="p-4 bg-gray-50 rounded-lg border border-gray-200">
                  <h4 className="font-semibold text-gray-900 mb-2">
                    Utility Messages
                  </h4>
                  <p className="text-2xl font-bold text-gray-900">
                    {formatCurrency(user.utilty_msg_charge)}
                  </p>
                  <p className="text-sm text-gray-500">per message</p>
                </div>
                <div className="p-4 bg-gray-50 rounded-lg border border-gray-200">
                  <h4 className="font-semibold text-gray-900 mb-2">
                    Auth Messages
                  </h4>
                  <p className="text-2xl font-bold text-gray-900">
                    {formatCurrency(user.auth_msg_charge)}
                  </p>
                  <p className="text-sm text-gray-500">per message</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {activeTab === 'settings' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-6">
            {/* API Configuration */}
            <Card className="bg-white/80 p-0 backdrop-blur-sm border-green-200">
              <CardHeader className="bg-green-500 text-white rounded-t-lg p-4 m-0 -mx-px -mt-px">
                <CardTitle className="flex items-center">
                  <Key className="w-5 h-5 mr-2" />
                  API Configuration
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6 space-y-4">
                <div>
                  <label className="text-sm font-medium text-gray-700 mb-1 block">
                    API Token
                  </label>
                  <div className="flex items-center space-x-2">
                    <Input
                      type={showApiToken ? 'text' : 'password'}
                      value={user.api_token}
                      readOnly
                      className="font-mono bg-gray-50"
                    />
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setShowApiToken(!showApiToken)}
                      className="border-green-300 text-green-700 hover:bg-green-50"
                    >
                      {showApiToken ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </Button>
                    <Button
                      size="sm"
                      onClick={() => copyToClipboard(user.api_token)}
                      className="bg-green-500 hover:bg-green-600 text-white"
                    >
                      <Copy className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700 mb-1 block">
                    Webhook Token
                  </label>
                  <div className="flex items-center space-x-2">
                    <Input
                      type="password"
                      value={user.webhook_token || 'Not configured'}
                      readOnly
                      className="font-mono bg-gray-50"
                    />
                    <Button
                      size="sm"
                      variant="outline"
                      className="border-green-300 text-green-700 hover:bg-green-50"
                    >
                      <Copy className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Demo Account Info */}
            {user.is_demo === 'on' && (
              <Card className="border-orange-200 bg-orange-50">
                <CardHeader>
                  <CardTitle className="flex items-center text-orange-800">
                    <AlertCircle className="w-5 h-5 mr-2" />
                    Demo Account Information
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-orange-700 mb-2">
                    This is a demo account with limited functionality.
                  </p>
                  <p className="text-sm text-orange-600">
                    Demo expires on: {formatDate(user.demo_end)}
                  </p>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      )}

      {activeTab === 'activity' && (
        <div className="space-y-6">
          <Card className="bg-white/80 p-0 backdrop-blur-sm border-green-200">
            <CardHeader className="bg-green-500 text-white rounded-t-lg p-4 m-0 -mx-px -mt-px">
              <CardTitle className="flex items-center">
                <Activity className="w-5 h-5 mr-2" />
                Recent Activity
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              <div className="space-y-4">
                <div className="flex items-center space-x-3 p-4 bg-green-50 rounded-lg border border-green-200">
                  <Clock className="w-5 h-5 text-green-500" />
                  <div>
                    <p className="font-medium text-gray-900">Profile Updated</p>
                    <p className="text-sm text-gray-600">
                      {formatDate(user.updated_at)}
                    </p>
                  </div>
                </div>
                <div className="flex items-center space-x-3 p-4 bg-blue-50 rounded-lg border border-blue-200">
                  <CheckCircle className="w-5 h-5 text-blue-500" />
                  <div>
                    <p className="font-medium text-gray-900">Account Created</p>
                    <p className="text-sm text-gray-600">
                      {formatDate(user.created_at)}
                    </p>
                  </div>
                </div>
                {user.is_demo === 'on' && (
                  <div className="flex items-center space-x-3 p-4 bg-orange-50 rounded-lg border border-orange-200">
                    <AlertCircle className="w-5 h-5 text-orange-500" />
                    <div>
                      <p className="font-medium text-gray-900">
                        Demo Account Active
                      </p>
                      <p className="text-sm text-gray-600">
                        Expires: {formatDate(user.demo_end)}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
