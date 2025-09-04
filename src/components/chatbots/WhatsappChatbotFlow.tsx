import React, { useState, useCallback, useMemo, useEffect } from 'react';
import ReactFlow, {
  Node,
  Edge,
  addEdge,
  Connection,
  useNodesState,
  useEdgesState,
  Controls,
  MiniMap,
  Background,
  BackgroundVariant,
  Panel,
  Handle,
  Position,
} from 'reactflow';
import 'reactflow/dist/style.css';

import {
  MessageSquare,
  User,
  Bot,
  Plus,
  Settings,
  Play,
  Save,
  Download,
  Upload,
  Trash2,
  Copy,
  Eye,
  Zap,
  Database,
  BarChart3,
  X,
  Image,
  FileText,
  Phone,
  Link,
  Clock,
  Hash,
  Mail,
  Calendar,
} from 'lucide-react';

// Node Components with WATI styling
const MessageNode = ({ data, selected }) => {
  const getMessageTypeIcon = () => {
    switch (data.messageType) {
      case 'image':
        return <Image className="w-3 h-3" />;
      case 'document':
        return <FileText className="w-3 h-3" />;
      case 'template':
        return <Zap className="w-3 h-3" />;
      default:
        return <MessageSquare className="w-3 h-3" />;
    }
  };

  return (
    <div
      className={`bg-card rounded-lg shadow-lg border-2 min-w-[200px] max-w-[250px] ${
        selected ? 'border-primary shadow-primary/20' : 'border-border'
      } transition-all duration-200 relative`}
    >
      <Handle
        type="target"
        position={Position.Top}
        className="w-3 h-3 !bg-green-500 !border-2 !border-white"
      />

      <div className="bg-gradient-to-r from-green-500 to-green-600 text-primary-foreground p-3 rounded-t-lg">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            {getMessageTypeIcon()}
            <span className="text-sm font-medium">Message</span>
          </div>
          {data.delay > 0 && (
            <div className="bg-white/20 px-2 py-1 rounded text-xs">
              {data.delay}s
            </div>
          )}
        </div>
      </div>
      <div className="p-3">
        <div className="text-xs text-muted-foreground mb-2 uppercase tracking-wide">
          {data.messageType || 'text'} message
        </div>
        <div className="bg-accent p-2 rounded text-sm text-accent-foreground border-l-4 border-green-400">
          {data.message || 'Enter your message here...'}
        </div>
        {data.enableButtons && data.buttons && data.buttons.length > 0 && (
          <div className="mt-2 text-xs text-primary">
            {data.buttons.length} button{data.buttons.length !== 1 ? 's' : ''}
          </div>
        )}
      </div>

      <Handle
        type="source"
        position={Position.Bottom}
        className="w-3 h-3 !bg-green-500 !border-2 !border-white"
      />
    </div>
  );
};

const UserInputNode = ({ data, selected }) => {
  const getInputIcon = () => {
    switch (data.inputType) {
      case 'email':
        return <Mail className="w-3 h-3" />;
      case 'phone':
        return <Phone className="w-3 h-3" />;
      case 'number':
        return <Hash className="w-3 h-3" />;
      case 'date':
        return <Calendar className="w-3 h-3" />;
      case 'file':
        return <FileText className="w-3 h-3" />;
      default:
        return <User className="w-3 h-3" />;
    }
  };

  return (
    <div
      className={`bg-card rounded-lg shadow-lg border-2 min-w-[200px] max-w-[250px] ${
        selected ? 'border-primary shadow-primary/20' : 'border-border'
      } transition-all duration-200`}
    >
      <div className="bg-gradient-to-r from-blue-500 to-blue-600 text-primary-foreground p-3 rounded-t-lg">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            {getInputIcon()}
            <span className="text-sm font-medium">User Input</span>
          </div>
          {data.timeout && (
            <div className="bg-white/20 px-2 py-1 rounded text-xs">
              {data.timeout}s
            </div>
          )}
        </div>
      </div>
      <div className="p-3">
        <div className="text-xs text-muted-foreground mb-2 uppercase tracking-wide">
          Waiting for {data.inputType || 'text'}
        </div>
        <div className="bg-accent p-2 rounded text-sm text-accent-foreground border-l-4 border-blue-400">
          {data.inputType || 'Text input'}
        </div>
        {data.variableName && (
          <div className="mt-2 text-xs text-primary">
            Store as: {data.variableName}
          </div>
        )}
      </div>
    </div>
  );
};

