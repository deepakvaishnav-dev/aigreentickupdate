import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  Plus,
  Eye,
  Trash2,
  UserCheck,
  X,
  Users,
  Phone,
  Edit,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import agentLoginIcon from '@/assets/agent_login.svg';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { fetchWhatsAppNumbers, clearError } from '@/redux/whatsappSlice';
import type { RootState, AppDispatch } from '@/redux/store/index';
import { MetaConnectionCompact } from '@/components/navbar/MetaConnectionButton'

interface NewAgent {
  email: string;
  password: string;
  name: string;
  mobile: string;
  comments: string;
}

interface Agent {
  id: number;
  name: string;
  email: string;
  mobile: string;
  comments: string;
  isActive: boolean;
  chats: number;
}

interface NewWhatsAppNumber {
  whatsapp_no: string;
  whatsapp_no_id: string;
  whatsapp_biz_id: string;
  parmenent_token: string;
  token: string;
}

const AgentSidebar = ({
  activeTab,
  setActiveTab,
}: {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}) => {
  const sidebarItems = [
    { key: 'agents', icon: Users, label: 'Agents Login' },
    { key: 'whatsapp', icon: Phone, label: 'Manage Official Numbers' },
  ];

  return (
    <div className="w-64 bg-card border-r border-border min-h-full">
      <div className="p-4 space-y-1">
        <div className="flex flex-col gap-2 mb-5 mt-5 items-center space-y-3">
          <div className="w-full overflow-hidden flex items-center justify-center">
            <img
              src={agentLoginIcon}
              alt="Campaign Logo"
              className="w-full h-full object-cover"
              onError={(e) => {
                e.currentTarget.style.display = 'none';
                const nextElement = e.currentTarget
                  .nextElementSibling as HTMLElement;
                if (nextElement) {
                  nextElement.style.display = 'flex';
                }
              }}
            />
            {/* <Radio
                      className="w-24 h-24 text-gray-400"
                      style={{ display: 'none' }}
                    /> */}
          </div>
          <div className="text-center">
            <h2 className="text-lg font-semibold text-gray-900">
             Agent Manager
            </h2>
            <p className="text-sm text-gray-600">Manage your Agents and Whatsapp Account</p>
          </div>
        </div>
        {sidebarItems.map((item) => (
          <Button
            key={item.key}
            variant={activeTab === item.key ? 'default' : 'ghost'}
            onClick={() => setActiveTab(item.key)}
            className={`w-full justify-start ${
              activeTab === item.key
                ? 'bg-primary/10 text-primary border-r-2 border-primary'
                : 'text-muted-foreground hover:text-foreground hover:bg-accent'
            }`}
          >
            <item.icon className="w-4 h-4 mr-3" />
            {item.label}
          </Button>
        ))}
      </div>
    </div>
  );
};

const AddAgentForm = ({
  onClose,
  onAdd,
}: {
  onClose: () => void;
  onAdd: (agent: NewAgent) => void;
}) => {
  const [formData, setFormData] = useState<NewAgent>({
    email: '',
    password: '',
    name: '',
    mobile: '',
    comments: '',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onAdd(formData);
    setFormData({
      email: '',
      password: '',
      name: '',
      mobile: '',
      comments: '',
    });
    onClose();
  };

  return (
    <div className="bg-card rounded-lg border border-border p-6 mb-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl font-semibold text-card-foreground">
            Add New Agent
          </h2>
          <p className="text-muted-foreground mt-1">
            Fill in the details to create a new agent account
          </p>
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={onClose}
          className="bg-primary hover:bg-primary/90 text-primary-foreground"
        >
          <X className="w-4 h-4 mr-1" />
          Close
        </Button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-card-foreground mb-2">
              Email
            </label>
            <Input
              type="email"
              value={formData.email}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, email: e.target.value }))
              }
              placeholder="Enter email address"
              required
              className="bg-card border-input text-card-foreground"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-card-foreground mb-2">
              Password
            </label>
            <Input
              type="password"
              value={formData.password}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, password: e.target.value }))
              }
              placeholder="Enter password"
              required
              className="bg-card border-input text-card-foreground"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-card-foreground mb-2">
              Enter name
            </label>
            <Input
              type="text"
              value={formData.name}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, name: e.target.value }))
              }
              placeholder="Enter full name"
              required
              className="bg-card border-input text-card-foreground"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-card-foreground mb-2">
              Mobile
            </label>
            <Input
              type="tel"
              value={formData.mobile}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, mobile: e.target.value }))
              }
              placeholder="Enter mobile number"
              required
              className="bg-card border-input text-card-foreground"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-card-foreground mb-2">
            Short comment (optional)
          </label>
          <Textarea
            value={formData.comments}
            onChange={(e) =>
              setFormData((prev) => ({ ...prev, comments: e.target.value }))
            }
            placeholder="Enter any comments or notes"
            rows={3}
            className="bg-card border-input text-card-foreground"
          />
        </div>

        <div className="flex justify-start">
          <Button
            type="submit"
            className="bg-primary hover:bg-primary/90 text-primary-foreground"
          >
            <Plus className="w-4 h-4 mr-2" />
            Add
          </Button>
        </div>
      </form>
    </div>
  );
};

