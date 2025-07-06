import React, { useState, useEffect } from 'react';
import TemplateHeader from '@/components/campaigns/TemplateHeader';
import TemplateControls from '@/components/campaigns/TemplateControls';
import TemplateTable from '@/components/campaigns/TemplateTable';
import TemplateForm from '@/components/campaigns/TemplateForm';
import ChatWidget from '@/components/campaigns/ChatWidget';
import { Skeleton } from '@/components/ui/skeleton';

interface Template {
  name: string;
  category: string;
  status: string;
  language: string;
  lastUpdated: string;
}


const TemplateHeaderSkeleton = () => (
  <div className="flex justify-between items-center mb-6">
    <div className="space-y-2">
      <Skeleton className="h-8 w-48" />
      <Skeleton className="h-4 w-64" />
    </div>
    <Skeleton className="h-10 w-32" />
  </div>
);

const TemplateControlsSkeleton = () => (
  <div className="flex justify-between items-center mb-6">
    <div className="flex space-x-4">
      <Skeleton className="h-10 w-64" />
      <Skeleton className="h-10 w-32" />
    </div>
    <div className="flex space-x-2">
      <Skeleton className="h-10 w-24" />
      <Skeleton className="h-10 w-24" />
    </div>
  </div>
);

const TemplateTableSkeleton = () => (
  <div className="bg-white rounded-lg ">
    {/* Table Header */}
    <div className="grid grid-cols-6 gap-4 p-4  bg-gray-50">
      <Skeleton className="h-4 w-20" />
      <Skeleton className="h-4 w-16" />
      <Skeleton className="h-4 w-12" />
      <Skeleton className="h-4 w-16" />
      <Skeleton className="h-4 w-20" />
      <Skeleton className="h-4 w-12" />
    </div>

    {/* Table Rows */}
    {Array.from({ length: 5 }).map((_, index) => (
      <div
        key={index}
        className="grid grid-cols-6 gap-4 p-4  "
      >
        <div className="space-y-2">
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-3 w-16" />
        </div>
        <Skeleton className="h-6 w-16 rounded-full" />
        <Skeleton className="h-6 w-20 rounded-full" />
        <Skeleton className="h-4 w-16" />
        <Skeleton className="h-4 w-20" />
        <div className="flex space-x-2">
          <Skeleton className="h-8 w-8 rounded" />
          <Skeleton className="h-8 w-8 rounded" />
          <Skeleton className="h-8 w-8 rounded" />
        </div>
      </div>
    ))}
  </div>
);

const LoadingSkeleton = () => (
  <div className="flex-1 flex flex-col">
    <div className="p-6">
      <div className="max-w-7xl mx-auto">
        <TemplateHeaderSkeleton />
        <TemplateControlsSkeleton />
        <TemplateTableSkeleton />
      </div>
    </div>
  </div>
);

const YourTemplates: React.FC = () => {
  const [activeTab, setActiveTab] = useState<string>('Your Templates');
  const [sortBy, setSortBy] = useState<string>('latest');
  const [showTemplateForm, setShowTemplateForm] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(true);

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


  useEffect(() => {
    const fetchTemplates = async () => {
      setIsLoading(true);

      // Simulate API delay
      await new Promise((resolve) => setTimeout(resolve, 2000));

      // TODO: Replace with actual API call
      // const response = await fetch('/api/templates');
      // const data = await response.json();

      setIsLoading(false);
    };

    fetchTemplates();
  }, []);


  if (isLoading) {
    return <LoadingSkeleton />;
  }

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
    <div className="flex-1 flex flex-col">
      <div className="p-6">
        <div className="max-w-7xl mx-auto">
          <TemplateHeader onNewTemplate={() => setShowTemplateForm(true)} />
          <TemplateControls sortBy={sortBy} setSortBy={setSortBy} />
          <TemplateTable templates={templates} />
        </div>
      </div>

      <ChatWidget />
    </div>
  );
};

export default YourTemplates;
