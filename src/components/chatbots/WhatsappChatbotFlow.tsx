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
  HelpCircle,
  List,
  CheckCircle,
  AlertCircle,
  Users,
  Tag,
  Bell,
  Workflow,
  MoreHorizontal,
  Edit3,
  Send,
  ChevronLeft,
} from 'lucide-react';

// Enhanced Node Components following WATI design
const MessageNode = ({ data, selected }) => {
  const getMessageTypeIcon = () => {
    const replyType = data.flowReplies?.[0]?.flowReplyType;
    switch (replyType) {
      case 'Image':
        return <Image className="w-4 h-4" />;
      case 'Document':
        return <FileText className="w-4 h-4" />;
      case 'Video':
        return <Play className="w-4 h-4" />;
      case 'Audio':
        return <Zap className="w-4 h-4" />;
      default:
        return <MessageSquare className="w-4 h-4" />;
    }
  };

  const getMessagePreview = () => {
    const reply = data.flowReplies?.[0];
    if (!reply) return 'Enter your message here...';

    if (reply.flowReplyType === 'Text') {
      return reply.data?.replace(/<[^>]*>/g, '') || 'Text message...';
    }
    return `${reply.flowReplyType} message`;
  };

  return (
    <div
      className={`bg-white rounded-lg shadow-md border-2 min-w-[220px] max-w-[280px] ${
        selected ? 'border-red-400 shadow-lg' : 'border-gray-200'
      } transition-all duration-200 relative hover:shadow-lg`}
    >
      <Handle
        type="target"
        position={Position.Top}
        className="w-3 h-3 !bg-gray-400 !border-2 !border-white"
      />

      <div className="bg-gradient-to-r from-red-500 to-red-600 text-white p-3 rounded-t-lg">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="bg-white/20 p-1 rounded">
              <Send className="w-3 h-3" />
            </div>
            <span className="text-sm font-medium">Send a message</span>
          </div>
          {data.isStartNode && (
            <div className="bg-black/30 px-2 py-1 rounded text-xs font-medium">
              Starting Step
            </div>
          )}
          <MoreHorizontal className="w-4 h-4 opacity-70" />
        </div>
      </div>

      <div className="p-4">
        <div className="text-center text-gray-600 mb-3">
          {getMessagePreview()}
        </div>

        <div className="flex flex-wrap gap-1 justify-center">
          <span
            className={`px-2 py-1 rounded text-xs font-medium ${
              data.flowReplies?.[0]?.flowReplyType === 'Text'
                ? 'bg-green-100 text-green-700'
                : 'bg-gray-100 text-gray-600'
            }`}
          >
            Message
          </span>
          <span className="px-2 py-1 rounded text-xs bg-gray-100 text-gray-600">
            Image
          </span>
          <span className="px-2 py-1 rounded text-xs bg-gray-100 text-gray-600">
            Video
          </span>
          <span className="px-2 py-1 rounded text-xs bg-gray-100 text-gray-600">
            Audio
          </span>
          <span className="px-2 py-1 rounded text-xs bg-gray-100 text-gray-600">
            Document
          </span>
        </div>
      </div>

      <Handle
        type="source"
        position={Position.Bottom}
        className="w-3 h-3 !bg-gray-400 !border-2 !border-white"
      />
    </div>
  );
};

