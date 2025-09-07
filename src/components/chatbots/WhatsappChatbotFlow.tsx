import React, {
  useState,
  useCallback,
  useMemo,
  useEffect,
  useRef,
} from 'react';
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
  useReactFlow,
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
  ChevronDown,
  Variable,
  Bold,
  Italic,
  Underline,
  Music,
  Video,
  ArrowDown,
  Target,
  MessageCircle,
} from 'lucide-react';

// Variable Selector Component
const VariableSelector = ({ onInsert, onClose, existingVariables = [] }) => {
  const [newVarName, setNewVarName] = useState('');

  const defaultVariables = [
    'name',
    'phone',
    'email',
    'address',
    'company',
    'message',
  ];

  const allVariables = [
    ...new Set([...defaultVariables, ...existingVariables]),
  ];

  return (
    <div className="absolute top-full left-0 mt-1 bg-white border border-gray-200 rounded-lg shadow-lg z-20 min-w-[200px]">
      <div className="p-3 border-b border-gray-200">
        <h4 className="text-sm font-medium text-gray-900">Insert Variable</h4>
      </div>

      <div className="max-h-40 overflow-y-auto">
        {allVariables.map((variable) => (
          <button
            key={variable}
            onClick={() => onInsert(`{{${variable}}}`)}
            className="w-full text-left px-3 py-2 text-sm hover:bg-gray-50 flex items-center space-x-2"
          >
            <Variable className="w-3 h-3 text-gray-400" />
            <span>{variable}</span>
          </button>
        ))}
      </div>

      <div className="p-3 border-t border-gray-200">
        <div className="flex space-x-2">
          <input
            type="text"
            value={newVarName}
            onChange={(e) => setNewVarName(e.target.value)}
            placeholder="New variable name"
            className="flex-1 px-2 py-1 text-xs border border-gray-300 rounded"
            onKeyPress={(e) => {
              if (e.key === 'Enter' && newVarName.trim()) {
                onInsert(`{{${newVarName.trim()}}}`);
                setNewVarName('');
              }
            }}
          />
          <button
            onClick={() => {
              if (newVarName.trim()) {
                onInsert(`{{${newVarName.trim()}}}`);
                setNewVarName('');
              }
            }}
            className="px-2 py-1 text-xs bg-blue-500 text-white rounded hover:bg-blue-600"
          >
            Add
          </button>
        </div>
      </div>

      <button
        onClick={onClose}
        className="absolute top-2 right-2 p-1 hover:bg-gray-100 rounded"
      >
        <X className="w-3 h-3" />
      </button>
    </div>
  );
};

