import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  Filter,
  Languages,
  ChevronDown,
  User,
  CheckCircle,
  Circle,
} from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
  DropdownMenuLabel,
} from '@/components/ui/dropdown-menu';
import { Badge } from '@/components/ui/badge';

interface Agent {
  id: number;
  name: string;
  email: string;
  isOnline: boolean;
  avatar?: string;
  initials: string;
}

interface ChatHeaderProps {
  selectedConversation: {
    name: string;
    phone: string;
    avatar: string;
  };
  showFilterModal: boolean;
  onToggleFilter: () => void;
  selectedAgent?: Agent;
  onAgentChange: (agent: Agent) => void;
}

export default function ChatHeader({
  selectedConversation,
  showFilterModal,
  onToggleFilter,
  selectedAgent,
  onAgentChange,
}: ChatHeaderProps) {
  // Dummy agents data - replace with API data later
  const agents: Agent[] = [
    {
      id: 1,
      name: 'John Doe',
      email: 'john@company.com',
      isOnline: true,
      initials: 'JD',
    },
    {
      id: 2,
      name: 'Sarah Wilson',
      email: 'sarah@company.com',
      isOnline: true,
      initials: 'SW',
    },
    {
      id: 3,
      name: 'Mike Johnson',
      email: 'mike@company.com',
      isOnline: false,
      initials: 'MJ',
    },
    {
      id: 4,
      name: 'Emily Chen',
      email: 'emily@company.com',
      isOnline: true,
      initials: 'EC',
    },
  ];

  const onlineAgents = agents.filter((agent) => agent.isOnline);
  const offlineAgents = agents.filter((agent) => !agent.isOnline);

  return (
    <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between bg-white">
      {/* Customer Info */}
      <div className="flex items-center space-x-3">
        <div className="w-10 h-10 bg-green-500 rounded-full flex items-center justify-center text-white font-semibold">
          {selectedConversation.avatar}
        </div>
        <div>
          <h3 className="font-semibold text-gray-900">
            {selectedConversation.name}
          </h3>
          <p className="text-sm text-gray-500">{selectedConversation.phone}</p>
        </div>
      </div>

      {/* Agent Selection & Actions */}
      <div className="flex items-center space-x-4">
        {/* Agent Selector */}
        <div className="flex items-center space-x-2">
          <span className="text-sm text-gray-600 font-medium">Send as:</span>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="outline"
                className="flex items-center space-x-2 min-w-[140px] justify-between"
              >
                <div className="flex items-center space-x-2">
                  {selectedAgent ? (
                    <>
                      <div className="w-6 h-6 bg-green-500 rounded-full flex items-center justify-center text-white text-xs font-semibold">
                        {selectedAgent.initials}
                      </div>
                      <span className="text-sm truncate max-w-[80px]">
                        {selectedAgent.name}
                      </span>
                      <div
                        className={`w-2 h-2 rounded-full ${
                          selectedAgent.isOnline
                            ? 'bg-green-500'
                            : 'bg-gray-400'
                        }`}
                      />
                    </>
                  ) : (
                    <>
                      <User className="w-4 h-4 text-gray-400" />
                      <span className="text-sm text-gray-500">
                        Select Agent
                      </span>
                    </>
                  )}
                </div>
                <ChevronDown className="w-4 h-4 text-gray-400" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-64">
              <DropdownMenuLabel className="flex items-center justify-between">
                <span>Available Agents</span>
                <Badge variant="secondary" className="text-xs">
                  {onlineAgents.length} online
                </Badge>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />

              {/* Online Agents */}
              {onlineAgents.length > 0 && (
                <>
                  <div className="px-2 py-1">
                    <div className="flex items-center space-x-2 text-xs text-green-600 font-medium">
                      <CheckCircle className="w-3 h-3" />
                      <span>Online ({onlineAgents.length})</span>
                    </div>
                  </div>
                  {onlineAgents.map((agent) => (
                    <DropdownMenuItem
                      key={agent.id}
                      onClick={() => onAgentChange(agent)}
                      className="flex items-center space-x-3 p-3 cursor-pointer"
                    >
                      <div className="relative">
                        <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center text-white text-sm font-semibold">
                          {agent.initials}
                        </div>
                        <div className="absolute -bottom-1 -right-1 w-3 h-3 bg-green-500 border-2 border-white rounded-full" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-medium text-gray-900 truncate">
                          {agent.name}
                        </div>
                        <div className="text-xs text-gray-500 truncate">
                          {agent.email}
                        </div>
                      </div>
                      {selectedAgent?.id === agent.id && (
                        <CheckCircle className="w-4 h-4 text-green-500" />
                      )}
                    </DropdownMenuItem>
                  ))}
                </>
              )}

              {/* Offline Agents */}
              {offlineAgents.length > 0 && (
                <>
                  <DropdownMenuSeparator />
                  <div className="px-2 py-1">
                    <div className="flex items-center space-x-2 text-xs text-gray-500 font-medium">
                      <Circle className="w-3 h-3" />
                      <span>Offline ({offlineAgents.length})</span>
                    </div>
                  </div>
                  {offlineAgents.map((agent) => (
                    <DropdownMenuItem
                      key={agent.id}
                      onClick={() => onAgentChange(agent)}
                      className="flex items-center space-x-3 p-3 cursor-pointer opacity-60"
                    >
                      <div className="relative">
                        <div className="w-8 h-8 bg-gray-400 rounded-full flex items-center justify-center text-white text-sm font-semibold">
                          {agent.initials}
                        </div>
                        <div className="absolute -bottom-1 -right-1 w-3 h-3 bg-gray-400 border-2 border-white rounded-full" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-medium text-gray-900 truncate">
                          {agent.name}
                        </div>
                        <div className="text-xs text-gray-500 truncate">
                          {agent.email}
                        </div>
                      </div>
                      {selectedAgent?.id === agent.id && (
                        <CheckCircle className="w-4 h-4 text-gray-500" />
                      )}
                    </DropdownMenuItem>
                  ))}
                </>
              )}

              {/* No Agents Available */}
              {agents.length === 0 && (
                <div className="p-4 text-center text-gray-500 text-sm">
                  No agents available
                </div>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center space-x-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={onToggleFilter}
            className={`relative ${showFilterModal ? 'bg-gray-100' : ''}`}
          >
            <Filter className="w-4 h-4" />
          </Button>
          <Button variant="ghost" size="sm">
            <Languages className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}