const QuestionNode = ({ data, selected }) => {
  const getPreview = () => {
    return data.questionText || 'How can we help you?';
  };

  const answersCount = data.answerOptions?.length || 0;

  return (
    <div
      className={`bg-white rounded-lg shadow-md border-2 min-w-[220px] max-w-[280px] ${
        selected ? 'border-orange-400 shadow-lg' : 'border-gray-200'
      } transition-all duration-200 relative hover:shadow-lg`}
    >
      <Handle
        type="target"
        position={Position.Top}
        className="w-3 h-3 !bg-gray-400 !border-2 !border-white"
      />

      <div className="bg-gradient-to-r from-orange-500 to-orange-600 text-white p-3 rounded-t-lg">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="bg-white/20 p-1 rounded">
              <HelpCircle className="w-3 h-3" />
            </div>
            <span className="text-sm font-medium">Question</span>
          </div>
          <MoreHorizontal className="w-4 h-4 opacity-70" />
        </div>
      </div>

      <div className="p-4">
        <div className="text-center text-gray-800 font-medium mb-3">
          {getPreview()}
        </div>

        <div className="space-y-2">
          {data.answerOptions?.slice(0, 3).map((option, index) => (
            <div
              key={index}
              className="flex items-center justify-between p-2 bg-gray-50 rounded text-sm"
            >
              <span className="text-gray-700">{option.text}</span>
              <div className="w-2 h-2 bg-green-500 rounded-full"></div>
            </div>
          ))}
          {answersCount > 3 && (
            <div className="text-center text-xs text-gray-500">
              +{answersCount - 3} more options
            </div>
          )}
        </div>
      </div>

      <Handle
        type="source"
        position={Position.Bottom}
        className="w-3 h-3 !bg-gray-400 !border-2 !border-white"
      />

      {data.answerOptions?.map((option, index) => (
        <Handle
          key={option.id}
          type="source"
          position={Position.Right}
          id={option.id}
          style={{ top: `${60 + index * 15}%` }}
          className="w-2 h-2 !bg-green-500 !border-1 !border-white"
        />
      ))}
    </div>
  );
};

const ButtonsNode = ({ data, selected }) => {
  const getPreview = () => {
    return data.buttonsText || 'Choose an option';
  };

  const buttonsCount = data.buttons?.length || 0;

  return (
    <div
      className={`bg-white rounded-lg shadow-md border-2 min-w-[220px] max-w-[280px] ${
        selected ? 'border-blue-400 shadow-lg' : 'border-gray-200'
      } transition-all duration-200 relative hover:shadow-lg`}
    >
      <Handle
        type="target"
        position={Position.Top}
        className="w-3 h-3 !bg-gray-400 !border-2 !border-white"
      />

      <div className="bg-gradient-to-r from-blue-500 to-blue-600 text-white p-3 rounded-t-lg">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="bg-white/20 p-1 rounded">
              <List className="w-3 h-3" />
            </div>
            <span className="text-sm font-medium">Buttons</span>
          </div>
          <MoreHorizontal className="w-4 h-4 opacity-70" />
        </div>
      </div>

      <div className="p-4">
        <div className="text-center text-gray-800 font-medium mb-3">
          {getPreview()}
        </div>

        <div className="space-y-2">
          {data.buttons?.slice(0, 3).map((button, index) => (
            <div
              key={index}
              className="flex items-center justify-between p-2 bg-blue-50 rounded text-sm border border-blue-200"
            >
              <span className="text-blue-800">{button.text}</span>
              <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
            </div>
          ))}
          {buttonsCount > 3 && (
            <div className="text-center text-xs text-gray-500">
              +{buttonsCount - 3} more buttons
            </div>
          )}
        </div>
      </div>

      <Handle
        type="source"
        position={Position.Bottom}
        className="w-3 h-3 !bg-gray-400 !border-2 !border-white"
      />

      {data.buttons?.map((button, index) => (
        <Handle
          key={button.id}
          type="source"
          position={Position.Right}
          id={button.id}
          style={{ top: `${60 + index * 15}%` }}
          className="w-2 h-2 !bg-blue-500 !border-1 !border-white"
        />
      ))}
    </div>
  );
};

