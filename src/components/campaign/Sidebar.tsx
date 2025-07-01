import React from 'react';
import { Button } from '@/components/ui/button';
import {
  Radio,
  MessageSquare,
  FileText,
  History,
  Calendar,
} from 'lucide-react';
import campaginImg from '@/assets/campaign.svg'
interface SidebarItem {
  icon: any;
  label: string;
  active: boolean;
}

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ activeTab, setActiveTab }) => {
  const sidebarItems: SidebarItem[] = [
    { icon: MessageSquare, label: 'Template Messages', active: false },
    { icon: FileText, label: 'Template Library', active: false },
    { icon: Radio, label: 'Your Templates', active: true },
    { icon: History, label: 'Broadcast History', active: false },
    { icon: Calendar, label: 'Scheduled Broadcasts', active: false },
  ];

  return (
    <div className="w-64 bg-white border-r border-gray-200 min-h-screen">
      {/* Header Section with Image */}
      <div className="p-4 ">
        <div className="flex flex-col items-center space-y-3">
          <div className="w-full   overflow-hidden  flex items-center justify-center">
            <img
              src={campaginImg}
              alt="Campaign Logo"
              className="w-full h-full object-cover"
              onError={(e) => {
             
                e.currentTarget.style.display = 'none';
                e.currentTarget.nextElementSibling.style.display = 'flex';
              }}
            />
         
            <Radio
              className="w-24 h-24 text-gray-400"
              style={{ display: 'none' }}
            />
          </div>
       
        </div>
      </div>

      {/* Navigation Items */}
      <div className="p-4 space-y-2">
        {sidebarItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.label;
          return (
            <Button
              key={item.label}
              variant={isActive ? 'secondary' : 'ghost'}
              className={`w-full justify-start transition-all duration-200 ${
                isActive
                  ? 'bg-green-50 text-green-600 border-r-2 border-green-500'
                  : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
              }`}
              onClick={() => setActiveTab(item.label)}
            >
              <Icon className="w-4 h-4 mr-2" />
              {item.label}
            </Button>
          );
        })}
      </div>
    </div>
  );
};

export default Sidebar;