const WhatsAppTableSkeleton = () => (
  <TableBody>
    {Array.from({ length: 3 }).map((_, index) => (
      <TableRow key={index}>
        <TableCell>
          <Skeleton className="h-4 w-32" />
        </TableCell>
        <TableCell>
          <Skeleton className="h-4 w-24" />
        </TableCell>
        <TableCell>
          <Skeleton className="h-6 w-20 rounded-full" />
        </TableCell>
        <TableCell>
          <Skeleton className="h-8 w-20" />
        </TableCell>
        <TableCell>
          <div className="flex space-x-2">
            <Skeleton className="h-8 w-8 rounded-full" />
            <Skeleton className="h-8 w-8 rounded-full" />
          </div>
        </TableCell>
      </TableRow>
    ))}
  </TableBody>
);

const WhatsAppNumbersTab = () => {
  const dispatch = useDispatch<AppDispatch>();
  const whatsappState = useSelector((state: RootState) => state.whatsapp);
  const [currentPage, setCurrentPage] = useState(1);

  const {
    numbers = [],
    loading = false,
    error = null,
    pagination = null,
  } = whatsappState || {};

  useEffect(() => {
    dispatch(fetchWhatsAppNumbers(currentPage));
  }, [dispatch, currentPage]);

  useEffect(() => {
    if (error) {
      console.error('WhatsApp numbers error:', error);
     
      setTimeout(() => {
        dispatch(clearError());
      }, 5000);
    }
  }, [error, dispatch]);

  const handleEdit = (id: number) => {
    console.log('Edit WhatsApp number:', id);
  };

  const handleDelete = (id: number) => {
    console.log('Delete WhatsApp number:', id);
    // This would dispatch a delete action when implemented
  };

  const getStatusBadge = (status: string) => {
    const isActive = status === '1';
    return (
      <Badge
        variant={isActive ? 'default' : 'secondary'}
        className={
          isActive
            ? 'bg-primary/10 text-primary hover:bg-primary/10'
            : 'bg-muted text-muted-foreground hover:bg-muted'
        }
      >
        {isActive ? 'Active' : 'Inactive'}
      </Badge>
    );
  };

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  return (
    <div className="space-y-4">
      {error && (
        <div className="bg-destructive/10 border border-destructive/20 rounded-lg p-4">
          <p className="text-destructive">{error}</p>
        </div>
      )}

      <div className="bg-card rounded-lg border border-border overflow-hidden">
        <Table className="border-0">
          <TableHeader className="border-0">
            <TableRow className="bg-muted/50 border-0">
              <TableHead className="text-muted-foreground font-medium">
                WhatsApp Number
              </TableHead>
              <TableHead className="text-muted-foreground font-medium">
                Token
              </TableHead>
              <TableHead className="text-muted-foreground font-medium">
                Status
              </TableHead>
              <TableHead className="text-muted-foreground font-medium">
                Actions
              </TableHead>
            </TableRow>
          </TableHeader>

          {loading ? (
            <WhatsAppTableSkeleton />
          ) : (
            <TableBody>
              {numbers.data?.map((number) => (
                <TableRow key={number.id} className="hover:bg-muted/20">
                  <TableCell className="text-card-foreground font-medium">
                    +{number.whatsapp_no}
                  </TableCell>

                  <TableCell className="text-muted-foreground font-mono text-sm">
                    {number.token.substring(0, 12)}...
                  </TableCell>

                  <TableCell>{getStatusBadge(number.status)}</TableCell>

                

                  <TableCell>
                    <div className="flex space-x-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleEdit(number.id)}
                        className="p-1 h-8 w-8 rounded-full bg-primary/10 hover:bg-primary/20 text-primary"
                      >
                        <Edit className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDelete(number.id)}
                        className="p-1 h-8 w-8 rounded-full bg-destructive/10 hover:bg-destructive/20 text-destructive"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          )}
        </Table>

        {!loading && numbers.length === 0 && (
          <div className="text-center py-12">
            <div className="text-muted-foreground mb-4">
              <Phone className="w-12 h-12 mx-auto" />
            </div>
            <h3 className="text-lg font-medium text-card-foreground mb-2">
              No WhatsApp numbers found
            </h3>
            <p className="text-muted-foreground mb-4">
              Get started by adding your first official WhatsApp number.
            </p>
            <Button className="bg-primary hover:bg-primary/90 text-primary-foreground">
              <Plus className="w-4 h-4 mr-2" />
              Add WhatsApp Number
            </Button>
          </div>
        )}
      </div>

   
      {pagination && pagination.last_page > 1 && (
        <div className="flex items-center justify-between">
          <div className="text-sm text-muted-foreground">
            Showing {pagination.from} to {pagination.to} of {pagination.total}{' '}
            results
          </div>
          <div className="flex space-x-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => handlePageChange(currentPage - 1)}
              disabled={currentPage === 1}
              className="border-border text-foreground"
            >
              Previous
            </Button>
            <span className="px-3 py-1 text-sm text-muted-foreground">
              Page {pagination.current_page} of {pagination.last_page}
            </span>
            <Button
              variant="outline"
              size="sm"
              onClick={() => handlePageChange(currentPage + 1)}
              disabled={currentPage === pagination.last_page}
              className="border-border text-foreground"
            >
              Next
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};

const AgentsTableSkeleton = () => (
  <TableBody>
    {Array.from({ length: 3 }).map((_, index) => (
      <TableRow key={index}>
        <TableCell>
          <Skeleton className="h-6 w-6 rounded" />
        </TableCell>
        <TableCell>
          <Skeleton className="h-4 w-20" />
        </TableCell>
        <TableCell>
          <Skeleton className="h-4 w-32" />
        </TableCell>
        <TableCell>
          <Skeleton className="h-4 w-24" />
        </TableCell>
        <TableCell>
          <Skeleton className="h-4 w-28" />
        </TableCell>
        <TableCell>
          <Skeleton className="h-6 w-10 rounded-full" />
        </TableCell>
        <TableCell>
          <Skeleton className="h-8 w-8 rounded-full" />
        </TableCell>
        <TableCell>
          <Skeleton className="h-8 w-8 rounded-full" />
        </TableCell>
      </TableRow>
    ))}
  </TableBody>
);

const AgentsTab = ({
  showForm,
  setShowForm,
}: {
  showForm: boolean;
  setShowForm: (show: boolean) => void;
}) => {
  const [agents, setAgents] = useState<Agent[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const dummyAgents: Agent[] = [
    {
      id: 1,
      name: 'john',
      email: 'john@agent.com',
      mobile: '7778888000',
      comments: 'some comments',
      isActive: true,
      chats: 5,
    },
  ];

  useEffect(() => {
    const fetchAgents = async () => {
      setIsLoading(true);
      await new Promise((resolve) => setTimeout(resolve, 1500));
      setAgents(dummyAgents);
      setIsLoading(false);
    };

    fetchAgents();
  }, []);

  const handleToggleActive = async (id: number) => {
    setAgents((prev) =>
      prev.map((agent) =>
        agent.id === id ? { ...agent, isActive: !agent.isActive } : agent
      )
    );
  };

  const handleDelete = async (id: number) => {
    setAgents((prev) => prev.filter((agent) => agent.id !== id));
  };

  const handleAddAgent = (newAgentData: NewAgent) => {
    const newAgent: Agent = {
      id: Date.now(),
      name: newAgentData.name,
      email: newAgentData.email,
      mobile: newAgentData.mobile,
      comments: newAgentData.comments,
      isActive: true,
      chats: 0,
    };
    setAgents((prev) => [...prev, newAgent]);
  };

  const handleViewChats = (id: number) => {
    console.log('View chats for agent:', id);
  };

  return (
    <div className="space-y-6">
      {showForm && (
        <AddAgentForm
          onClose={() => setShowForm(false)}
          onAdd={handleAddAgent}
        />
      )}

      <div className="bg-card rounded-lg border border-border overflow-hidden">
        <Table className="border-0">
          <TableHeader className="border-0">
            <TableRow className="bg-muted/50 border-0">
              <TableHead className="text-muted-foreground font-medium">
                Auto login
              </TableHead>
              <TableHead className="text-muted-foreground font-medium">
                Name
              </TableHead>
              <TableHead className="text-muted-foreground font-medium">
                Email
              </TableHead>
              <TableHead className="text-muted-foreground font-medium">
                Mobile
              </TableHead>
              <TableHead className="text-muted-foreground font-medium">
                Comments
              </TableHead>
              <TableHead className="text-muted-foreground font-medium">
                Is active?
              </TableHead>
              <TableHead className="text-muted-foreground font-medium">
                Chats
              </TableHead>
              <TableHead className="text-muted-foreground font-medium">
                Delete
              </TableHead>
            </TableRow>
          </TableHeader>

          {isLoading ? (
            <AgentsTableSkeleton />
          ) : (
            <TableBody>
              {agents.map((agent) => (
                <TableRow key={agent.id} className="hover:bg-muted/20">
                  <TableCell>
                    <div className="w-6 h-6 bg-primary/10 rounded flex items-center justify-center">
                      <UserCheck className="w-4 h-4 text-primary" />
                    </div>
                  </TableCell>

                  <TableCell className="text-card-foreground">
                    {agent.name}
                  </TableCell>

                  <TableCell className="text-card-foreground">
                    {agent.email}
                  </TableCell>

                  <TableCell className="text-card-foreground">
                    {agent.mobile}
                  </TableCell>

                  <TableCell className="text-muted-foreground">
                    {agent.comments}
                  </TableCell>

                  <TableCell>
                    <Switch
                      checked={agent.isActive}
                      onCheckedChange={() => handleToggleActive(agent.id)}
                      className="data-[state=checked]:bg-primary"
                    />
                  </TableCell>

                  <TableCell>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleViewChats(agent.id)}
                      className="p-1 h-8 w-8 rounded-full bg-primary/10 hover:bg-primary/20 text-primary"
                    >
                      <Eye className="w-4 h-4" />
                    </Button>
                  </TableCell>

                  <TableCell>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDelete(agent.id)}
                      className="p-1 h-8 w-8 rounded-full bg-destructive/10 hover:bg-destructive/20 text-destructive"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          )}
        </Table>

        {!isLoading && agents.length === 0 && (
          <div className="text-center py-12">
            <div className="text-muted-foreground mb-4">
              <UserCheck className="w-12 h-12 mx-auto" />
            </div>
            <h3 className="text-lg font-medium text-card-foreground mb-2">
              No agents found
            </h3>
            <p className="text-muted-foreground mb-4">
              Get started by adding your first agent.
            </p>
            <Button
              onClick={() => setShowForm(true)}
              className="bg-primary hover:bg-primary/90 text-primary-foreground"
            >
              <Plus className="w-4 h-4 mr-2" />
              Add Agent
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};

const UserManagement = () => {
  const [activeTab, setActiveTab] = useState('agents');
  const [showForm, setShowForm] = useState(false);

  const getTabTitle = () => {
    switch (activeTab) {
      case 'agents':
        return {
          title: 'Agents',
          description:
            'Add or remove agent account. An agent is someone to whom you can assign chats.',
          showAddButton: true,
          buttonText: 'Add Agent',
        };
      case 'whatsapp':
        return {
          title: 'Manage Official Numbers',
          description:
            'Manage your official WhatsApp numbers for business messaging.',
          showAddButton: true,
          buttonText: 'Add WhatsApp Number',
        };
      default:
        return {
          title: 'Agents',
          description:
            'Add or remove agent account. An agent is someone to whom you can assign chats.',
          showAddButton: true,
          buttonText: 'Add Agent',
        };
    }
  };

  const tabInfo = getTabTitle();

  return (
    <div className="flex mt-12  min-h-screen">
      <AgentSidebar activeTab={activeTab} setActiveTab={setActiveTab} />

      <div className="flex-1 flex flex-col">
        <div className="bg-card border-b border-border px-6 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-card-foreground mb-2">
                {tabInfo.title}
              </h1>
              <p className="text-muted-foreground">{tabInfo.description}</p>
            </div>
            <div className="flex items-center gap-3">
              {tabInfo.showAddButton && activeTab === 'agents' && (
                <Button
                  onClick={() => setShowForm(!showForm)}
                  className="bg-primary hover:bg-primary/90 text-primary-foreground"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  {tabInfo.buttonText}
                </Button>
              )}
              {tabInfo.showAddButton && activeTab === 'whatsapp' && (
                <>
                 
                  <Button className="bg-primary hover:bg-primary/90 text-primary-foreground">
                    <Plus className="w-4 h-4 mr-2" />
                    {tabInfo.buttonText}
                  </Button>
                </>
              )}
            </div>
          </div>
        </div>

        <div className="flex-1 p-6">
          {activeTab === 'agents' && (
            <AgentsTab showForm={showForm} setShowForm={setShowForm} />
          )}
          {activeTab === 'whatsapp' && <WhatsAppNumbersTab />}
        </div>
      </div>
    </div>
  );
};

export default UserManagement;
