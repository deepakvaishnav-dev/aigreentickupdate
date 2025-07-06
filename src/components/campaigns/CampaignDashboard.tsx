import React, { useState } from 'react';
import {
  MessageCircle,
  CheckCircle,
  CheckCheck,
  AlertTriangle,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  ChartLegend,
  ChartLegendContent,
} from '@/components/ui/chart';
import {
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
} from 'recharts';

const CampaignDashboard = () => {
  const [activeTab, setActiveTab] = useState('Dashboard Overview');

  // Chart config for shadcn charts
  const pieChartConfig = {
    completed: {
      label: 'Completed',
      color: '#22c55e',
    },
  };

  const lineChartConfig = {
    sent: {
      label: 'Sent',
      color: '#3b82f6',
    },
    delivered: {
      label: 'Delivered',
      color: '#22c55e',
    },
    read: {
      label: 'Read',
      color: '#a855f7',
    },
  };

  const pieData = [{ name: 'COMPLETED', value: 100, fill: '#22c55e' }];

  const lineData = [
    { day: 'Day 1', sent: 8, delivered: 8, read: 0 },
    { day: 'Day 5', sent: 7, delivered: 7, read: 0 },
    { day: 'Day 10', sent: 6, delivered: 6, read: 0 },
    { day: 'Day 15', sent: 5, delivered: 5, read: 0 },
    { day: 'Day 20', sent: 4.5, delivered: 4.5, read: 0 },
    { day: 'Day 25', sent: 4, delivered: 4, read: 0 },
    { day: 'Day 30', sent: 4, delivered: 4, read: 0 },
  ];

  const campaigns = [
    {
      id: 1,
      name: 'testing with image',
      phonebook: 'Codeyon',
      status: 'COMPLETED',
      sent: 4,
      delivered: 4,
      read: 0,
      failed: 0,
      created: '10/6/2025, 3:48:55 pm',
    },
    {
      id: 2,
      name: 'send campaign',
      phonebook: '',
      status: 'COMPLETED',
      sent: 8,
      delivered: 8,
      read: 0,
      failed: 0,
      created: '6/6/2025, 9:29:54 pm',
    },
  ];

  const stats = [
    {
      icon: MessageCircle,
      value: '2',
      label: 'Total Campaigns',
      iconColor: 'text-green-500',
      bgColor: 'bg-green-50',
    },
    {
      icon: CheckCircle,
      value: '12',
      label: 'Messages Sent',
      iconColor: 'text-green-500',
      bgColor: 'bg-green-50',
    },
    {
      icon: CheckCheck,
      value: '12',
      label: 'Messages Delivered',
      iconColor: 'text-blue-500',
      bgColor: 'bg-blue-50',
    },
    {
      icon: AlertTriangle,
      value: '0',
      label: 'Failed Messages',
      iconColor: 'text-red-500',
      bgColor: 'bg-red-50',
    },
  ];

  return (
    <div className="flex-1 flex flex-col bg-gray-50 min-h-screen">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-6 py-6">
        <h1 className="text-3xl font-bold text-green-500 mb-6">
          WhatsApp Campaign Dashboard
        </h1>

        {/* Tabs */}
        <div className="flex space-x-8">
          <button
            onClick={() => setActiveTab('Dashboard Overview')}
            className={`pb-2 border-b-2 font-medium ${
              activeTab === 'Dashboard Overview'
                ? 'border-green-500 text-green-600'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            Dashboard Overview
          </button>
          <button
            onClick={() => setActiveTab('All Campaigns')}
            className={`pb-2 border-b-2 font-medium ${
              activeTab === 'All Campaigns'
                ? 'border-green-500 text-green-600'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            All Campaigns
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 p-6">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {stats.map((stat, index) => (
            <Card key={index} className="border-0 shadow-sm">
              <CardContent className="p-6">
                <div className="flex items-center space-x-4">
                  <div className={`p-3 rounded-lg ${stat.bgColor}`}>
                    <stat.icon className={`w-8 h-8 ${stat.iconColor}`} />
                  </div>
                  <div>
                    <div className="text-3xl font-bold text-gray-900">
                      {stat.value}
                    </div>
                    <div className="text-sm text-gray-600 mt-1">
                      {stat.label}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Charts Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          {/* Pie Chart */}
          <Card className="border-0 shadow-sm">
            <CardHeader>
              <CardTitle className="text-lg font-semibold text-gray-900">
                Campaign Status Distribution
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ChartContainer
                config={pieChartConfig}
                className="mx-auto aspect-square max-h-[250px]"
              >
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={100}
                    paddingAngle={0}
                    dataKey="value"
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.fill} />
                    ))}
                  </Pie>
                  <text
                    x="50%"
                    y="50%"
                    textAnchor="middle"
                    dominantBaseline="middle"
                    className="text-2xl font-bold fill-white"
                  >
                    100.0%
                  </text>
                  <ChartTooltip content={<ChartTooltipContent />} />
                </PieChart>
              </ChartContainer>
              <div className="flex items-center justify-center mt-4">
                <div className="flex items-center space-x-2">
                  <div className="w-3 h-3 rounded-full bg-green-500"></div>
                  <span className="text-sm text-gray-600">COMPLETED</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Line Chart */}
          <Card className="border-0 shadow-sm">
            <CardHeader>
              <CardTitle className="text-lg font-semibold text-gray-900">
                Message Statistics (Last 30 Days)
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ChartContainer
                config={lineChartConfig}
                className="max-h-[250px] w-full"
              >
                <LineChart data={lineData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis
                    dataKey="day"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fontSize: 12, fill: '#666' }}
                  />
                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    tick={{ fontSize: 12, fill: '#666' }}
                  />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <ChartLegend content={<ChartLegendContent />} />
                  <Line
                    type="monotone"
                    dataKey="sent"
                    stroke="var(--color-sent)"
                    strokeWidth={2}
                    dot={{ fill: 'var(--color-sent)', r: 4 }}
                  />
                  <Line
                    type="monotone"
                    dataKey="delivered"
                    stroke="var(--color-delivered)"
                    strokeWidth={2}
                    dot={{ fill: 'var(--color-delivered)', r: 4 }}
                  />
                  <Line
                    type="monotone"
                    dataKey="read"
                    stroke="var(--color-read)"
                    strokeWidth={2}
                    dot={{ fill: 'var(--color-read)', r: 4 }}
                  />
                </LineChart>
              </ChartContainer>
            </CardContent>
          </Card>
        </div>

        {/* Recent Campaigns Table */}
        <Card className="border-0 shadow-sm">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-lg font-semibold text-gray-900">
                Recent Campaigns
              </CardTitle>
              <Button
                variant="outline"
                className="text-green-600 border-green-600 hover:bg-green-50"
              >
                View All
              </Button>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-200">
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                      Campaign Name
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                      Phonebook
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                      Sent
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                      Delivered
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                      Read
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                      Failed
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                      Created
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {campaigns.map((campaign) => (
                    <tr key={campaign.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap font-medium text-gray-900">
                        {campaign.name}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-gray-600">
                        {campaign.phonebook}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <Badge className="bg-green-500 hover:bg-green-600 text-white">
                          {campaign.status}
                        </Badge>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-gray-900">
                        {campaign.sent}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-gray-900">
                        {campaign.delivered}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-gray-900">
                        {campaign.read}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-gray-900">
                        {campaign.failed}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-gray-600 text-sm">
                        {campaign.created}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <Button
                          variant="outline"
                          size="sm"
                          className="text-green-600 border-green-600 hover:bg-green-50"
                        >
                          Details
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default CampaignDashboard;