// Enhanced Message Node with Variables
const MessageNode = ({ data, selected, id }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editContent, setEditContent] = useState('');
  const [showMediaOptions, setShowMediaOptions] = useState(false);
  const [showVariables, setShowVariables] = useState(false);
  const textareaRef = useRef(null);

  useEffect(() => {
    if (isEditing && textareaRef.current) {
      textareaRef.current.focus();
    }
  }, [isEditing]);

  const getMessagePreview = () => {
    const reply = data.flowReplies?.[0];
    if (!reply) return 'Click to edit message...';

    if (reply.flowReplyType === 'Text') {
      const text =
        reply.data?.replace(/<[^>]*>/g, '') || 'Click to edit message...';
      return text.length > 60 ? text.substring(0, 60) + '...' : text;
    }
    return `${reply.flowReplyType} message`;
  };

  const handleEditStart = () => {
    const currentText =
      data.flowReplies?.[0]?.data?.replace(/<[^>]*>/g, '') || '';
    setEditContent(currentText);
    setIsEditing(true);
  };

  const handleEditSave = () => {
    window.dispatchEvent(
      new CustomEvent('updateNode', {
        detail: {
          nodeId: id,
          data: {
            ...data,
            flowReplies: [
              {
                ...data.flowReplies?.[0],
                flowReplyType: 'Text',
                data: `<p>${editContent}</p>`,
              },
            ],
          },
        },
      })
    );
    setIsEditing(false);
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleEditSave();
    }
    if (e.key === 'Escape') {
      setIsEditing(false);
    }
  };

  const insertVariable = (variable) => {
    const textarea = textareaRef.current;
    if (textarea) {
      const start = textarea.selectionStart;
      const end = textarea.selectionEnd;
      const newText =
        editContent.substring(0, start) + variable + editContent.substring(end);
      setEditContent(newText);

      // Set cursor position after variable
      setTimeout(() => {
        textarea.selectionStart = textarea.selectionEnd =
          start + variable.length;
        textarea.focus();
      }, 0);
    }
    setShowVariables(false);
  };

  const handleMediaUpload = (type) => {
    alert(`Upload ${type} functionality would be implemented here`);
    setShowMediaOptions(false);
  };

  return (
    <div
      className={`bg-white rounded-lg shadow-md border-2 min-w-[280px] max-w-[320px] ${
        selected
          ? 'border-red-400 shadow-lg ring-2 ring-red-200'
          : 'border-gray-200'
      } transition-all duration-200 relative hover:shadow-lg group`}
    >
      <Handle
        type="target"
        position={Position.Top}
        className="w-3 h-3 !bg-gray-400 !border-2 !border-white opacity-0 group-hover:opacity-100 transition-opacity"
      />

      <div className="bg-gradient-to-r from-red-500 to-red-600 text-white p-3 rounded-t-lg">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="bg-white/20 p-1.5 rounded">
              <MessageCircle className="w-4 h-4" />
            </div>
            <span className="text-sm font-medium">Send a message</span>
          </div>
          {data.isStartNode && (
            <div className="bg-black/30 px-2 py-1 rounded text-xs font-medium">
              Starting Step
            </div>
          )}
          <button
            onClick={() => setShowMediaOptions(!showMediaOptions)}
            className="p-1 hover:bg-white/20 rounded"
          >
            <MoreHorizontal className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="p-4">
        {isEditing ? (
          <div className="relative">
            <textarea
              ref={textareaRef}
              value={editContent}
              onChange={(e) => setEditContent(e.target.value)}
              onKeyDown={handleKeyPress}
              onBlur={handleEditSave}
              className="w-full p-2 text-sm border border-gray-300 rounded resize-none focus:outline-none focus:ring-2 focus:ring-red-500"
              rows={4}
              placeholder="Type your message... Use {{variable}} for dynamic content"
            />
            <div className="flex items-center justify-between mt-2">
              <button
                onClick={() => setShowVariables(!showVariables)}
                className="flex items-center space-x-1 px-2 py-1 text-xs bg-blue-100 text-blue-700 rounded hover:bg-blue-200"
              >
                <Variable className="w-3 h-3" />
                <span>Variables</span>
              </button>
              <div className="flex items-center space-x-1 text-xs text-gray-500">
                <Bold className="w-3 h-3" />
                <Italic className="w-3 h-3" />
                <Underline className="w-3 h-3" />
              </div>
            </div>
            {showVariables && (
              <VariableSelector
                onInsert={insertVariable}
                onClose={() => setShowVariables(false)}
              />
            )}
          </div>
        ) : (
          <div
            className="text-center text-gray-700 mb-3 cursor-text hover:bg-gray-50 p-2 rounded min-h-[60px] flex items-center justify-center"
            onClick={handleEditStart}
          >
            {getMessagePreview()}
          </div>
        )}

        {showMediaOptions && (
          <div className="absolute top-12 right-2 bg-white border border-gray-200 rounded-lg shadow-lg p-2 z-10">
            <div className="space-y-1">
              <button
                onClick={() => handleMediaUpload('image')}
                className="flex items-center space-x-2 w-full p-2 hover:bg-gray-50 rounded text-sm"
              >
                <Image className="w-4 h-4" />
                <span>Image</span>
              </button>
              <button
                onClick={() => handleMediaUpload('video')}
                className="flex items-center space-x-2 w-full p-2 hover:bg-gray-50 rounded text-sm"
              >
                <Video className="w-4 h-4" />
                <span>Video</span>
              </button>
              <button
                onClick={() => handleMediaUpload('audio')}
                className="flex items-center space-x-2 w-full p-2 hover:bg-gray-50 rounded text-sm"
              >
                <Music className="w-4 h-4" />
                <span>Audio</span>
              </button>
              <button
                onClick={() => handleMediaUpload('document')}
                className="flex items-center space-x-2 w-full p-2 hover:bg-gray-50 rounded text-sm"
              >
                <FileText className="w-4 h-4" />
                <span>Document</span>
              </button>
            </div>
          </div>
        )}

        <div className="flex flex-wrap gap-1 justify-center">
          <span className="px-2 py-1 rounded text-xs bg-green-100 text-green-700 font-medium">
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
        className="w-3 h-3 !bg-gray-400 !border-2 !border-white opacity-0 group-hover:opacity-100 transition-opacity"
      />
    </div>
  );
};