const ConditionNode = ({ data, selected }) => {
  return (
    <div
      className={`bg-white rounded-lg shadow-md border-2 min-w-[220px] max-w-[280px] ${
        selected ? 'border-purple-400 shadow-lg' : 'border-gray-200'
      } transition-all duration-200 relative hover:shadow-lg`}
    >
      <Handle
        type="target"
        position={Position.Top}
        className="w-3 h-3 !bg-gray-400 !border-2 !border-white"
      />

      <div className="bg-gradient-to-r from-purple-500 to-purple-600 text-white p-3 rounded-t-lg">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="bg-white/20 p-1 rounded">
              <Workflow className="w-3 h-3" />
            </div>
            <span className="text-sm font-medium">Set a condition</span>
          </div>
          <MoreHorizontal className="w-4 h-4 opacity-70" />
        </div>
      </div>

      <div className="p-4">
        <div className="text-center text-gray-600 mb-3">
          Send message(s) based on logical condition(s)
        </div>
      </div>

      <Handle
        type="source"
        position={Position.Bottom}
        className="w-3 h-3 !bg-gray-400 !border-2 !border-white"
      />
    </div>
  );
};

// Node Edit Modal Component
const NodeEditModal = ({ node, onSave, onClose }) => {
  const [nodeData, setNodeData] = useState(node.data || {});

  useEffect(() => {
    setNodeData(node.data || {});
  }, [node]);

  const handleSave = () => {
    onSave(node.id, nodeData);
    onClose();
  };

  const renderEditor = () => {
    switch (node.type) {
      case 'message':
        return (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Message Content
              </label>
              <textarea
                value={
                  nodeData.flowReplies?.[0]?.data?.replace(/<[^>]*>/g, '') || ''
                }
                onChange={(e) => {
                  const newReplies = [...(nodeData.flowReplies || [])];
                  if (newReplies.length === 0)
                    newReplies.push({ flowReplyType: 'Text' });
                  newReplies[0] = {
                    ...newReplies[0],
                    data: `<p>${e.target.value}</p>`,
                  };
                  setNodeData({ ...nodeData, flowReplies: newReplies });
                }}
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500 resize-none"
                rows={4}
                placeholder="Enter your message content..."
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Message Type
              </label>
              <select
                value={nodeData.flowReplies?.[0]?.flowReplyType || 'Text'}
                onChange={(e) => {
                  const newReplies = [...(nodeData.flowReplies || [])];
                  if (newReplies.length === 0) newReplies.push({});
                  newReplies[0] = {
                    ...newReplies[0],
                    flowReplyType: e.target.value,
                  };
                  setNodeData({ ...nodeData, flowReplies: newReplies });
                }}
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500"
              >
                <option value="Text">Text Message</option>
                <option value="Image">Image</option>
                <option value="Video">Video</option>
                <option value="Audio">Audio</option>
                <option value="Document">Document</option>
              </select>
            </div>

            <div className="flex items-center space-x-2">
              <input
                type="checkbox"
                id="isStartNode"
                checked={nodeData.isStartNode || false}
                onChange={(e) =>
                  setNodeData({ ...nodeData, isStartNode: e.target.checked })
                }
                className="rounded text-red-500 focus:ring-red-500"
              />
              <label htmlFor="isStartNode" className="text-sm text-gray-700">
                Set as starting step
              </label>
            </div>
          </div>
        );

      case 'question':
        return (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Question Text
              </label>
              <textarea
                value={nodeData.questionText || ''}
                onChange={(e) =>
                  setNodeData({ ...nodeData, questionText: e.target.value })
                }
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 resize-none"
                rows={3}
                placeholder="How can we help you?"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Answer Options
              </label>
              <div className="space-y-2 max-h-32 overflow-y-auto">
                {(nodeData.answerOptions || []).map((option, index) => (
                  <div key={index} className="flex space-x-2">
                    <input
                      type="text"
                      value={option.text || ''}
                      onChange={(e) => {
                        const newOptions = [...(nodeData.answerOptions || [])];
                        newOptions[index] = {
                          ...option,
                          text: e.target.value,
                          id: option.id || `${Date.now()}_${index}`,
                        };
                        setNodeData({ ...nodeData, answerOptions: newOptions });
                      }}
                      className="flex-1 p-2 border border-gray-300 rounded focus:ring-2 focus:ring-orange-500"
                      placeholder="Answer option"
                    />
                    <button
                      onClick={() => {
                        const newOptions = (
                          nodeData.answerOptions || []
                        ).filter((_, i) => i !== index);
                        setNodeData({ ...nodeData, answerOptions: newOptions });
                      }}
                      className="p-2 text-red-500 hover:bg-red-50 rounded"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
              <button
                onClick={() => {
                  const newOptions = [
                    ...(nodeData.answerOptions || []),
                    { id: `${Date.now()}_${Math.random()}`, text: '' },
                  ];
                  setNodeData({ ...nodeData, answerOptions: newOptions });
                }}
                className="w-full text-sm text-orange-600 hover:text-orange-700 py-2 border border-dashed border-orange-300 rounded"
              >
                + Add answer option
              </button>
            </div>
          </div>
        );

      case 'buttons':
        return (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Header Text
              </label>
              <input
                type="text"
                value={nodeData.buttonsText || ''}
                onChange={(e) =>
                  setNodeData({ ...nodeData, buttonsText: e.target.value })
                }
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Choose an option"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Buttons
              </label>
              <div className="space-y-2 max-h-32 overflow-y-auto">
                {(nodeData.buttons || []).map((button, index) => (
                  <div key={index} className="flex space-x-2">
                    <input
                      type="text"
                      value={button.text || ''}
                      onChange={(e) => {
                        const newButtons = [...(nodeData.buttons || [])];
                        newButtons[index] = {
                          ...button,
                          text: e.target.value,
                          id: button.id || `${Date.now()}_${index}`,
                        };
                        setNodeData({ ...nodeData, buttons: newButtons });
                      }}
                      className="flex-1 p-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500"
                      placeholder="Button text"
                    />
                    <button
                      onClick={() => {
                        const newButtons = (nodeData.buttons || []).filter(
                          (_, i) => i !== index
                        );
                        setNodeData({ ...nodeData, buttons: newButtons });
                      }}
                      className="p-2 text-red-500 hover:bg-red-50 rounded"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
              <button
                onClick={() => {
                  const newButtons = [
                    ...(nodeData.buttons || []),
                    { id: `${Date.now()}_${Math.random()}`, text: '' },
                  ];
                  setNodeData({ ...nodeData, buttons: newButtons });
                }}
                className="w-full text-sm text-blue-600 hover:text-blue-700 py-2 border border-dashed border-blue-300 rounded"
              >
                + Add button
              </button>
            </div>
          </div>
        );

      default:
        return (
          <div className="text-sm text-gray-500">
            No editor available for this node type
          </div>
        );
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl shadow-2xl p-6 min-w-[400px] max-w-[500px] max-h-[80vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-3">
            {node.type === 'message' && (
              <Send className="w-5 h-5 text-red-500" />
            )}
            {node.type === 'question' && (
              <HelpCircle className="w-5 h-5 text-orange-500" />
            )}
            {node.type === 'buttons' && (
              <List className="w-5 h-5 text-blue-500" />
            )}
            {node.type === 'condition' && (
              <Workflow className="w-5 h-5 text-purple-500" />
            )}
            <h3 className="text-lg font-semibold text-gray-900 capitalize">
              {node.type === 'message'
                ? 'Send a message'
                : node.type === 'question'
                ? 'Ask a question'
                : node.type === 'buttons'
                ? 'Interactive buttons'
                : node.type}{' '}
              Settings
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 hover:bg-gray-100 rounded-lg"
          >
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        {renderEditor()}

        <div className="flex space-x-3 mt-6 pt-4 border-t border-gray-200">
          <button
            onClick={handleSave}
            className="flex-1 flex items-center justify-center space-x-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors font-medium"
          >
            <Save className="w-4 h-4" />
            <span>Save</span>
          </button>
          <button
            onClick={onClose}
            className="px-4 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
};

// Main WATI-Style Chatbot Builder
const WATIChatbotBuilder = () => {
  const initialNodes = [];
  const initialEdges = [];

  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);
  const [selectedNodeType, setSelectedNodeType] = useState('message');
  const [selectedNode, setSelectedNode] = useState(null);
  const [showNodeEditor, setShowNodeEditor] = useState(false);
  const [chatbotName, setChatbotName] = useState('Demo Chatbot');

  // Add event listeners for node menu actions
  useEffect(() => {
    const handleEditNode = (event) => {
      const { nodeId } = event.detail;
      const node = nodes.find((n) => n.id === nodeId);
      if (node) {
        setSelectedNode(node);
        setShowNodeEditor(true);
      }
    };

    const handleDuplicateNode = (event) => {
      const { nodeId } = event.detail;
      const nodeToDuplicate = nodes.find((n) => n.id === nodeId);
      if (nodeToDuplicate) {
        const newNode = {
          ...nodeToDuplicate,
          id: `${nodeToDuplicate.type}-${Date.now().toString(36)}`,
          position: {
            x: nodeToDuplicate.position.x + 50,
            y: nodeToDuplicate.position.y + 50,
          },
          data: { ...nodeToDuplicate.data, isStartNode: false },
        };
        setNodes((nds) => [...nds, newNode]);
      }
    };

    const handleDeleteNode = (event) => {
      const { nodeId } = event.detail;
      if (confirm('Are you sure you want to delete this node?')) {
        setNodes((nds) => nds.filter((n) => n.id !== nodeId));
        setEdges((eds) =>
          eds.filter((e) => e.source !== nodeId && e.target !== nodeId)
        );
      }
    };

    window.addEventListener('editNode', handleEditNode);
    window.addEventListener('duplicateNode', handleDuplicateNode);
    window.addEventListener('deleteNode', handleDeleteNode);

    return () => {
      window.removeEventListener('editNode', handleEditNode);
      window.removeEventListener('duplicateNode', handleDuplicateNode);
      window.removeEventListener('deleteNode', handleDeleteNode);
    };
  }, [nodes, setNodes, setEdges]);

  const nodeTypes = useMemo(
    () => ({
      message: MessageNode,
      question: QuestionNode,
      buttons: ButtonsNode,
      condition: ConditionNode,
    }),
    []
  );

  const onConnect = useCallback(
    (params) => {
      const newEdge = {
        id: `reactflow__edge-${params.source}-${params.target}`,
        ...params,
        animated: true,
        style: { stroke: '#6366f1', strokeWidth: 2 },
      };
      setEdges((eds) => addEdge(newEdge, eds));
    },
    [setEdges]
  );

  const onNodeClick = useCallback((event, node) => {
    setSelectedNode(node);
    setShowNodeEditor(true);
  }, []);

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

  const addNode = useCallback(() => {
    const newNode = {
      id: `${selectedNodeType}-${Date.now().toString(36)}`,
      type: selectedNodeType,
      position: {
        x: Math.random() * 400 + 200,
        y: Math.random() * 400 + 200,
      },
      data: getDefaultNodeData(selectedNodeType),
    };
    setNodes((nds) => [...nds, newNode]);
  }, [selectedNodeType, setNodes]);

  const getDefaultNodeData = (nodeType) => {
    switch (nodeType) {
      case 'message':
        return {
          flowReplies: [
            {
              flowReplyType: 'Text',
              data: '<p>Hello! How can I help you today?</p>',
            },
          ],
          isStartNode: false,
        };
      case 'question':
        return {
          questionText: 'How can we help you?',
          answerOptions: [
            { id: 'sales', text: 'Sales' },
            { id: 'support', text: 'Support' },
            { id: 'general', text: 'General' },
          ],
        };
      case 'buttons':
        return {
          buttonsText: 'Choose an option',
          buttons: [
            { id: 'option1', text: 'Option 1' },
            { id: 'option2', text: 'Option 2' },
          ],
        };
      case 'condition':
        return {
          conditions: [],
        };
      default:
        return {};
    }
  };

  const createDemoFlow = () => {
    const demoNodes = [
      {
        id: 'start-message',
        type: 'message',
        position: { x: 400, y: 100 },
        data: {
          flowReplies: [
            {
              flowReplyType: 'Text',
              data: '<p>Hello! Welcome to our support. How can we help you today?</p>',
            },
          ],
          isStartNode: true,
        },
      },
      {
        id: 'help-question',
        type: 'question',
        position: { x: 400, y: 300 },
        data: {
          questionText: 'How can we help you?',
          answerOptions: [
            { id: 'sales', text: 'Sales' },
            { id: 'support', text: 'Support' },
            { id: 'general', text: 'General' },
          ],
        },
      },
      {
        id: 'sales-message',
        type: 'message',
        position: { x: 150, y: 500 },
        data: {
          flowReplies: [
            {
              flowReplyType: 'Text',
              data: '<p>Great! Let me connect you with our sales team.</p>',
            },
          ],
        },
      },
      {
        id: 'support-message',
        type: 'message',
        position: { x: 400, y: 500 },
        data: {
          flowReplies: [
            {
              flowReplyType: 'Text',
              data: "<p>I'll help you with your support request.</p>",
            },
          ],
        },
      },
      {
        id: 'general-message',
        type: 'message',
        position: { x: 650, y: 500 },
        data: {
          flowReplies: [
            {
              flowReplyType: 'Text',
              data: '<p>Thank you for your inquiry. How can we assist you?</p>',
            },
          ],
        },
      },
    ];

    const demoEdges = [
      {
        id: 'e1',
        source: 'start-message',
        target: 'help-question',
        animated: true,
        style: { stroke: '#6366f1', strokeWidth: 2 },
      },
      {
        id: 'e2',
        source: 'help-question',
        target: 'sales-message',
        sourceHandle: 'sales',
        animated: true,
        style: { stroke: '#6366f1', strokeWidth: 2 },
      },
      {
        id: 'e3',
        source: 'help-question',
        target: 'support-message',
        sourceHandle: 'support',
        animated: true,
        style: { stroke: '#6366f1', strokeWidth: 2 },
      },
      {
        id: 'e4',
        source: 'help-question',
        target: 'general-message',
        sourceHandle: 'general',
        animated: true,
        style: { stroke: '#6366f1', strokeWidth: 2 },
      },
    ];

    setNodes(demoNodes);
    setEdges(demoEdges);
  };

  const saveFlow = () => {
    const flowData = {
      chatbotName,
      nodes,
      edges,
      timestamp: new Date().toISOString(),
    };
    localStorage.setItem('wati-chatbot-flow', JSON.stringify(flowData));
    alert('Chatbot flow saved successfully!');
  };

  const loadFlow = () => {
    const savedFlow = localStorage.getItem('wati-chatbot-flow');
    if (savedFlow) {
      const flowData = JSON.parse(savedFlow);
      setNodes(flowData.nodes || []);
      setEdges(flowData.edges || []);
      setChatbotName(flowData.chatbotName || 'Demo Chatbot');
      alert('Chatbot flow loaded successfully!');
    } else {
      alert('No saved flow found!');
    }
  };

  const exportFlow = () => {
    const flowData = {
      chatbotName,
      nodes,
      edges,
      timestamp: new Date().toISOString(),
    };
    const dataStr = JSON.stringify(flowData, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${chatbotName
      .toLowerCase()
      .replace(/\s+/g, '-')}-chatbot-flow.json`;
    link.click();
  };

  const clearFlow = () => {
    if (confirm('Are you sure you want to clear the entire flow?')) {
      setNodes([]);
      setEdges([]);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Main Content */}
      <div className="flex h-screen">
        {/* Left Sidebar */}
        <div className="w-80 bg-white border-r border-gray-200 p-4 overflow-y-auto">
          <div className="space-y-4">
            {/* Node Types */}
            <div className="space-y-3">
              <h3 className="text-sm font-semibold text-gray-900 uppercase tracking-wide">
                Actions
              </h3>

              <div
                className={`p-4 rounded-lg border-2 cursor-pointer transition-all ${
                  selectedNodeType === 'message'
                    ? 'border-red-300 bg-red-50'
                    : 'border-gray-200 hover:border-red-200 hover:bg-red-25'
                }`}
                onClick={() => setSelectedNodeType('message')}
              >
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-red-500 rounded-lg flex items-center justify-center">
                    <Send className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <div className="font-medium text-gray-900">
                      Send a message
                    </div>
                    <div className="text-xs text-gray-500">
                      With no response required from visitor
                    </div>
                  </div>
                </div>
              </div>

              <div
                className={`p-4 rounded-lg border-2 cursor-pointer transition-all ${
                  selectedNodeType === 'question'
                    ? 'border-orange-300 bg-orange-50'
                    : 'border-gray-200 hover:border-orange-200 hover:bg-orange-25'
                }`}
                onClick={() => setSelectedNodeType('question')}
              >
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-orange-500 rounded-lg flex items-center justify-center">
                    <HelpCircle className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <div className="font-medium text-gray-900">
                      Ask a question
                    </div>
                    <div className="text-xs text-gray-500">
                      Ask question and save user input in variable
                    </div>
                  </div>
                </div>
              </div>

              <div
                className={`p-4 rounded-lg border-2 cursor-pointer transition-all ${
                  selectedNodeType === 'condition'
                    ? 'border-purple-300 bg-purple-50'
                    : 'border-gray-200 hover:border-purple-200 hover:bg-purple-25'
                }`}
                onClick={() => setSelectedNodeType('condition')}
              >
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-purple-500 rounded-lg flex items-center justify-center">
                    <Workflow className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <div className="font-medium text-gray-900">
                      Set a condition
                    </div>
                    <div className="text-xs text-gray-500">
                      Send message(s) based on logical condition(s)
                    </div>
                  </div>
                </div>
              </div>

              <div
                className={`p-4 rounded-lg border-2 cursor-pointer transition-all ${
                  selectedNodeType === 'buttons'
                    ? 'border-blue-300 bg-blue-50'
                    : 'border-gray-200 hover:border-blue-200 hover:bg-blue-25'
                }`}
                onClick={() => setSelectedNodeType('buttons')}
              >
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-blue-500 rounded-lg flex items-center justify-center">
                    <List className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <div className="font-medium text-gray-900">Buttons</div>
                    <div className="text-xs text-gray-500">
                      Interactive button menu
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-gray-200">
              <button
                onClick={addNode}
                className="w-full flex items-center justify-center space-x-2 px-4 py-3 bg-gray-900 text-white rounded-lg hover:bg-gray-800 transition-colors font-medium"
              >
                <Plus className="w-5 h-5" />
                <span>Add Node</span>
              </button>
            </div>

            {/* Operations */}
            <div className="space-y-3">
              <h3 className="text-sm font-semibold text-gray-900 uppercase tracking-wide">
                Operations
              </h3>

              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 bg-blue-50 rounded-lg text-center">
                  <Users className="w-6 h-6 text-blue-600 mx-auto mb-1" />
                  <div className="text-xs font-medium text-blue-900">
                    Subscribe
                  </div>
                </div>
                <div className="p-3 bg-yellow-50 rounded-lg text-center">
                  <X className="w-6 h-6 text-yellow-600 mx-auto mb-1" />
                  <div className="text-xs font-medium text-yellow-900">
                    Unsubscribe
                  </div>
                </div>
                <div className="p-3 bg-green-50 rounded-lg text-center">
                  <Tag className="w-6 h-6 text-green-600 mx-auto mb-1" />
                  <div className="text-xs font-medium text-green-900">
                    Update Attribute
                  </div>
                </div>
                <div className="p-3 bg-purple-50 rounded-lg text-center">
                  <Hash className="w-6 h-6 text-purple-600 mx-auto mb-1" />
                  <div className="text-xs font-medium text-purple-900">
                    Set tags
                  </div>
                </div>
                <div className="p-3 bg-indigo-50 rounded-lg text-center">
                  <Users className="w-6 h-6 text-indigo-600 mx-auto mb-1" />
                  <div className="text-xs font-medium text-indigo-900">
                    Assign Team
                  </div>
                </div>
                <div className="p-3 bg-teal-50 rounded-lg text-center">
                  <User className="w-6 h-6 text-teal-600 mx-auto mb-1" />
                  <div className="text-xs font-medium text-teal-900">
                    Assign User
                  </div>
                </div>
                <div className="p-3 bg-cyan-50 rounded-lg text-center">
                  <Zap className="w-6 h-6 text-cyan-600 mx-auto mb-1" />
                  <div className="text-xs font-medium text-cyan-900">
                    Trigger Chatbot
                  </div>
                </div>
                <div className="p-3 bg-red-50 rounded-lg text-center">
                  <AlertCircle className="w-6 h-6 text-red-600 mx-auto mb-1" />
                  <div className="text-xs font-medium text-red-900">
                    Update Chat Status
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Flow Canvas */}
        <div className="flex-1 relative">
          <div className="absolute top-4 left-4 right-4 z-10">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <div>
                  <input
                    type="text"
                    value={chatbotName}
                    onChange={(e) => setChatbotName(e.target.value)}
                    className="text-xl font-semibold bg-transparent border-none focus:outline-none focus:bg-white focus:px-2 focus:py-1 focus:rounded"
                  />
                </div>
                <div className="flex items-center space-x-2">
                  <button className="p-1.5 hover:bg-gray-100 rounded">
                    <Upload className="w-4 h-4" />
                  </button>
                  <button className="p-1.5 hover:bg-gray-100 rounded">
                    <Download className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="flex items-center space-x-2">
                <button
                  onClick={saveFlow}
                  className="flex items-center space-x-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                >
                  <Save className="w-4 h-4" />
                  <span>Save Chatbot</span>
                </button>
                <button
                  onClick={createDemoFlow}
                  className="px-3 py-1.5 text-sm bg-blue-600 text-white rounded hover:bg-blue-700"
                >
                  Demo Flow
                </button>
                <button
                  onClick={loadFlow}
                  className="px-3 py-1.5 text-sm border border-gray-300 rounded hover:bg-gray-50"
                >
                  Load
                </button>
                <button
                  onClick={exportFlow}
                  className="px-3 py-1.5 text-sm border border-gray-300 rounded hover:bg-gray-50"
                >
                  Export
                </button>
                <button
                  onClick={clearFlow}
                  className="px-3 py-1.5 text-sm border border-red-300 text-red-600 rounded hover:bg-red-50"
                >
                  Clear
                </button>
              </div>
            </div>
          </div>

          <ReactFlow
            nodes={nodes}
            edges={edges}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onConnect={onConnect}
            onNodeClick={onNodeClick}
            onPaneClick={() => {
              setShowNodeEditor(false);
              setSelectedNode(null);
            }}
            nodeTypes={nodeTypes}
            fitView
            className="bg-gray-50"
            defaultViewport={{ x: 0, y: 0, zoom: 0.8 }}
            minZoom={0.2}
            maxZoom={2}
            connectionMode="loose"
            snapToGrid={true}
            snapGrid={[15, 15]}
          >
            <Controls className="bg-white border border-gray-200 rounded-lg shadow-lg" />

            <MiniMap
              className="bg-white border border-gray-200 rounded-lg shadow-lg"
              nodeColor={(node) => {
                switch (node.type) {
                  case 'message':
                    return '#ef4444';
                  case 'question':
                    return '#f97316';
                  case 'buttons':
                    return '#3b82f6';
                  case 'condition':
                    return '#8b5cf6';
                  default:
                    return '#6b7280';
                }
              }}
              maskColor="rgba(0, 0, 0, 0.1)"
            />

            <Background
              variant={BackgroundVariant.Dots}
              gap={20}
              size={1}
              color="#e5e7eb"
            />
          </ReactFlow>
        </div>
      </div>

      {/* Node Editor Modal */}
      {showNodeEditor && selectedNode && (
        <NodeEditModal
          node={selectedNode}
          onSave={updateNode}
          onClose={() => {
            setShowNodeEditor(false);
            setSelectedNode(null);
          }}
        />
      )}
    </div>
  );
};

export default WATIChatbotBuilder;