const ConditionNode = ({ data, selected }) => {
  return (
    <div
      className={`bg-card rounded-lg shadow-lg border-2 min-w-[200px] max-w-[250px] ${
        selected ? 'border-primary shadow-primary/20' : 'border-border'
      } transition-all duration-200`}
    >
      <div className="bg-gradient-to-r from-yellow-500 to-yellow-600 text-primary-foreground p-3 rounded-t-lg">
        <div className="flex items-center space-x-2">
          <Settings className="w-3 h-3" />
          <span className="text-sm font-medium">Condition</span>
        </div>
      </div>
      <div className="p-3">
        <div className="text-xs text-muted-foreground mb-2 uppercase tracking-wide">
          {data.conditionType || 'contains'} check
        </div>
        <div className="bg-accent p-2 rounded text-sm text-accent-foreground border-l-4 border-yellow-400">
          {data.checkVariable || 'last_message'}{' '}
          {data.conditionType || 'contains'} "{data.conditionValue || 'value'}"
        </div>
      </div>
    </div>
  );
};

const ActionNode = ({ data, selected }) => {
  const getActionIcon = () => {
    switch (data.actionType) {
      case 'assign_agent':
        return <User className="w-3 h-3" />;
      case 'create_ticket':
        return <FileText className="w-3 h-3" />;
      case 'save_lead':
        return <Database className="w-3 h-3" />;
      case 'send_email':
        return <Mail className="w-3 h-3" />;
      case 'webhook':
        return <Zap className="w-3 h-3" />;
      case 'set_variable':
        return <Settings className="w-3 h-3" />;
      case 'tag_contact':
        return <Hash className="w-3 h-3" />;
      default:
        return <Bot className="w-3 h-3" />;
    }
  };

  return (
    <div
      className={`bg-card rounded-lg shadow-lg border-2 min-w-[200px] max-w-[250px] ${
        selected ? 'border-primary shadow-primary/20' : 'border-border'
      } transition-all duration-200`}
    >
      <div className="bg-gradient-to-r from-purple-500 to-purple-600 text-primary-foreground p-3 rounded-t-lg">
        <div className="flex items-center space-x-2">
          {getActionIcon()}
          <span className="text-sm font-medium">Action</span>
        </div>
      </div>
      <div className="p-3">
        <div className="text-xs text-muted-foreground mb-2 uppercase tracking-wide">
          {data.actionType || 'assign_agent'}
        </div>
        <div className="bg-accent p-2 rounded text-sm text-accent-foreground border-l-4 border-purple-400">
          {data.actionType === 'assign_agent' &&
            `Assign to ${data.agentId || 'agent'}`}
          {data.actionType === 'webhook' &&
            `Call ${data.webhookUrl || 'webhook'}`}
          {data.actionType === 'set_variable' &&
            `Set ${data.variableName || 'variable'}`}
          {data.actionType === 'tag_contact' && `Tag: ${data.tags || 'tags'}`}
          {!data.actionType && 'Configure action...'}
        </div>
      </div>
    </div>
  );
};

