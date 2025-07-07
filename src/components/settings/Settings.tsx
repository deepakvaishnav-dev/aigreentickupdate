import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import {
  User,
  Settings,
  Tag,
  Download,
  MessageSquare,
  Building2,
  Phone,
  Mail,
  Globe,
  MapPin,
  Clock,
  Languages,
  HelpCircle,
  ArrowRight,
} from 'lucide-react';

// Types for API integration
interface BusinessProfile {
  id: string;
  name: string;
  profilePicture: string;
  phoneNumber: string;
  businessAddress: string;
  emailForBusinessContact: string;
  businessWebsite1: string;
  businessWebsite2: string;
  about: string;
  businessDescription: string;
  businessIndustry: string;
}

interface GeneralSettings {
  customerTimeZone: string;
  language: string;
  supportButtonEnabled: boolean;
  contentDirection: string;
  sendReportSchedule: string;
}

// Static data (to be replaced with API calls)
const staticBusinessProfile: BusinessProfile = {
  id: '1',
  name: 'aiGreenTick',
  profilePicture: '',
  phoneNumber: '+14798024855',
  businessAddress: '',
  emailForBusinessContact: 'support@wati.io',
  businessWebsite1: 'https://wati.io',
  businessWebsite2: '',
  about: 'WATI.io - WhatsApp Official API Partner',
  businessDescription: 'WATI Trial Sandbox',
  businessIndustry: 'Professional Services',
};

const staticGeneralSettings: GeneralSettings = {
  customerTimeZone:
    '(GMT+08:00) Beijing, Chongqing, Hong Kong, Urumqi, Kuala Lumpur, Singapore, Taipei, Perth, Irkutsk, Ulaanbaatar',
  language: 'English',
  supportButtonEnabled: false,
  contentDirection: 'Initial',
  sendReportSchedule: '',
};

const sidebarItems = [
  {
    id: 'business-profile',
    label: 'Business profile',
    icon: Building2,
    active: true,
  },
  { id: 'general', label: 'General', icon: Settings, active: false },
  { id: 'tags', label: 'Tags and Attributes', icon: Tag, active: false },
  {
    id: 'import-export',
    label: 'Import/Export chats',
    icon: Download,
    active: false,
  },
  {
    id: 'message-deletion',
    label: 'Message deletion',
    icon: MessageSquare,
    active: false,
  },
];

