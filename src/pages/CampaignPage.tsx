import React, { useState } from 'react';
import Sidebar from '@/components/campaign/Sidebar';
import TemplateHeader from '@/components/campaign/TemplateHeader'
import TemplateControls from '@/components/campaign/TemplateControls';
import TemplateTable from '@/components/campaign/TemplateTable'
import TemplateForm from '@/components/campaign/TemplateForm';
import ChatWidget from '@/components/campaign/ChatWidget';

interface Template {
  name: string;
  category: string;
  status: string;
  language: string;
  lastUpdated: string;
}

const CampaignPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<string>('Your Templates');
  const [sortBy, setSortBy] = useState<string>('latest');
  const [showTemplateForm, setShowTemplateForm] = useState<boolean>(false);

  const templates: Template[] = [
    {
      name: 'gas',
      category: 'Utility',
      status: 'Approved',
      language: 'Hindi',
      lastUpdated: '11/02/2025',
    },
    {
      name: 'welcome_wati_v2',
      category: 'Marketing',
      status: 'Approved',
      language: 'English (US)',
      lastUpdated: '27/10/2023',
    },
    {
      name: 'welcome_wati_v1',
      category: 'Marketing',
      status: 'Approved',
      language: 'English (US)',
      lastUpdated: '27/10/2023',
    },
  ];

  if (showTemplateForm) {
    return (
      <TemplateForm
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onBack={() => setShowTemplateForm(false)}
      />
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="flex">
        <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />

        <div className="flex-1 p-6">
          <div className="max-w-7xl mx-auto">
            <TemplateHeader onNewTemplate={() => setShowTemplateForm(true)} />
            <TemplateControls sortBy={sortBy} setSortBy={setSortBy} />
            <TemplateTable templates={templates} />
          </div>
        </div>
      </div>

      <ChatWidget />
    </div>
  );
};

export default CampaignPage;
