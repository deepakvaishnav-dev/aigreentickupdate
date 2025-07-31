import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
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
  LogOut,
  Wallet,
} from 'lucide-react';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { logout } from '@/redux/authSlice';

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

interface ProfileDrawerProps {
  userImage?: string;
  userInitials: string;
  mounted: boolean;
  children?: React.ReactNode;
}

export const ProfileDrawer: React.FC<ProfileDrawerProps> = ({
  userImage,
  userInitials,
  mounted,
  children,
}) => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [user, setUser] = useState<User | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [showApiToken, setShowApiToken] = useState(false);
  const [open, setOpen] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    mobile: '',
    company_name: '',
    city: '',
    domain: '',
  });

  useEffect(() => {
    try {
      const storedUserData = localStorage.getItem('ai_green_tick_user');
      if (storedUserData) {
        const userData = JSON.parse(storedUserData);
        setUser(userData);
        setFormData({
          name: userData.name || '',
          email: userData.email || '',
          mobile: userData.mobile || '',
          company_name: userData.company_name || '',
          city: userData.city || '',
          domain: userData.domain || '',
        });
      }
    } catch (error) {
      console.error('Error loading user data from localStorage:', error);
    }
  }, []);

  const handleSignOut = () => {
    try {
      setOpen(false);
      dispatch(logout());
      console.log('Successfully signed out');
      navigate('/login', { replace: true });
    } catch (error) {
      console.error('Error during sign out:', error);
      navigate('/login', { replace: true });
    }
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSave = () => {
    if (user) {
      const updatedUser = {
        ...user,
        name: formData.name,
        email: formData.email,
        mobile: formData.mobile,
        company_name: formData.company_name,
        city: formData.city,
        domain: formData.domain,
        updated_at: new Date().toISOString(),
      };

      localStorage.setItem('ai_green_tick_user', JSON.stringify(updatedUser));
      setUser(updatedUser);
      console.log('Profile data saved to localStorage:', updatedUser);
    }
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
          <Badge
            variant="default"
            className="bg-green-100 text-green-800 hover:bg-green-100"
          >
            <CheckCircle className="w-3 h-3 mr-1" />
            Active
          </Badge>
        );
      case '0':
        return (
          <Badge variant="destructive">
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
      <Badge
        variant="default"
        className="bg-green-100 text-green-800 hover:bg-green-100"
      >
        <div className="w-2 h-2 bg-green-500 rounded-full mr-1 animate-pulse"></div>
        Online
      </Badge>
    ) : (
      <Badge variant="secondary">
        <div className="w-2 h-2 bg-gray-500 rounded-full mr-1"></div>
        Offline
      </Badge>
    );
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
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
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetTrigger asChild>
          <button
            className={`relative h-10 w-10 rounded-full transition-all duration-300 ease-out hover:scale-110 hover:shadow-xl group transform hover:-translate-y-0.5 ${
              mounted ? 'opacity-100 scale-100' : 'opacity-0 scale-75'
            }`}
            type="button"
            style={{ transitionDelay: mounted ? '500ms' : '0ms' }}
          >
            <Avatar className="cursor-pointer h-10 w-10 rounded-full transition-all duration-300 ease-out group-hover:ring-2 group-hover:ring-primary group-hover:ring-offset-2 overflow-hidden">
              {userImage ? (
                <img
                  src={userImage}
                  alt="Profile"
                  className="w-full h-full object-cover transition-transform duration-300 ease-out group-hover:scale-110"
                />
              ) : (
                <AvatarFallback className="bg-gradient-to-br from-primary to-primary/80 text-primary-foreground transition-all duration-300 ease-out group-hover:from-primary/80 group-hover:to-primary w-full h-full">
                  {userInitials}
                </AvatarFallback>
              )}
            </Avatar>
            <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-green-400 border-2 border-white rounded-full shadow-sm">
              <div className="absolute inset-0 bg-green-400 rounded-full animate-ping opacity-75"></div>
            </div>
          </button>
        </SheetTrigger>
        <SheetContent
          side="right"
          className="w-[500px] sm:w-[650px] overflow-y-auto z-[100]"
        >
          <div className="flex items-center justify-center h-full">
            <div className="text-center">
              <User className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground mb-2">
                Loading user profile...
              </p>
              <p className="text-sm text-muted-foreground">
                Make sure user data is stored in localStorage
              </p>
            </div>
          </div>
        </SheetContent>
      </Sheet>
    );
  }

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <button
          className={`relative h-10 w-10 rounded-full transition-all duration-300 ease-out hover:scale-110 hover:shadow-xl group transform hover:-translate-y-0.5 ${
            mounted ? 'opacity-100 scale-100' : 'opacity-0 scale-75'
          }`}
          type="button"
          style={{ transitionDelay: mounted ? '500ms' : '0ms' }}
        >
          <Avatar className="cursor-pointer h-10 w-10 rounded-full transition-all duration-300 ease-out group-hover:ring-2 group-hover:ring-primary group-hover:ring-offset-2 overflow-hidden">
            {userImage ? (
              <img
                src={userImage}
                alt="Profile"
                className="w-full h-full object-cover transition-transform duration-300 ease-out group-hover:scale-110"
              />
            ) : (
              <AvatarFallback className="bg-gradient-to-br from-primary to-primary/80 text-primary-foreground transition-all duration-300 ease-out group-hover:from-primary/80 group-hover:to-primary w-full h-full">
                {userInitials}
              </AvatarFallback>
            )}
          </Avatar>
          <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-green-400 border-2 border-white rounded-full shadow-sm">
            <div className="absolute inset-0 bg-green-400 rounded-full animate-ping opacity-75"></div>
          </div>
        </button>
      </SheetTrigger>

      <SheetContent
        side="right"
        className="w-[500px] sm:w-[650px] overflow-y-auto z-[100]"
      >
        <SheetHeader className="space-y-4">
          <div className="flex items-center space-x-4">
            <div className="relative">
              <Avatar className="w-16 h-16">
                {user.profile_photo ? (
                  <img
                    src={user.profile_photo}
                    alt="Profile"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <AvatarFallback className="bg-gradient-to-br from-primary to-primary/80 text-primary-foreground text-xl">
                    {user.name
                      .split(' ')
                      .map((n) => n[0])
                      .join('')}
                  </AvatarFallback>
                )}
              </Avatar>
              <button className="absolute -bottom-1 -right-1 w-6 h-6 border-2 border-border rounded-full flex items-center justify-center shadow-sm hover:shadow-md transition-shadow">
                <Camera className="w-3 h-3 text-muted-foreground" />
              </button>
            </div>
            <div className="flex-1 min-w-0">
              <SheetTitle className="text-xl font-bold">{user.name}</SheetTitle>
              <SheetDescription className="text-sm">
                {user.email}
              </SheetDescription>
              <div className="flex items-center space-x-2 mt-2">
                {getStatusBadge(user.status)}
                {getOnlineStatusBadge(user.online_status)}
                {user.is_demo === 'on' && (
                  <Badge
                    variant="outline"
                    className="text-orange-600 border-orange-300"
                  >
                    Demo
                  </Badge>
                )}
              </div>
            </div>
          </div>
        </SheetHeader>

        <Separator className="my-6" />

        <Tabs defaultValue="profile" className="w-full">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="profile" className="text-xs">
              <User className="w-4 h-4 mr-1" />
              Profile
            </TabsTrigger>
            <TabsTrigger value="billing" className="text-xs">
              <Wallet className="w-4 h-4 mr-1" />
              Billing
            </TabsTrigger>
            <TabsTrigger value="settings" className="text-xs">
              <Settings className="w-4 h-4 mr-1" />
              Settings
            </TabsTrigger>
            <TabsTrigger value="activity" className="text-xs">
              <Activity className="w-4 h-4 mr-1" />
              Activity
            </TabsTrigger>
          </TabsList>

          <TabsContent value="profile" className="space-y-4">
            <Card>
              <CardHeader className="pb-4">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg flex items-center">
                    <User className="w-5 h-5 mr-2 text-primary" />
                    Personal Information
                  </CardTitle>
                  {!isEditing ? (
                    <Button onClick={() => setIsEditing(true)} size="sm">
                      <Edit className="w-4 h-4 mr-2" />
                      Edit
                    </Button>
                  ) : (
                    <div className="flex space-x-2">
                      <Button onClick={handleSave} size="sm">
                        <Save className="w-4 h-4 mr-2" />
                        Save
                      </Button>
                      <Button
                        onClick={handleCancel}
                        variant="outline"
                        size="sm"
                      >
                        <X className="w-4 h-4 mr-2" />
                        Cancel
                      </Button>
                    </div>
                  )}
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Full Name</Label>
                  {isEditing ? (
                    <Input
                      id="name"
                      value={formData.name}
                      onChange={(e) =>
                        handleInputChange('name', e.target.value)
                      }
                    />
                  ) : (
                    <p className="text-sm font-medium text-foreground">
                      {user.name}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  {isEditing ? (
                    <Input
                      id="email"
                      type="email"
                      value={formData.email}
                      onChange={(e) =>
                        handleInputChange('email', e.target.value)
                      }
                    />
                  ) : (
                    <div className="flex items-center">
                      <Mail className="w-4 h-4 mr-2 text-muted-foreground" />
                      <p className="text-sm">{user.email}</p>
                    </div>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="mobile">Mobile</Label>
                  {isEditing ? (
                    <Input
                      id="mobile"
                      value={formData.mobile}
                      onChange={(e) =>
                        handleInputChange('mobile', e.target.value)
                      }
                    />
                  ) : (
                    <div className="flex items-center">
                      <Phone className="w-4 h-4 mr-2 text-muted-foreground" />
                      <p className="text-sm">{user.mobile}</p>
                    </div>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="city">City</Label>
                  {isEditing ? (
                    <Input
                      id="city"
                      value={formData.city}
                      onChange={(e) =>
                        handleInputChange('city', e.target.value)
                      }
                    />
                  ) : (
                    <div className="flex items-center">
                      <MapPin className="w-4 h-4 mr-2 text-muted-foreground" />
                      <p className="text-sm">{user.city || 'Not specified'}</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-4">
                <CardTitle className="text-lg flex items-center">
                  <Building className="w-5 h-5 mr-2 text-primary" />
                  Company Information
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="company">Company Name</Label>
                  {isEditing ? (
                    <Input
                      id="company"
                      value={formData.company_name}
                      onChange={(e) =>
                        handleInputChange('company_name', e.target.value)
                      }
                    />
                  ) : (
                    <p className="text-sm">
                      {user.company_name || 'Not specified'}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="domain">Domain</Label>
                  {isEditing ? (
                    <Input
                      id="domain"
                      value={formData.domain}
                      onChange={(e) =>
                        handleInputChange('domain', e.target.value)
                      }
                    />
                  ) : (
                    <div className="flex items-center">
                      <Globe className="w-4 h-4 mr-2 text-muted-foreground" />
                      <p className="text-sm">
                        {user.domain || 'Not specified'}
                      </p>
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Role ID</Label>
                    <p className="text-sm">{user.role_id}</p>
                  </div>
                  <div className="space-y-2">
                    <Label>Agent ID</Label>
                    <p className="text-sm">{user.agent_id || 'Not assigned'}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-4">
                <CardTitle className="text-lg flex items-center">
                  <Shield className="w-5 h-5 mr-2 text-primary" />
                  Account Details
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>User ID</Label>
                    <p className="text-sm font-mono">{user.id}</p>
                  </div>
                  <div className="space-y-2">
                    <Label>Country ID</Label>
                    <p className="text-sm">{user.country_id}</p>
                  </div>
                  <div className="space-y-2 col-span-2">
                    <Label>Created</Label>
                    <div className="flex items-center">
                      <Calendar className="w-4 h-4 mr-2 text-muted-foreground" />
                      <p className="text-sm">{formatDate(user.created_at)}</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="billing" className="space-y-4">
            <div className="grid grid-cols-1 gap-4">
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-base flex items-center">
                    <DollarSign className="w-4 h-4 mr-2 text-green-500" />
                    Current Balance
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-green-600">
                    {formatCurrency(user.balance)}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Balance {user.balance_enabled ? 'Enabled' : 'Disabled'}
                  </p>
                </CardContent>
              </Card>

              <div className="grid grid-cols-2 gap-4">
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm flex items-center">
                      <Upload className="w-4 h-4 mr-2 text-green-500" />
                      Total Credit
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-xl font-bold text-green-600">
                      {formatCurrency(user.credit)}
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm flex items-center">
                      <Download className="w-4 h-4 mr-2 text-red-500" />
                      Total Debit
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-xl font-bold text-red-600">
                      {formatCurrency(user.debit)}
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>

            <Card>
              <CardHeader className="pb-4">
                <CardTitle className="text-lg flex items-center">
                  <CreditCard className="w-5 h-5 mr-2 text-primary" />
                  Message Charges
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 gap-3">
                  <div className="p-3 bg-muted rounded-lg">
                    <h4 className="font-medium text-sm mb-1">
                      Marketing Messages
                    </h4>
                    <p className="text-lg font-bold">
                      {user.market_msg_charge
                        ? formatCurrency(user.market_msg_charge)
                        : 'N/A'}
                    </p>
                    <p className="text-xs text-muted-foreground">per message</p>
                  </div>
                  <div className="p-3 bg-muted rounded-lg">
                    <h4 className="font-medium text-sm mb-1">
                      Utility Messages
                    </h4>
                    <p className="text-lg font-bold">
                      {formatCurrency(user.utilty_msg_charge)}
                    </p>
                    <p className="text-xs text-muted-foreground">per message</p>
                  </div>
                  <div className="p-3 bg-muted rounded-lg">
                    <h4 className="font-medium text-sm mb-1">Auth Messages</h4>
                    <p className="text-lg font-bold">
                      {formatCurrency(user.auth_msg_charge)}
                    </p>
                    <p className="text-xs text-muted-foreground">per message</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="settings" className="space-y-4">
            <Card>
              <CardHeader className="pb-4">
                <CardTitle className="text-lg flex items-center">
                  <Key className="w-5 h-5 mr-2 text-primary" />
                  API Configuration
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>API Token</Label>
                  <div className="flex items-center space-x-2">
                    <Input
                      type={showApiToken ? 'text' : 'password'}
                      value={user.api_token}
                      readOnly
                      className="font-mono text-xs flex-1"
                    />
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setShowApiToken(!showApiToken)}
                    >
                      {showApiToken ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => copyToClipboard(user.api_token)}
                    >
                      <Copy className="w-4 h-4" />
                    </Button>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Webhook Token</Label>
                  <div className="flex items-center space-x-2">
                    <Input
                      type="password"
                      value={user.webhook_token || 'Not configured'}
                      readOnly
                      className="font-mono text-xs flex-1"
                    />
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => copyToClipboard(user.webhook_token || '')}
                    >
                      <Copy className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>

            {user.is_demo === 'on' && (
              <Card className="border-orange-200">
                <CardHeader className="pb-4">
                  <CardTitle className="text-lg flex items-center text-orange-800">
                    <AlertCircle className="w-5 h-5 mr-2" />
                    Demo Account Information
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="bg-orange-50 p-4 rounded-lg border border-orange-100">
                    <p className="text-orange-700 mb-2 text-sm">
                      This is a demo account with limited functionality.
                    </p>
                    <p className="text-xs text-orange-600">
                      Demo expires on: {formatDate(user.demo_end)}
                    </p>
                  </div>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="activity" className="space-y-4">
            <Card>
              <CardHeader className="pb-4">
                <CardTitle className="text-lg flex items-center">
                  <Activity className="w-5 h-5 mr-2 text-primary" />
                  Recent Activity
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center space-x-3 p-3 rounded-lg border ue-10border-bl0">
                  <Clock className="w-4 h-4 text-blue-500 flex-shrink-0" />
                  <div className="min-w-0">
                    <p className="font-medium text-sm">Profile Updated</p>
                    <p className="text-xs text-muted-foreground">
                      {formatDate(user.updated_at)}
                    </p>
                  </div>
                </div>
                <div className="flex items-center space-x-3 p-3 bg-green-50 rounded-lg border border-green-100">
                  <CheckCircle className="w-4 h-4 text-green-500 flex-shrink-0" />
                  <div className="min-w-0">
                    <p className="font-medium text-sm">Account Created</p>
                    <p className="text-xs text-muted-foreground">
                      {formatDate(user.created_at)}
                    </p>
                  </div>
                </div>
                {user.is_demo === 'on' && (
                  <div className="flex items-center space-x-3 p-3 bg-orange-50 rounded-lg border border-orange-100">
                    <AlertCircle className="w-4 h-4 text-orange-500 flex-shrink-0" />
                    <div className="min-w-0">
                      <p className="font-medium text-sm">Demo Account Active</p>
                      <p className="text-xs text-muted-foreground">
                        Expires: {formatDate(user.demo_end)}
                      </p>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        <Separator className="my-6" />

        <div className="flex flex-col space-y-2">
          <Button
            onClick={handleSignOut}
            variant="outline"
            className="w-full justify-start text-red-600 border-red-200 hover:bg-red-50 hover:text-red-700"
          >
            <LogOut className="w-4 h-4 mr-2" />
            Sign Out
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  );
};