const UserSettings: React.FC = () => {
  const [activeTab, setActiveTab] = useState<string>('business-profile');
  const [businessProfile, setBusinessProfile] = useState<BusinessProfile>(
    staticBusinessProfile
  );
  const [generalSettings, setGeneralSettings] = useState<GeneralSettings>(
    staticGeneralSettings
  );

  // Functions to be connected to APIs later
  const updateBusinessProfile = async (
    updatedProfile: Partial<BusinessProfile>
  ) => {
    // TODO: Replace with actual API call
    setBusinessProfile((prev) => ({ ...prev, ...updatedProfile }));
  };

  const updateGeneralSettings = async (
    updatedSettings: Partial<GeneralSettings>
  ) => {
    // TODO: Replace with actual API call
    setGeneralSettings((prev) => ({ ...prev, ...updatedSettings }));
  };

  const createReportSchedule = async () => {
    // TODO: Replace with actual API call
    console.log('Creating report schedule...');
  };

  const changeProfilePicture = async (file: File) => {
    // TODO: Replace with actual API call
    console.log('Changing profile picture...', file);
  };

  const renderBusinessProfile = () => (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-semibold mb-6">Business profile</h2>

        {/* Profile Picture Section */}
        <div className="mb-8">
          <Label className="text-sm font-medium mb-4 block">
            Profile picture
          </Label>
          <div className="flex items-center space-x-4">
            <div className="w-24 h-24 bg-green-500 rounded-lg flex items-center justify-center">
              <div className="w-8 h-8 bg-white rounded-sm flex items-center justify-center">
                <MessageSquare className="w-4 h-4 text-green-500" />
              </div>
            </div>
            <div className="text-2xl font-bold">wati</div>
          </div>
          <Button
            variant="outline"
            className="mt-4 text-green-600 border-green-600 hover:bg-green-50"
            onClick={() =>
              document.getElementById('profile-picture-input')?.click()
            }
          >
            Change profile picture
          </Button>
          <input
            id="profile-picture-input"
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) changeProfilePicture(file);
            }}
          />
        </div>

        {/* Form Fields */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Phone Number */}
          <div>
            <Label htmlFor="phone">Phone number</Label>
            <Input
              id="phone"
              value={businessProfile.phoneNumber}
              onChange={(e) =>
                updateBusinessProfile({ phoneNumber: e.target.value })
              }
              className="mt-1"
            />
          </div>

          {/* About */}
          <div>
            <Label htmlFor="about">About</Label>
            <Input
              id="about"
              value={businessProfile.about}
              onChange={(e) => updateBusinessProfile({ about: e.target.value })}
              className="mt-1"
            />
          </div>

          {/* Business Address */}
          <div>
            <Label htmlFor="address">Business address</Label>
            <Input
              id="address"
              value={businessProfile.businessAddress}
              onChange={(e) =>
                updateBusinessProfile({ businessAddress: e.target.value })
              }
              className="mt-1"
              placeholder=""
            />
          </div>

          {/* Business Description */}
          <div>
            <Label htmlFor="description">Business description</Label>
            <Input
              id="description"
              value={businessProfile.businessDescription}
              onChange={(e) =>
                updateBusinessProfile({ businessDescription: e.target.value })
              }
              className="mt-1"
            />
          </div>

          {/* Email for Business Contact */}
          <div>
            <Label htmlFor="email">Email for business contact</Label>
            <Input
              id="email"
              value={businessProfile.emailForBusinessContact}
              onChange={(e) =>
                updateBusinessProfile({
                  emailForBusinessContact: e.target.value,
                })
              }
              className="mt-1"
            />
          </div>

          {/* Business Industry */}
          <div>
            <Label htmlFor="industry">Business industry</Label>
            <Select
              value={businessProfile.businessIndustry}
              onValueChange={(value) =>
                updateBusinessProfile({ businessIndustry: value })
              }
            >
              <SelectTrigger className="mt-1">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Professional Services">
                  Professional Services
                </SelectItem>
                <SelectItem value="Technology">Technology</SelectItem>
                <SelectItem value="Healthcare">Healthcare</SelectItem>
                <SelectItem value="Education">Education</SelectItem>
                <SelectItem value="Retail">Retail</SelectItem>
                <SelectItem value="Finance">Finance</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Business Website 1 */}
          <div>
            <Label htmlFor="website1">Business website 1</Label>
            <Input
              id="website1"
              value={businessProfile.businessWebsite1}
              onChange={(e) =>
                updateBusinessProfile({ businessWebsite1: e.target.value })
              }
              className="mt-1"
            />
          </div>

          {/* Business Website 2 */}
          <div>
            <Label htmlFor="website2">Business website 2</Label>
            <Input
              id="website2"
              value={businessProfile.businessWebsite2}
              onChange={(e) =>
                updateBusinessProfile({ businessWebsite2: e.target.value })
              }
              className="mt-1"
              placeholder=""
            />
          </div>
        </div>
      </div>
    </div>
  );

  const renderGeneral = () => (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-semibold mb-6">General</h2>

        {/* Profile Picture Section */}
        <div className="mb-8">
          <Label className="text-sm font-medium mb-4 block">
            Profile picture
          </Label>
          <div className="flex items-center space-x-4">
            <div className="w-24 h-24 bg-green-500 rounded-lg flex items-center justify-center">
              <div className="w-8 h-8 bg-white rounded-sm flex items-center justify-center">
                <MessageSquare className="w-4 h-4 text-green-500" />
              </div>
            </div>
            <div className="text-2xl font-bold">wati</div>
          </div>
          <Button
            variant="outline"
            className="mt-4 text-green-600 border-green-600 hover:bg-green-50"
            onClick={() =>
              document.getElementById('profile-picture-input-2')?.click()
            }
          >
            Change profile picture
          </Button>
          <input
            id="profile-picture-input-2"
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) changeProfilePicture(file);
            }}
          />
        </div>

        {/* Send Report Schedule */}
        <div className="mb-6">
          <div className="flex items-center space-x-4">
            <Label className="text-sm font-medium">Send report schedule:</Label>
            <Button
              className="bg-green-600 hover:bg-green-700"
              onClick={createReportSchedule}
            >
              Create schedule
            </Button>
          </div>
        </div>

        {/* Customer TimeZone */}
        <div className="mb-6">
          <Label htmlFor="timezone" className="text-sm font-medium mb-2 block">
            Customer TimeZone
          </Label>
          <Select
            value={generalSettings.customerTimeZone}
            onValueChange={(value) =>
              updateGeneralSettings({ customerTimeZone: value })
            }
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="(GMT+08:00) Beijing, Chongqing, Hong Kong, Urumqi, Kuala Lumpur, Singapore, Taipei, Perth, Irkutsk, Ulaanbaatar">
                (GMT+08:00) Beijing, Chongqing, Hong Kong, Urumqi, Kuala Lumpur,
                Singapore, Taipei, Perth, Irkutsk, Ulaanbaatar
              </SelectItem>
              <SelectItem value="(GMT+00:00) Greenwich Mean Time">
                (GMT+00:00) Greenwich Mean Time
              </SelectItem>
              <SelectItem value="(GMT-05:00) Eastern Standard Time">
                (GMT-05:00) Eastern Standard Time
              </SelectItem>
              <SelectItem value="(GMT+05:30) India Standard Time">
                (GMT+05:30) India Standard Time
              </SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Settings Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Language */}
          <div>
            <Label
              htmlFor="language"
              className="text-sm font-medium mb-2 block"
            >
              Language <span className="text-red-500">*</span>
            </Label>
            <Select
              value={generalSettings.language}
              onValueChange={(value) =>
                updateGeneralSettings({ language: value })
              }
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="English">English</SelectItem>
                <SelectItem value="Spanish">Spanish</SelectItem>
                <SelectItem value="French">French</SelectItem>
                <SelectItem value="German">German</SelectItem>
                <SelectItem value="Chinese">Chinese</SelectItem>
                <SelectItem value="Japanese">Japanese</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Support Button Enabled */}
          <div>
            <Label
              htmlFor="support-button"
              className="text-sm font-medium mb-2 block"
            >
              Support button enabled <span className="text-red-500">*</span>
            </Label>
            <Select
              value={generalSettings.supportButtonEnabled ? 'Yes' : 'No'}
              onValueChange={(value) =>
                updateGeneralSettings({ supportButtonEnabled: value === 'Yes' })
              }
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Yes">Yes</SelectItem>
                <SelectItem value="No">No</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Content Direction */}
          <div>
            <Label
              htmlFor="content-direction"
              className="text-sm font-medium mb-2 block"
            >
              Content direction <span className="text-red-500">*</span>
            </Label>
            <Select
              value={generalSettings.contentDirection}
              onValueChange={(value) =>
                updateGeneralSettings({ contentDirection: value })
              }
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Initial">Initial</SelectItem>
                <SelectItem value="LTR">Left to Right</SelectItem>
                <SelectItem value="RTL">Right to Left</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex h-screen bg-gray-50">
      {/* Sidebar */}
      <div className="w-64 bg-white border-r border-gray-200">
        <div className="p-4">
          <div className="space-y-1">
            {sidebarItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;

              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full flex items-center space-x-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-green-50 text-green-700 border-r-2 border-green-600'
                      : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-auto">
        <div className="p-8">
          {activeTab === 'business-profile' && renderBusinessProfile()}
          {activeTab === 'general' && renderGeneral()}
          {activeTab === 'tags' && (
            <div className="text-center py-12">
              <Tag className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-500">
                Tags and Attributes section coming soon...
              </p>
            </div>
          )}
          {activeTab === 'import-export' && (
            <div className="text-center py-12">
              <Download className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-500">
                Import/Export chats section coming soon...
              </p>
            </div>
          )}
          {activeTab === 'message-deletion' && (
            <div className="text-center py-12">
              <MessageSquare className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-500">
                Message deletion section coming soon...
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default UserSettings;