// Properties Panel Component
const NodePropertiesPanel = ({ selectedNode, onUpdateNode, onClose }) => {
  const [nodeData, setNodeData] = useState({});

  useEffect(() => {
    if (selectedNode) {
      setNodeData(selectedNode.data || {});
    }
  }, [selectedNode]);

  if (!selectedNode) return null;

  const handleSave = () => {
    onUpdateNode(selectedNode.id, nodeData);
    onClose();
  };

  const renderMessageProperties = () => (
    <div className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-card-foreground mb-2">
          Message Text
        </label>
        <textarea
          value={nodeData.message || ''}
          onChange={(e) =>
            setNodeData({ ...nodeData, message: e.target.value })
          }
          className="w-full p-3 bg-card border border-input rounded-lg focus:ring-2 focus:ring-primary focus:border-primary text-card-foreground"
          rows={4}
          placeholder="Enter your message..."
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-card-foreground mb-2">
          Message Type
        </label>
        <select
          value={nodeData.messageType || 'text'}
          onChange={(e) =>
            setNodeData({ ...nodeData, messageType: e.target.value })
          }
          className="w-full p-3 bg-card border border-input rounded-lg focus:ring-2 focus:ring-primary text-card-foreground"
        >
          <option value="text">Text Message</option>
          <option value="image">Image</option>
          <option value="document">Document</option>
          <option value="template">Template Message</option>
        </select>
      </div>

      {nodeData.messageType === 'image' && (
        <div>
          <label className="block text-sm font-medium text-card-foreground mb-2">
            <Image className="w-4 h-4 inline mr-1" />
            Image URL
          </label>
          <input
            type="url"
            value={nodeData.imageUrl || ''}
            onChange={(e) =>
              setNodeData({ ...nodeData, imageUrl: e.target.value })
            }
            className="w-full p-3 bg-card border border-input rounded-lg focus:ring-2 focus:ring-primary text-card-foreground"
            placeholder="https://example.com/image.jpg"
          />
        </div>
      )}

      <div>
        <label className="block text-sm font-medium text-card-foreground mb-2">
          <Clock className="w-4 h-4 inline mr-1" />
          Delay (seconds)
        </label>
        <input
          type="number"
          value={nodeData.delay || 0}
          onChange={(e) =>
            setNodeData({ ...nodeData, delay: parseInt(e.target.value) })
          }
          className="w-full p-3 bg-card border border-input rounded-lg focus:ring-2 focus:ring-primary text-card-foreground"
          min="0"
          max="60"
        />
      </div>

      <div className="flex items-center space-x-2">
        <input
          type="checkbox"
          id="enableButtons"
          checked={nodeData.enableButtons || false}
          onChange={(e) =>
            setNodeData({ ...nodeData, enableButtons: e.target.checked })
          }
          className="rounded text-primary focus:ring-primary"
        />
        <label htmlFor="enableButtons" className="text-sm text-card-foreground">
          Add Interactive Buttons
        </label>
      </div>

      {nodeData.enableButtons && (
        <div className="space-y-3">
          <label className="block text-sm font-medium text-card-foreground">
            Buttons
          </label>
          {(nodeData.buttons || []).map((button, index) => (
            <div key={index} className="flex space-x-2">
              <input
                type="text"
                value={button.text || ''}
                onChange={(e) => {
                  const newButtons = [...(nodeData.buttons || [])];
                  newButtons[index] = { ...button, text: e.target.value };
                  setNodeData({ ...nodeData, buttons: newButtons });
                }}
                className="flex-1 p-2 bg-card border border-input rounded text-card-foreground"
                placeholder="Button text"
              />
              <select
                value={button.type || 'reply'}
                onChange={(e) => {
                  const newButtons = [...(nodeData.buttons || [])];
                  newButtons[index] = { ...button, type: e.target.value };
                  setNodeData({ ...nodeData, buttons: newButtons });
                }}
                className="p-2 bg-card border border-input rounded text-card-foreground"
              >
                <option value="reply">Quick Reply</option>
                <option value="url">URL</option>
                <option value="phone">Phone</option>
              </select>
              <button
                onClick={() => {
                  const newButtons = (nodeData.buttons || []).filter(
                    (_, i) => i !== index
                  );
                  setNodeData({ ...nodeData, buttons: newButtons });
                }}
                className="p-2 text-destructive hover:bg-destructive/10 rounded"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          ))}
          <button
            onClick={() => {
              const newButtons = [
                ...(nodeData.buttons || []),
                { text: '', type: 'reply' },
              ];
              setNodeData({ ...nodeData, buttons: newButtons });
            }}
            className="text-sm text-primary hover:text-primary/80"
          >
            + Add Button
          </button>
        </div>
      )}
    </div>
  );

  const renderUserInputProperties = () => (
    <div className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-card-foreground mb-2">
          Input Type
        </label>
        <select
          value={nodeData.inputType || 'text'}
          onChange={(e) =>
            setNodeData({ ...nodeData, inputType: e.target.value })
          }
          className="w-full p-3 bg-card border border-input rounded-lg focus:ring-2 focus:ring-primary text-card-foreground"
        >
          <option value="text">Text Input</option>
          <option value="number">Number</option>
          <option value="email">Email</option>
          <option value="phone">Phone Number</option>
          <option value="date">Date</option>
          <option value="file">File Upload</option>
        </select>
      </div>

      <div>
        <label className="block text-sm font-medium text-card-foreground mb-2">
          Variable Name
        </label>
        <input
          type="text"
          value={nodeData.variableName || ''}
          onChange={(e) =>
            setNodeData({ ...nodeData, variableName: e.target.value })
          }
          className="w-full p-3 bg-card border border-input rounded-lg focus:ring-2 focus:ring-primary text-card-foreground"
          placeholder="user_name"
        />
        <p className="text-xs text-muted-foreground mt-1">
          Store user input in this variable for later use
        </p>
      </div>

      <div>
        <label className="block text-sm font-medium text-card-foreground mb-2">
          <Clock className="w-4 h-4 inline mr-1" />
          Timeout (seconds)
        </label>
        <input
          type="number"
          value={nodeData.timeout || 30}
          onChange={(e) =>
            setNodeData({ ...nodeData, timeout: parseInt(e.target.value) })
          }
          className="w-full p-3 bg-card border border-input rounded-lg focus:ring-2 focus:ring-primary text-card-foreground"
          min="10"
          max="300"
        />
      </div>
    </div>
  );

  const renderConditionProperties = () => (
    <div className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-card-foreground mb-2">
          Condition Type
        </label>
        <select
          value={nodeData.conditionType || 'contains'}
          onChange={(e) =>
            setNodeData({ ...nodeData, conditionType: e.target.value })
          }
          className="w-full p-3 bg-card border border-input rounded-lg focus:ring-2 focus:ring-primary text-card-foreground"
        >
          <option value="contains">Text Contains</option>
          <option value="equals">Equals</option>
          <option value="starts_with">Starts With</option>
          <option value="ends_with">Ends With</option>
          <option value="regex">Regular Expression</option>
          <option value="number_greater">Number Greater Than</option>
          <option value="number_less">Number Less Than</option>
        </select>
      </div>

      <div>
        <label className="block text-sm font-medium text-card-foreground mb-2">
          Condition Value
        </label>
        <input
          type="text"
          value={nodeData.conditionValue || ''}
          onChange={(e) =>
            setNodeData({ ...nodeData, conditionValue: e.target.value })
          }
          className="w-full p-3 bg-card border border-input rounded-lg focus:ring-2 focus:ring-primary text-card-foreground"
          placeholder="Enter value to check against..."
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-card-foreground mb-2">
          Variable to Check
        </label>
        <select
          value={nodeData.checkVariable || 'last_message'}
          onChange={(e) =>
            setNodeData({ ...nodeData, checkVariable: e.target.value })
          }
          className="w-full p-3 bg-card border border-input rounded-lg focus:ring-2 focus:ring-primary text-card-foreground"
        >
          <option value="last_message">Last User Message</option>
          <option value="user_name">User Name</option>
          <option value="user_email">User Email</option>
          <option value="user_phone">User Phone</option>
          <option value="custom">Custom Variable</option>
        </select>
      </div>
    </div>
  );

  const renderActionProperties = () => (
    <div className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-card-foreground mb-2">
          Action Type
        </label>
        <select
          value={nodeData.actionType || 'assign_agent'}
          onChange={(e) =>
            setNodeData({ ...nodeData, actionType: e.target.value })
          }
          className="w-full p-3 bg-card border border-input rounded-lg focus:ring-2 focus:ring-primary text-card-foreground"
        >
          <option value="assign_agent">Assign to Agent</option>
          <option value="create_ticket">Create Support Ticket</option>
          <option value="save_lead">Save as Lead</option>
          <option value="send_email">Send Email</option>
          <option value="webhook">Call Webhook</option>
          <option value="set_variable">Set Variable</option>
          <option value="tag_contact">Tag Contact</option>
        </select>
      </div>

      {nodeData.actionType === 'assign_agent' && (
        <div>
          <label className="block text-sm font-medium text-card-foreground mb-2">
            Agent/Department
          </label>
          <select
            value={nodeData.agentId || ''}
            onChange={(e) =>
              setNodeData({ ...nodeData, agentId: e.target.value })
            }
            className="w-full p-3 bg-card border border-input rounded-lg focus:ring-2 focus:ring-primary text-card-foreground"
          >
            <option value="">Select Agent/Department</option>
            <option value="support">Support Team</option>
            <option value="sales">Sales Team</option>
            <option value="technical">Technical Support</option>
            <option value="billing">Billing Department</option>
          </select>
        </div>
      )}

      {nodeData.actionType === 'webhook' && (
        <div>
          <label className="block text-sm font-medium text-card-foreground mb-2">
            <Link className="w-4 h-4 inline mr-1" />
            Webhook URL
          </label>
          <input
            type="url"
            value={nodeData.webhookUrl || ''}
            onChange={(e) =>
              setNodeData({ ...nodeData, webhookUrl: e.target.value })
            }
            className="w-full p-3 bg-card border border-input rounded-lg focus:ring-2 focus:ring-primary text-card-foreground"
            placeholder="https://api.example.com/webhook"
          />
        </div>
      )}

      {nodeData.actionType === 'tag_contact' && (
        <div>
          <label className="block text-sm font-medium text-card-foreground mb-2">
            <Hash className="w-4 h-4 inline mr-1" />
            Tags (comma separated)
          </label>
          <input
            type="text"
            value={nodeData.tags || ''}
            onChange={(e) => setNodeData({ ...nodeData, tags: e.target.value })}
            className="w-full p-3 bg-card border border-input rounded-lg focus:ring-2 focus:ring-primary text-card-foreground"
            placeholder="lead, interested, high-priority"
          />
        </div>
      )}
    </div>
  );

  const getNodeTypeIcon = () => {
    switch (selectedNode.type) {
      case 'message':
        return <MessageSquare className="w-5 h-5 text-green-500" />;
      case 'userInput':
        return <User className="w-5 h-5 text-blue-500" />;
      case 'condition':
        return <Settings className="w-5 h-5 text-yellow-500" />;
      case 'action':
        return <Bot className="w-5 h-5 text-purple-500" />;
      default:
        return <Settings className="w-5 h-5 text-muted-foreground" />;
    }
  };

  const getNodeTypeName = () => {
    switch (selectedNode.type) {
      case 'message':
        return 'Message Node';
      case 'userInput':
        return 'User Input Node';
      case 'condition':
        return 'Condition Node';
      case 'action':
        return 'Action Node';
      default:
        return 'Unknown Node';
    }
  };

  const renderProperties = () => {
    switch (selectedNode.type) {
      case 'message':
        return renderMessageProperties();
      case 'userInput':
        return renderUserInputProperties();
      case 'condition':
        return renderConditionProperties();
      case 'action':
        return renderActionProperties();
      default:
        return <div>No properties available for this node type.</div>;
    }
  };

  return (
    <div className="fixed right-0 top-0 h-full w-96 bg-card border-l border-border shadow-lg z-50 overflow-y-auto">
      <div className="p-4 border-b border-border">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            {getNodeTypeIcon()}
            <h3 className="text-lg font-semibold text-card-foreground">
              {getNodeTypeName()}
            </h3>
          </div>
          <button onClick={onClose} className="p-1 hover:bg-accent rounded">
            <X className="w-5 h-5 text-muted-foreground" />
          </button>
        </div>
        <p className="text-sm text-muted-foreground mt-1">
          Node ID: {selectedNode.id}
        </p>
      </div>

      <div className="p-4">{renderProperties()}</div>

      <div className="p-4 border-t border-border bg-accent/50">
        <div className="flex space-x-3">
          <button
            onClick={handleSave}
            className="flex-1 flex items-center justify-center space-x-2 px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors"
          >
            <Save className="w-4 h-4" />
            <span>Save Changes</span>
          </button>
          <button
            onClick={onClose}
            className="px-4 py-2 text-muted-foreground border border-border rounded-lg hover:bg-accent transition-colors"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
};

// Main Component
const WATIStyleFlowBuilder = () => {
  const initialNodes = [
    {
      id: '1',
      type: 'message',
      position: { x: 250, y: 50 },
      data: {
        message:
          '👋 Welcome to our WhatsApp support! How can I help you today?',
        messageType: 'text',
        delay: 0,
        enableButtons: true,
        buttons: [
          { text: '💬 General Support', type: 'reply' },
          { text: '💰 Billing', type: 'reply' },
          { text: '🛠️ Technical Help', type: 'reply' },
        ],
      },
    },
    {
      id: '2',
      type: 'userInput',
      position: { x: 250, y: 200 },
      data: {
        inputType: 'text',
        timeout: 60,
        variableName: 'user_choice',
        validationMessage: 'Please select an option or type your message',
      },
    },
    {
      id: '3',
      type: 'condition',
      position: { x: 250, y: 350 },
      data: {
        conditionType: 'contains',
        conditionValue: 'billing',
        checkVariable: 'user_choice',
      },
    },
    {
      id: '4',
      type: 'action',
      position: { x: 50, y: 500 },
      data: {
        actionType: 'assign_agent',
        agentId: 'billing',
      },
    },
  ];

  const initialEdges = [
    {
      id: 'e1-2',
      source: '1',
      target: '2',
      animated: true,
      style: { stroke: '#10b981' },
    },
    {
      id: 'e2-3',
      source: '2',
      target: '3',
      animated: true,
      style: { stroke: '#3b82f6' },
    },
    {
      id: 'e3-4',
      source: '3',
      target: '4',
      label: 'Billing',
      animated: true,
      style: { stroke: '#eab308' },
    },
  ];

  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);
  const [selectedNodeType, setSelectedNodeType] = useState('message');
  const [selectedNode, setSelectedNode] = useState(null);
  const [showProperties, setShowProperties] = useState(false);
  const [flowStats, setFlowStats] = useState({
    totalNodes: initialNodes.length,
    messageNodes: 0,
    inputNodes: 0,
    conditionNodes: 0,
    actionNodes: 0,
  });

  const nodeTypes = useMemo(
    () => ({
      message: MessageNode,
      userInput: UserInputNode,
      condition: ConditionNode,
      action: ActionNode,
    }),
    []
  );

  useEffect(() => {
    const stats = {
      totalNodes: nodes.length,
      messageNodes: nodes.filter((n) => n.type === 'message').length,
      inputNodes: nodes.filter((n) => n.type === 'userInput').length,
      conditionNodes: nodes.filter((n) => n.type === 'condition').length,
      actionNodes: nodes.filter((n) => n.type === 'action').length,
    };
    setFlowStats(stats);
  }, [nodes]);

  const onConnect = useCallback(
    (params) =>
      setEdges((eds) =>
        addEdge(
          {
            ...params,
            animated: true,
            style: { stroke: 'hsl(var(--primary))' },
          },
          eds
        )
      ),
    [setEdges]
  );

  const onNodeClick = useCallback((event, node) => {
    setSelectedNode(node);
    setShowProperties(true);
  }, []);

  const addNode = useCallback(() => {
    const newNode = {
      id: `${Date.now()}`,
      type: selectedNodeType,
      position: {
        x: Math.random() * 400 + 100,
        y: Math.random() * 400 + 100,
      },
      data: getDefaultNodeData(selectedNodeType),
    };
    setNodes((nds) => [...nds, newNode]);
  }, [selectedNodeType, setNodes]);

  const updateNode = useCallback(
    (nodeId, newData) => {
      setNodes((nds) =>
        nds.map((node) =>
          node.id === nodeId
            ? { ...node, data: { ...node.data, ...newData } }
            : node
        )
      );
    },
    [setNodes]
  );

  const deleteSelectedNodes = useCallback(() => {
    setNodes((nds) => nds.filter((node) => !node.selected));
    setEdges((eds) =>
      eds.filter(
        (edge) =>
          !nodes.some(
            (node) =>
              node.selected &&
              (node.id === edge.source || node.id === edge.target)
          )
      )
    );
  }, [setNodes, setEdges, nodes]);

  const getDefaultNodeData = (nodeType) => {
    switch (nodeType) {
      case 'message':
        return {
          message: 'New message...',
          messageType: 'text',
          delay: 0,
          enableButtons: false,
          buttons: [],
        };
      case 'userInput':
        return {
          inputType: 'text',
          timeout: 30,
          variableName: '',
          validationMessage: '',
        };
      case 'condition':
        return {
          conditionType: 'contains',
          conditionValue: '',
          checkVariable: 'last_message',
        };
      case 'action':
        return {
          actionType: 'assign_agent',
          agentId: '',
        };
      default:
        return {};
    }
  };

  const saveFlow = () => {
    const flowData = {
      nodes,
      edges,
      timestamp: new Date().toISOString(),
      stats: flowStats,
    };
    localStorage.setItem('whatsapp-flow', JSON.stringify(flowData));
    alert('Flow saved successfully!');
  };

  const loadFlow = () => {
    const savedFlow = localStorage.getItem('whatsapp-flow');
    if (savedFlow) {
      const flowData = JSON.parse(savedFlow);
      setNodes(flowData.nodes || []);
      setEdges(flowData.edges || []);
      alert('Flow loaded successfully!');
    } else {
      alert('No saved flow found!');
    }
  };

  const exportFlow = () => {
    const flowData = {
      nodes,
      edges,
      timestamp: new Date().toISOString(),
      stats: flowStats,
    };
    const dataStr = JSON.stringify(flowData, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `whatsapp-flow-${
      new Date().toISOString().split('T')[0]
    }.json`;
    link.click();
  };

  const testFlow = () => {
    console.log('Testing flow with nodes:', nodes);
    console.log('Flow stats:', flowStats);
    alert('Flow test started! Check console for details.');
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="bg-card border-b border-border p-6 z-10 relative">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between">
            <div className="space-y-2">
              <div className="flex gap-3 items-center">
                <div className="bg-primary p-3 rounded-xl">
                  <MessageSquare className="h-8 w-8 text-primary-foreground" />
                </div>
                <div className="flex flex-col gap-1">
                  <h1 className="text-3xl font-bold text-foreground">
                    WhatsApp Flow Builder
                  </h1>
                  <p className="text-muted-foreground">
                    Design automated conversation flows for your WhatsApp CRM
                  </p>
                </div>
              </div>
            </div>

            <div className="flex items-center space-x-4 text-sm">
              <div className="flex items-center space-x-1">
                <BarChart3 className="w-4 h-4 text-muted-foreground" />
                <span className="text-muted-foreground">
                  {flowStats.totalNodes} nodes
                </span>
              </div>
              <div className="flex items-center space-x-1">
                <MessageSquare className="w-4 h-4 text-green-500" />
                <span className="text-muted-foreground">
                  {flowStats.messageNodes}
                </span>
              </div>
              <div className="flex items-center space-x-1">
                <User className="w-4 h-4 text-blue-500" />
                <span className="text-muted-foreground">
                  {flowStats.inputNodes}
                </span>
              </div>
              <div className="flex items-center space-x-1">
                <Settings className="w-4 h-4 text-yellow-500" />
                <span className="text-muted-foreground">
                  {flowStats.conditionNodes}
                </span>
              </div>
              <div className="flex items-center space-x-1">
                <Bot className="w-4 h-4 text-purple-500" />
                <span className="text-muted-foreground">
                  {flowStats.actionNodes}
                </span>
              </div>
            </div>

            <div className="flex items-center space-x-2">
              <button
                onClick={loadFlow}
                className="flex items-center space-x-2 px-3 py-2 bg-secondary text-secondary-foreground rounded-lg hover:bg-secondary/80 transition-colors border border-border"
              >
                <Upload className="w-4 h-4" />
                <span>Load</span>
              </button>
              <button
                onClick={testFlow}
                className="flex items-center space-x-2 px-3 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors"
              >
                <Play className="w-4 h-4" />
                <span>Test</span>
              </button>
              <button
                onClick={saveFlow}
                className="flex items-center space-x-2 px-3 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors"
              >
                <Save className="w-4 h-4" />
                <span>Save</span>
              </button>
              <button
                onClick={exportFlow}
                className="flex items-center space-x-2 px-3 py-2 bg-accent text-accent-foreground rounded-lg hover:bg-accent/80 transition-colors border border-border"
              >
                <Download className="w-4 h-4" />
                <span>Export</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Flow Builder Area */}
      <div className="relative w-full h-[calc(100vh-120px)]">
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onConnect={onConnect}
          onNodeClick={onNodeClick}
          nodeTypes={nodeTypes}
          fitView
          className="bg-background"
          defaultViewport={{ x: 0, y: 0, zoom: 1 }}
          minZoom={0.2}
          maxZoom={2}
          attributionPosition="bottom-left"
        >
          <Controls
            className="bg-card border border-border rounded-lg shadow-lg"
            showInteractive={false}
          />

          <MiniMap
            className="bg-card border border-border rounded-lg shadow-lg"
            nodeColor={(node) => {
              switch (node.type) {
                case 'message':
                  return '#10b981';
                case 'userInput':
                  return '#3b82f6';
                case 'condition':
                  return '#eab308';
                case 'action':
                  return '#a855f7';
                default:
                  return 'hsl(var(--muted-foreground))';
              }
            }}
            maskColor="rgba(0, 0, 0, 0.1)"
            pannable
            zoomable
          />

          <Background
            variant={BackgroundVariant.Dots}
            gap={20}
            size={1}
            color="hsl(var(--border))"
          />

          {/* Node Addition Panel */}
          <Panel
            position="top-left"
            className="bg-card border border-border rounded-lg p-4 m-4 shadow-lg"
          >
            <div className="space-y-4">
              <div>
                <h3 className="text-sm font-semibold text-card-foreground mb-3 flex items-center">
                  <Plus className="w-4 h-4 mr-2" />
                  Add Node
                </h3>
                <div className="space-y-3">
                  <div className="flex items-center space-x-2">
                    <input
                      type="radio"
                      id="message"
                      name="nodeType"
                      value="message"
                      checked={selectedNodeType === 'message'}
                      onChange={(e) => setSelectedNodeType(e.target.value)}
                      className="text-primary focus:ring-primary"
                    />
                    <label
                      htmlFor="message"
                      className="text-sm text-card-foreground flex items-center space-x-2 cursor-pointer"
                    >
                      <MessageSquare className="w-4 h-4 text-green-500" />
                      <span>Send Message</span>
                    </label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <input
                      type="radio"
                      id="userInput"
                      name="nodeType"
                      value="userInput"
                      checked={selectedNodeType === 'userInput'}
                      onChange={(e) => setSelectedNodeType(e.target.value)}
                      className="text-primary focus:ring-primary"
                    />
                    <label
                      htmlFor="userInput"
                      className="text-sm text-card-foreground flex items-center space-x-2 cursor-pointer"
                    >
                      <User className="w-4 h-4 text-blue-500" />
                      <span>Wait for Input</span>
                    </label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <input
                      type="radio"
                      id="condition"
                      name="nodeType"
                      value="condition"
                      checked={selectedNodeType === 'condition'}
                      onChange={(e) => setSelectedNodeType(e.target.value)}
                      className="text-primary focus:ring-primary"
                    />
                    <label
                      htmlFor="condition"
                      className="text-sm text-card-foreground flex items-center space-x-2 cursor-pointer"
                    >
                      <Settings className="w-4 h-4 text-yellow-500" />
                      <span>Add Condition</span>
                    </label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <input
                      type="radio"
                      id="action"
                      name="nodeType"
                      value="action"
                      checked={selectedNodeType === 'action'}
                      onChange={(e) => setSelectedNodeType(e.target.value)}
                      className="text-primary focus:ring-primary"
                    />
                    <label
                      htmlFor="action"
                      className="text-sm text-card-foreground flex items-center space-x-2 cursor-pointer"
                    >
                      <Bot className="w-4 h-4 text-purple-500" />
                      <span>Perform Action</span>
                    </label>
                  </div>
                </div>
                <button
                  onClick={addNode}
                  className="mt-4 w-full flex items-center justify-center space-x-2 px-3 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-all duration-200 shadow-md hover:shadow-lg transform hover:scale-105"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add Node</span>
                </button>
              </div>

              <hr className="border-border" />

              <div>
                <h3 className="text-sm font-semibold text-card-foreground mb-3">
                  Actions
                </h3>
                <div className="space-y-2">
                  <button
                    onClick={deleteSelectedNodes}
                    className="w-full flex items-center justify-center space-x-2 px-3 py-2 bg-destructive/10 text-destructive rounded-lg hover:bg-destructive/20 transition-colors border border-destructive/20"
                  >
                    <Trash2 className="w-4 h-4" />
                    <span>Delete Selected</span>
                  </button>
                  <button
                    onClick={() => {
                      const selectedNodes = nodes.filter((n) => n.selected);
                      if (selectedNodes.length > 0) {
                        const copiedNodes = selectedNodes.map((node) => ({
                          ...node,
                          id: `${Date.now()}-${Math.random()}`,
                          position: {
                            x: node.position.x + 50,
                            y: node.position.y + 50,
                          },
                          selected: false,
                        }));
                        setNodes((nds) => [...nds, ...copiedNodes]);
                      }
                    }}
                    className="w-full flex items-center justify-center space-x-2 px-3 py-2 bg-accent text-accent-foreground rounded-lg hover:bg-accent/80 transition-colors border border-border"
                  >
                    <Copy className="w-4 h-4" />
                    <span>Duplicate</span>
                  </button>
                </div>
              </div>
            </div>
          </Panel>

          {/* Stats Panel */}
          <Panel
            position="bottom-left"
            className="bg-card border border-border rounded-lg p-3 m-4 shadow-lg"
          >
            <div className="text-xs text-muted-foreground space-y-1">
              <div className="font-medium text-card-foreground mb-2">
                Flow Statistics
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  Total Nodes:{' '}
                  <span className="font-medium">{flowStats.totalNodes}</span>
                </div>
                <div>
                  Messages:{' '}
                  <span className="font-medium text-green-600">
                    {flowStats.messageNodes}
                  </span>
                </div>
                <div>
                  Inputs:{' '}
                  <span className="font-medium text-blue-600">
                    {flowStats.inputNodes}
                  </span>
                </div>
                <div>
                  Conditions:{' '}
                  <span className="font-medium text-yellow-600">
                    {flowStats.conditionNodes}
                  </span>
                </div>
                <div>
                  Actions:{' '}
                  <span className="font-medium text-purple-600">
                    {flowStats.actionNodes}
                  </span>
                </div>
                <div>
                  Connections:{' '}
                  <span className="font-medium">{edges.length}</span>
                </div>
              </div>
            </div>
          </Panel>

          {/* Quick Guide Panel */}
          <Panel
            position="top-right"
            className="bg-card border border-border rounded-lg p-3 m-4 shadow-lg max-w-xs"
          >
            <div className="text-xs text-muted-foreground">
              <div className="font-medium text-card-foreground mb-2 flex items-center">
                <Eye className="w-4 h-4 mr-1" />
                Quick Guide
              </div>
              <ul className="space-y-1">
                <li>• Click nodes to edit properties</li>
                <li>• Drag from node edges to connect</li>
                <li>• Select multiple nodes with Shift+Click</li>
                <li>• Use mouse wheel to zoom</li>
                <li>• Drag background to pan</li>
              </ul>
            </div>
          </Panel>
        </ReactFlow>
      </div>

      {/* Properties Panel */}
      {showProperties && selectedNode && (
        <NodePropertiesPanel
          selectedNode={selectedNode}
          onUpdateNode={updateNode}
          onClose={() => {
            setShowProperties(false);
            setSelectedNode(null);
          }}
        />
      )}
    </div>
  );
};

export default WATIStyleFlowBuilder;