// Enhanced Question Node with Editable Options
const QuestionNode = ({ data, selected, id }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editContent, setEditContent] = useState('');
  const [isEditingOptions, setIsEditingOptions] = useState(false);
  const [editingOptions, setEditingOptions] = useState([]);
  const [inputType, setInputType] = useState('options'); // 'options' or 'text'
  const [variableName, setVariableName] = useState('');

  useEffect(() => {
    if (data.answerOptions) {
      setEditingOptions([...data.answerOptions]);
      setInputType('options');
    } else {
      setInputType('text');
    }
    setVariableName(data.userInputVariable || '');
  }, [data]);

  const getPreview = () => {
    return data.questionText || 'Click to edit question...';
  };

  const handleEditStart = () => {
    setEditContent(data.questionText || '');
    setIsEditing(true);
  };

  const handleEditSave = () => {
    window.dispatchEvent(
      new CustomEvent('updateNode', {
        detail: {
          nodeId: id,
          data: { ...data, questionText: editContent },
        },
      })
    );
    setIsEditing(false);
  };

  const handleOptionsEdit = () => {
    setIsEditingOptions(true);
  };

  const handleOptionsSave = () => {
    const updatedData = {
      ...data,
      answerOptions:
        inputType === 'options'
          ? editingOptions.filter((opt) => opt.text.trim())
          : null,
      userInputVariable: inputType === 'text' ? variableName : undefined,
    };

    window.dispatchEvent(
      new CustomEvent('updateNode', {
        detail: { nodeId: id, data: updatedData },
      })
    );
    setIsEditingOptions(false);
  };

  const addOption = () => {
    setEditingOptions([
      ...editingOptions,
      { id: `opt_${Date.now()}`, text: '' },
    ]);
  };

  const removeOption = (index) => {
    setEditingOptions(editingOptions.filter((_, i) => i !== index));
  };

  const updateOption = (index, text) => {
    const newOptions = [...editingOptions];
    newOptions[index] = { ...newOptions[index], text };
    setEditingOptions(newOptions);
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleEditSave();
    }
    if (e.key === 'Escape') {
      setIsEditing(false);
    }
  };

  return (
    <div
      className={`bg-white rounded-lg shadow-md border-2 min-w-[280px] max-w-[320px] ${
        selected
          ? 'border-orange-400 shadow-lg ring-2 ring-orange-200'
          : 'border-gray-200'
      } transition-all duration-200 relative hover:shadow-lg group`}
    >
      <Handle
        type="target"
        position={Position.Top}
        className="w-3 h-3 !bg-gray-400 !border-2 !border-white opacity-0 group-hover:opacity-100 transition-opacity"
      />

      <div className="bg-gradient-to-r from-orange-500 to-orange-600 text-white p-3 rounded-t-lg">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="bg-white/20 p-1.5 rounded">
              <HelpCircle className="w-4 h-4" />
            </div>
            <span className="text-sm font-medium">Question</span>
          </div>
          <button
            onClick={handleOptionsEdit}
            className="p-1 hover:bg-white/20 rounded"
          >
            <Settings className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="p-4">
        {isEditing ? (
          <input
            type="text"
            value={editContent}
            onChange={(e) => setEditContent(e.target.value)}
            onKeyDown={handleKeyPress}
            onBlur={handleEditSave}
            className="w-full p-2 text-sm border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-orange-500"
            placeholder="Enter your question..."
            autoFocus
          />
        ) : (
          <div
            className="text-center text-gray-800 font-medium mb-3 cursor-text hover:bg-gray-50 p-2 rounded min-h-[40px] flex items-center justify-center"
            onClick={handleEditStart}
          >
            {getPreview()}
          </div>
        )}

        {inputType === 'options' ? (
          <div className="space-y-2">
            {data.answerOptions?.slice(0, 3).map((option, index) => (
              <div
                key={index}
                className="flex items-center justify-between p-2 bg-orange-50 rounded text-sm border border-orange-200"
              >
                <span className="text-orange-800">{option.text}</span>
                <div className="w-2 h-2 bg-orange-500 rounded-full"></div>
              </div>
            ))}
            {(data.answerOptions?.length || 0) > 3 && (
              <div className="text-center text-xs text-gray-500">
                +{(data.answerOptions?.length || 0) - 3} more options
              </div>
            )}
          </div>
        ) : (
          <div className="p-2 bg-blue-50 rounded text-sm border border-blue-200 text-center">
            <span className="text-blue-800">Open text input</span>
            {variableName && (
              <div className="text-xs text-blue-600 mt-1">→ {variableName}</div>
            )}
          </div>
        )}
      </div>

      {/* Options Editor Modal */}
      {isEditingOptions && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl shadow-2xl p-6 min-w-[400px] max-w-[500px] max-h-[80vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">
                Question Settings
              </h3>
              <button onClick={() => setIsEditingOptions(false)}>
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Input Type
                </label>
                <div className="space-y-2">
                  <label className="flex items-center">
                    <input
                      type="radio"
                      value="options"
                      checked={inputType === 'options'}
                      onChange={(e) => setInputType(e.target.value)}
                      className="mr-2"
                    />
                    <span className="text-sm">Multiple choice options</span>
                  </label>
                  <label className="flex items-center">
                    <input
                      type="radio"
                      value="text"
                      checked={inputType === 'text'}
                      onChange={(e) => setInputType(e.target.value)}
                      className="mr-2"
                    />
                    <span className="text-sm">Open text input</span>
                  </label>
                </div>
              </div>

              {inputType === 'options' ? (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Answer Options
                  </label>
                  <div className="space-y-2 max-h-40 overflow-y-auto">
                    {editingOptions.map((option, index) => (
                      <div key={index} className="flex space-x-2">
                        <input
                          type="text"
                          value={option.text || ''}
                          onChange={(e) => updateOption(index, e.target.value)}
                          className="flex-1 p-2 border border-gray-300 rounded focus:ring-2 focus:ring-orange-500"
                          placeholder="Option text"
                        />
                        <button
                          onClick={() => removeOption(index)}
                          className="p-2 text-red-500 hover:bg-red-50 rounded"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                  <button
                    onClick={addOption}
                    className="w-full text-sm text-orange-600 hover:text-orange-700 py-2 border border-dashed border-orange-300 rounded mt-2"
                  >
                    + Add option
                  </button>
                </div>
              ) : (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Variable Name
                  </label>
                  <input
                    type="text"
                    value={variableName}
                    onChange={(e) => setVariableName(e.target.value)}
                    className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-orange-500"
                    placeholder="e.g., customer_name, phone_number"
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    This variable can be used in other messages as{' '}
                    {`{{${variableName}}}`}
                  </p>
                </div>
              )}
            </div>

            <div className="flex space-x-3 mt-6 pt-4 border-t border-gray-200">
              <button
                onClick={handleOptionsSave}
                className="flex-1 px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors font-medium"
              >
                Save Changes
              </button>
              <button
                onClick={() => setIsEditingOptions(false)}
                className="px-4 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      <Handle
        type="source"
        position={Position.Bottom}
        className="w-3 h-3 !bg-gray-400 !border-2 !border-white opacity-0 group-hover:opacity-100 transition-opacity"
      />

      {data.answerOptions?.map((option, index) => (
        <Handle
          key={option.id}
          type="source"
          position={Position.Right}
          id={option.id}
          style={{ top: `${60 + index * 15}%` }}
          className="w-2 h-2 !bg-orange-500 !border-1 !border-white opacity-0 group-hover:opacity-100 transition-opacity"
        />
      ))}
    </div>
  );
};

// Enhanced Buttons Node with Editable Options
const ButtonsNode = ({ data, selected, id }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editContent, setEditContent] = useState('');
  const [isEditingButtons, setIsEditingButtons] = useState(false);
  const [editingButtons, setEditingButtons] = useState([]);

  useEffect(() => {
    if (data.buttons) {
      setEditingButtons([...data.buttons]);
    }
  }, [data.buttons]);

  const getPreview = () => {
    return data.buttonsText || 'Click to edit header...';
  };

  const handleEditStart = () => {
    setEditContent(data.buttonsText || '');
    setIsEditing(true);
  };

  const handleEditSave = () => {
    window.dispatchEvent(
      new CustomEvent('updateNode', {
        detail: {
          nodeId: id,
          data: { ...data, buttonsText: editContent },
        },
      })
    );
    setIsEditing(false);
  };

  const handleButtonsEdit = () => {
    setIsEditingButtons(true);
  };

  const handleButtonsSave = () => {
    window.dispatchEvent(
      new CustomEvent('updateNode', {
        detail: {
          nodeId: id,
          data: {
            ...data,
            buttons: editingButtons.filter((btn) => btn.text.trim()),
          },
        },
      })
    );
    setIsEditingButtons(false);
  };

  const addButton = () => {
    setEditingButtons([
      ...editingButtons,
      { id: `btn_${Date.now()}`, text: '' },
    ]);
  };

  const removeButton = (index) => {
    setEditingButtons(editingButtons.filter((_, i) => i !== index));
  };

  const updateButton = (index, text) => {
    const newButtons = [...editingButtons];
    newButtons[index] = { ...newButtons[index], text };
    setEditingButtons(newButtons);
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleEditSave();
    }
    if (e.key === 'Escape') {
      setIsEditing(false);
    }
  };

  return (
    <div
      className={`bg-white rounded-lg shadow-md border-2 min-w-[280px] max-w-[320px] ${
        selected
          ? 'border-blue-400 shadow-lg ring-2 ring-blue-200'
          : 'border-gray-200'
      } transition-all duration-200 relative hover:shadow-lg group`}
    >
      <Handle
        type="target"
        position={Position.Top}
        className="w-3 h-3 !bg-gray-400 !border-2 !border-white opacity-0 group-hover:opacity-100 transition-opacity"
      />

      <div className="bg-gradient-to-r from-blue-500 to-blue-600 text-white p-3 rounded-t-lg">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="bg-white/20 p-1.5 rounded">
              <List className="w-4 h-4" />
            </div>
            <span className="text-sm font-medium">Buttons</span>
          </div>
          <button
            onClick={handleButtonsEdit}
            className="p-1 hover:bg-white/20 rounded"
          >
            <Settings className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="p-4">
        {isEditing ? (
          <input
            type="text"
            value={editContent}
            onChange={(e) => setEditContent(e.target.value)}
            onKeyDown={handleKeyPress}
            onBlur={handleEditSave}
            className="w-full p-2 text-sm border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Enter header text..."
            autoFocus
          />
        ) : (
          <div
            className="text-center text-gray-800 font-medium mb-3 cursor-text hover:bg-gray-50 p-2 rounded min-h-[40px] flex items-center justify-center"
            onClick={handleEditStart}
          >
            {getPreview()}
          </div>
        )}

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
          {(data.buttons?.length || 0) > 3 && (
            <div className="text-center text-xs text-gray-500">
              +{(data.buttons?.length || 0) - 3} more buttons
            </div>
          )}
        </div>
      </div>

      {/* Buttons Editor Modal */}
      {isEditingButtons && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl shadow-2xl p-6 min-w-[400px] max-w-[500px] max-h-[80vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">
                Button Settings
              </h3>
              <button onClick={() => setIsEditingButtons(false)}>
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Buttons
                </label>
                <div className="space-y-2 max-h-40 overflow-y-auto">
                  {editingButtons.map((button, index) => (
                    <div key={index} className="flex space-x-2">
                      <input
                        type="text"
                        value={button.text || ''}
                        onChange={(e) => updateButton(index, e.target.value)}
                        className="flex-1 p-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500"
                        placeholder="Button text"
                      />
                      <button
                        onClick={() => removeButton(index)}
                        className="p-2 text-red-500 hover:bg-red-50 rounded"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
                <button
                  onClick={addButton}
                  className="w-full text-sm text-blue-600 hover:text-blue-700 py-2 border border-dashed border-blue-300 rounded mt-2"
                >
                  + Add button
                </button>
              </div>
            </div>

            <div className="flex space-x-3 mt-6 pt-4 border-t border-gray-200">
              <button
                onClick={handleButtonsSave}
                className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
              >
                Save Changes
              </button>
              <button
                onClick={() => setIsEditingButtons(false)}
                className="px-4 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      <Handle
        type="source"
        position={Position.Bottom}
        className="w-3 h-3 !bg-gray-400 !border-2 !border-white opacity-0 group-hover:opacity-100 transition-opacity"
      />

      {data.buttons?.map((button, index) => (
        <Handle
          key={button.id}
          type="source"
          position={Position.Right}
          id={button.id}
          style={{ top: `${60 + index * 15}%` }}
          className="w-2 h-2 !bg-blue-500 !border-1 !border-white opacity-0 group-hover:opacity-100 transition-opacity"
        />
      ))}
    </div>
  );
};

const ConditionNode = ({ data, selected }) => {
  return (
    <div
      className={`bg-white rounded-lg shadow-md border-2 min-w-[280px] max-w-[320px] ${
        selected
          ? 'border-purple-400 shadow-lg ring-2 ring-purple-200'
          : 'border-gray-200'
      } transition-all duration-200 relative hover:shadow-lg group`}
    >
      <Handle
        type="target"
        position={Position.Top}
        className="w-3 h-3 !bg-gray-400 !border-2 !border-white opacity-0 group-hover:opacity-100 transition-opacity"
      />

      <div className="bg-gradient-to-r from-purple-500 to-purple-600 text-white p-3 rounded-t-lg">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="bg-white/20 p-1.5 rounded">
              <Workflow className="w-4 h-4" />
            </div>
            <span className="text-sm font-medium">Set a condition</span>
          </div>
          <MoreHorizontal className="w-4 h-4 opacity-70" />
        </div>
      </div>

      <div className="p-4">
        <div className="text-center text-gray-600 mb-3 text-sm">
          Send message(s) based on logical condition(s)
        </div>
      </div>

      <Handle
        type="source"
        position={Position.Bottom}
        className="w-3 h-3 !bg-gray-400 !border-2 !border-white opacity-0 group-hover:opacity-100 transition-opacity"
      />
    </div>
  );
};

// Connection suggestion overlay
const ConnectionSuggestions = ({ sourceNode, onSelect, onCancel }) => {
  const suggestions = [
    {
      type: 'message',
      label: 'Send a message',
      icon: MessageCircle,
      color: 'red',
    },
    {
      type: 'question',
      label: 'Ask a question',
      icon: HelpCircle,
      color: 'orange',
    },
    { type: 'buttons', label: 'Show buttons', icon: List, color: 'blue' },
    {
      type: 'condition',
      label: 'Set condition',
      icon: Workflow,
      color: 'purple',
    },
  ];

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl shadow-2xl p-6 max-w-md w-full mx-4">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          What should happen next?
        </h3>
        <div className="space-y-2">
          {suggestions.map((suggestion) => {
            const IconComponent = suggestion.icon;
            return (
              <button
                key={suggestion.type}
                onClick={() => onSelect(suggestion.type)}
                className={`w-full flex items-center space-x-3 p-3 rounded-lg border-2 border-gray-200 hover:border-${suggestion.color}-300 hover:bg-${suggestion.color}-50 transition-all`}
              >
                <div
                  className={`w-10 h-10 bg-${suggestion.color}-500 rounded-lg flex items-center justify-center`}
                >
                  <IconComponent className="w-5 h-5 text-white" />
                </div>
                <div className="text-left">
                  <div className="font-medium text-gray-900">
                    {suggestion.label}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
        <button
          onClick={onCancel}
          className="w-full mt-4 px-4 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
        >
          Cancel
        </button>
      </div>
    </div>
  );
};

// Main Enhanced WATI-Style Chatbot Builder
const EnhancedWATIChatbotBuilder = () => {
  const initialNodes = [];
  const initialEdges = [];

  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);
  const [chatbotName, setChatbotName] = useState('Demo Chatbot');
  const [showConnectionSuggestions, setShowConnectionSuggestions] =
    useState(false);
  const [pendingConnection, setPendingConnection] = useState(null);

  // Listen for node updates and deletion
  useEffect(() => {
    const handleUpdateNode = (event) => {
      const { nodeId, data } = event.detail;
      setNodes((nds) =>
        nds.map((node) =>
          node.id === nodeId
            ? { ...node, data: { ...node.data, ...data } }
            : node
        )
      );
    };

    const handleDeleteNode = (event) => {
      const { nodeId } = event.detail;
      setNodes((nds) => nds.filter((n) => n.id !== nodeId));
      setEdges((eds) =>
        eds.filter((e) => e.source !== nodeId && e.target !== nodeId)
      );
    };

    window.addEventListener('updateNode', handleUpdateNode);
    window.addEventListener('deleteNode', handleDeleteNode);

    return () => {
      window.removeEventListener('updateNode', handleUpdateNode);
      window.removeEventListener('deleteNode', handleDeleteNode);
    };
  }, [setNodes, setEdges]);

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
      if (params.source && params.target) {
        const newEdge = {
          id: `reactflow__edge-${params.source}-${params.target}`,
          ...params,
          animated: true,
          style: { stroke: '#6366f1', strokeWidth: 2 },
        };
        setEdges((eds) => addEdge(newEdge, eds));
      }
    },
    [setEdges]
  );

  const onConnectStart = useCallback(
    (_, { nodeId }) => {
      const sourceNode = nodes.find((n) => n.id === nodeId);
      setPendingConnection({ sourceNode, sourceId: nodeId });
    },
    [nodes]
  );

  const onConnectEnd = useCallback(
    (event) => {
      if (pendingConnection) {
        const targetElement = event.target.closest('.react-flow__node');
        if (!targetElement) {
          setShowConnectionSuggestions(true);
        } else {
          setPendingConnection(null);
        }
      }
    },
    [pendingConnection]
  );

  const handleConnectionSuggestionSelect = useCallback(
    (nodeType) => {
      if (pendingConnection) {
        const newNode = {
          id: `${nodeType}-${Date.now().toString(36)}`,
          type: nodeType,
          position: {
            x: pendingConnection.sourceNode.position.x + 200,
            y: pendingConnection.sourceNode.position.y + 150,
          },
          data: getDefaultNodeData(nodeType),
        };

        setNodes((nds) => [...nds, newNode]);

        const newEdge = {
          id: `reactflow__edge-${pendingConnection.sourceId}-${newNode.id}`,
          source: pendingConnection.sourceId,
          target: newNode.id,
          animated: true,
          style: { stroke: '#6366f1', strokeWidth: 2 },
        };
        setEdges((eds) => addEdge(newEdge, eds));
      }

      setShowConnectionSuggestions(false);
      setPendingConnection(null);
    },
    [pendingConnection, setNodes, setEdges]
  );

  const handleSidebarNodeClick = useCallback(
    (nodeType) => {
      const newNode = {
        id: `${nodeType}-${Date.now().toString(36)}`,
        type: nodeType,
        position: {
          x: Math.random() * 400 + 200,
          y: Math.random() * 400 + 200,
        },
        data: getDefaultNodeData(nodeType),
      };
      setNodes((nds) => [...nds, newNode]);
    },
    [setNodes]
  );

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
          isStartNode: nodes.length === 0,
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
              data: '<p>Hi {{name}} 👋,</p><p><strong>Welcome to *Apollo Clinic*</strong></p><p>How can we help you today?</p>',
            },
          ],
          isStartNode: true,
        },
      },
      {
        id: 'help-question',
        type: 'question',
        position: { x: 400, y: 350 },
        data: {
          questionText: 'How can we help you?',
          answerOptions: [
            { id: 'book', text: 'Book an appointment' },
            { id: 'address', text: 'Know clinic address' },
            { id: 'about', text: 'Learn about us' },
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
      <div className="flex h-screen">
        {/* Enhanced Left Sidebar */}
        <div className="w-80 bg-white border-r border-gray-200 flex flex-col">
          <div className="p-4 border-b border-gray-200">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-gradient-to-r from-green-500 to-green-600 rounded-lg flex items-center justify-center">
                <Bot className="w-4 h-4 text-white" />
              </div>
              <div>
                <h1 className="font-semibold text-gray-900">Chatbot Builder</h1>
                <p className="text-xs text-gray-500">
                  Click to add elements with variables
                </p>
              </div>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-4">
            <div className="space-y-6">
              <div className="space-y-3">
                <div className="flex items-center space-x-2">
                  <div className="w-2 h-2 bg-red-500 rounded-full"></div>
                  <h3 className="text-sm font-semibold text-gray-900 uppercase tracking-wide">
                    Message Actions
                  </h3>
                </div>

                <button
                  onClick={() => handleSidebarNodeClick('message')}
                  className="w-full p-4 rounded-xl border-2 border-gray-200 hover:border-red-300 hover:bg-red-50 transition-all group text-left"
                >
                  <div className="flex items-center space-x-3">
                    <div className="w-12 h-12 bg-gradient-to-r from-red-500 to-red-600 rounded-xl flex items-center justify-center group-hover:scale-105 transition-transform">
                      <MessageCircle className="w-6 h-6 text-white" />
                    </div>
                    <div className="flex-1">
                      <div className="font-semibold text-gray-900 text-sm">
                        Send a message
                      </div>
                      <div className="text-xs text-gray-500 mt-1">
                        Send text with variables, images, videos
                      </div>
                    </div>
                    <Plus className="w-4 h-4 text-gray-400 group-hover:text-red-500 transition-colors" />
                  </div>
                </button>

                <button
                  onClick={() => handleSidebarNodeClick('question')}
                  className="w-full p-4 rounded-xl border-2 border-gray-200 hover:border-orange-300 hover:bg-orange-50 transition-all group text-left"
                >
                  <div className="flex items-center space-x-3">
                    <div className="w-12 h-12 bg-gradient-to-r from-orange-500 to-orange-600 rounded-xl flex items-center justify-center group-hover:scale-105 transition-transform">
                      <HelpCircle className="w-6 h-6 text-white" />
                    </div>
                    <div className="flex-1">
                      <div className="font-semibold text-gray-900 text-sm">
                        Ask a question
                      </div>
                      <div className="text-xs text-gray-500 mt-1">
                        Multiple choice or open text input
                      </div>
                    </div>
                    <Plus className="w-4 h-4 text-gray-400 group-hover:text-orange-500 transition-colors" />
                  </div>
                </button>

                <button
                  onClick={() => handleSidebarNodeClick('buttons')}
                  className="w-full p-4 rounded-xl border-2 border-gray-200 hover:border-blue-300 hover:bg-blue-50 transition-all group text-left"
                >
                  <div className="flex items-center space-x-3">
                    <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-blue-600 rounded-xl flex items-center justify-center group-hover:scale-105 transition-transform">
                      <List className="w-6 h-6 text-white" />
                    </div>
                    <div className="flex-1">
                      <div className="font-semibold text-gray-900 text-sm">
                        Interactive buttons
                      </div>
                      <div className="text-xs text-gray-500 mt-1">
                        Editable button menus for users
                      </div>
                    </div>
                    <Plus className="w-4 h-4 text-gray-400 group-hover:text-blue-500 transition-colors" />
                  </div>
                </button>

                <button
                  onClick={() => handleSidebarNodeClick('condition')}
                  className="w-full p-4 rounded-xl border-2 border-gray-200 hover:border-purple-300 hover:bg-purple-50 transition-all group text-left"
                >
                  <div className="flex items-center space-x-3">
                    <div className="w-12 h-12 bg-gradient-to-r from-purple-500 to-purple-600 rounded-xl flex items-center justify-center group-hover:scale-105 transition-transform">
                      <Workflow className="w-6 h-6 text-white" />
                    </div>
                    <div className="flex-1">
                      <div className="font-semibold text-gray-900 text-sm">
                        Set a condition
                      </div>
                      <div className="text-xs text-gray-500 mt-1">
                        Branch flow based on logic
                      </div>
                    </div>
                    <Plus className="w-4 h-4 text-gray-400 group-hover:text-purple-500 transition-colors" />
                  </div>
                </button>
              </div>

              <div className="space-y-3">
                <div className="flex items-center space-x-2">
                  <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                  <h3 className="text-sm font-semibold text-gray-900 uppercase tracking-wide">
                    Operations
                  </h3>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="p-3 bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl border border-blue-200 text-center hover:shadow-md transition-all cursor-pointer">
                    <Users className="w-6 h-6 text-blue-600 mx-auto mb-2" />
                    <div className="text-xs font-semibold text-blue-900">
                      Subscribe
                    </div>
                  </div>
                  <div className="p-3 bg-gradient-to-br from-yellow-50 to-yellow-100 rounded-xl border border-yellow-200 text-center hover:shadow-md transition-all cursor-pointer">
                    <X className="w-6 h-6 text-yellow-600 mx-auto mb-2" />
                    <div className="text-xs font-semibold text-yellow-900">
                      Unsubscribe
                    </div>
                  </div>
                  <div className="p-3 bg-gradient-to-br from-green-50 to-green-100 rounded-xl border border-green-200 text-center hover:shadow-md transition-all cursor-pointer">
                    <Tag className="w-6 h-6 text-green-600 mx-auto mb-2" />
                    <div className="text-xs font-semibold text-green-900">
                      Update Attribute
                    </div>
                  </div>
                  <div className="p-3 bg-gradient-to-br from-purple-50 to-purple-100 rounded-xl border border-purple-200 text-center hover:shadow-md transition-all cursor-pointer">
                    <Hash className="w-6 h-6 text-purple-600 mx-auto mb-2" />
                    <div className="text-xs font-semibold text-purple-900">
                      Set Tags
                    </div>
                  </div>
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex items-center space-x-2">
                  <div className="w-2 h-2 bg-gray-500 rounded-full"></div>
                  <h3 className="text-sm font-semibold text-gray-900 uppercase tracking-wide">
                    Quick Actions
                  </h3>
                </div>

                <div className="space-y-2">
                  <button
                    onClick={createDemoFlow}
                    className="w-full flex items-center space-x-3 p-3 bg-gradient-to-r from-green-500 to-green-600 text-white rounded-lg hover:from-green-600 hover:to-green-700 transition-all"
                  >
                    <Play className="w-4 h-4" />
                    <span className="text-sm font-medium">Load Demo Flow</span>
                  </button>

                  <button
                    onClick={saveFlow}
                    className="w-full flex items-center space-x-3 p-3 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-all"
                  >
                    <Save className="w-4 h-4 text-gray-600" />
                    <span className="text-sm font-medium text-gray-700">
                      Save Chatbot
                    </span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Flow Canvas */}
        <div className="flex-1 relative">
          <div className="absolute top-0 left-0 right-0 z-10 bg-white border-b border-gray-200 p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <button className="flex items-center space-x-2 text-gray-600 hover:text-gray-900">
                  <ChevronLeft className="w-4 h-4" />
                  <span className="text-sm font-medium">Back</span>
                </button>
                <div className="h-6 w-px bg-gray-300"></div>
                <div>
                  <input
                    type="text"
                    value={chatbotName}
                    onChange={(e) => setChatbotName(e.target.value)}
                    className="text-xl font-semibold bg-transparent border-none focus:outline-none focus:bg-white focus:px-2 focus:py-1 focus:rounded focus:ring-2 focus:ring-blue-500"
                  />
                  <div className="text-xs text-gray-500 mt-1">
                    {nodes.length} nodes • {edges.length} connections
                  </div>
                </div>
              </div>

              <div className="flex items-center space-x-3">
                <button
                  onClick={loadFlow}
                  className="flex items-center space-x-2 px-3 py-2 text-sm border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  <Upload className="w-4 h-4" />
                  <span>Load</span>
                </button>
                <button
                  onClick={exportFlow}
                  className="flex items-center space-x-2 px-3 py-2 text-sm border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  <Download className="w-4 h-4" />
                  <span>Export</span>
                </button>
                <button
                  onClick={clearFlow}
                  className="flex items-center space-x-2 px-3 py-2 text-sm border border-red-300 text-red-600 rounded-lg hover:bg-red-50 transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                  <span>Clear</span>
                </button>
                <button
                  onClick={saveFlow}
                  className="flex items-center space-x-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors font-medium"
                >
                  <Save className="w-4 h-4" />
                  <span>Save Chatbot</span>
                </button>
              </div>
            </div>
          </div>

          <div className="pt-20 h-full">
            <ReactFlow
              nodes={nodes}
              edges={edges}
              onNodesChange={onNodesChange}
              onEdgesChange={onEdgesChange}
              onConnect={onConnect}
              onConnectStart={onConnectStart}
              onConnectEnd={onConnectEnd}
              nodeTypes={nodeTypes}
              fitView
              className="bg-gray-50"
              defaultViewport={{ x: 0, y: 0, zoom: 0.8 }}
              minZoom={0.2}
              maxZoom={2}
              connectionMode="loose"
              snapToGrid={true}
              snapGrid={[15, 15]}
              deleteKeyCode="Delete"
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
                variant={BackgroundVariant.Lines}
                gap={200}
                size={6}
              
                style={{
             
                  backgroundSize: '30px 30px',
                }}
              />

              {nodes.length === 0 && (
                <Panel position="center">
                  <div className="text-center p-8 bg-white rounded-xl shadow-lg border border-gray-200 max-w-md">
                    <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center mx-auto mb-4">
                      <Bot className="w-8 h-8 text-white" />
                    </div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">
                      Start Building Your Chatbot
                    </h3>
                    <p className="text-gray-600 text-sm mb-4">
                      Click any action from the sidebar to add your first node
                      with variables and editable options.
                    </p>
                    <button
                      onClick={createDemoFlow}
                      className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium"
                    >
                      Load Demo Flow
                    </button>
                  </div>
                </Panel>
              )}
            </ReactFlow>
          </div>
        </div>
      </div>

      {showConnectionSuggestions && pendingConnection && (
        <ConnectionSuggestions
          sourceNode={pendingConnection.sourceNode}
          onSelect={handleConnectionSuggestionSelect}
          onCancel={() => {
            setShowConnectionSuggestions(false);
            setPendingConnection(null);
          }}
        />
      )}
    </div>
  );
};

export default EnhancedWATIChatbotBuilder;
