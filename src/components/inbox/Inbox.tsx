import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import CarouselTemplateModal from './CarouselTemplateModal';
import {
  Menu,
  X,
  ArrowLeft,
  Info,
  MessageSquare,
  Users,
  Settings,
  Search,
  Send,
  Loader2,
  AlertCircle,
  RotateCcw,
} from 'lucide-react';
import { useAppDispatch, useAppSelector } from '@/redux/store';
import {
  fetchMessages,
  fetchConversation,
  sendMessage,
  selectConversation,
  selectSelectedConversation,
  selectCurrentConversationMessages,
  selectConversationLoading,
  selectChannels,
  selectSendingMessage,
  selectSocketConnected,
  selectUnreadMessagesCount,
  markConversationAsRead,
} from '@/redux/messageSlice';
import {
  fetchTemplates,
  selectTemplates,
  selectTemplatesLoading,
  selectTemplatesError,
  Template,
  selectTemplatesPagination,
  resetTemplates
} from '@/redux/templateSlice';
import { useSocket } from '@/hooks/useSocket';

import ConversationList from './ConversationList';
import ChatHeader from './ChatHeader';
import ChatMessages from './ChatMessages';
import MessageInput from './MessageInput';
import ChatSidebar from './ChatSidebar';
import FilterModal from './FilterModal';
import { PanelGroup, Panel, PanelResizeHandle } from 'react-resizable-panels';

const BREAKPOINTS = {
  sm: 640,
  md: 768,
  lg: 1024,
  xl: 1280,
};

interface TemplateVariable {
  index: number;
  placeholder: string;
  value: string;
}

export default function Inbox() {
  const dispatch = useAppDispatch();

  const selectedConversation = useAppSelector(selectSelectedConversation);
  const conversationMessages = useAppSelector(
    selectCurrentConversationMessages
  );
  const conversationLoading = useAppSelector(selectConversationLoading);
  const channels = useAppSelector(selectChannels);
  const sendingMessage = useAppSelector(selectSendingMessage);
  const socketConnected = useAppSelector(selectSocketConnected);
  const totalUnreadCount = useAppSelector(selectUnreadMessagesCount);
  const templates = useAppSelector(selectTemplates);
  const templatesLoading = useAppSelector(selectTemplatesLoading);
  const templatesError = useAppSelector(selectTemplatesError);
  const templatesPagination = useAppSelector(selectTemplatesPagination);
  const [windowWidth, setWindowWidth] = useState(
    typeof window !== 'undefined' ? window.innerWidth : 1024
  );
  const [isMobile, setIsMobile] = useState(false);
  const [isTablet, setIsTablet] = useState(false);
  const [activeView, setActiveView] = useState('conversations');
  const [showMobileSidebar, setShowMobileSidebar] = useState(false);
  const [showConversationList, setShowConversationList] = useState(false);
  const [sendingTemplateId, setSendingTemplateId] = useState(null);
  const [isInitialLoad, setIsInitialLoad] = useState();
  const [newMessage, setNewMessage] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [chatNote, setChatNote] = useState('');
  const [rating, setRating] = useState(0);
  const [showFilterModal, setShowFilterModal] = useState(false);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [selectedAgent, setSelectedAgent] = useState(null);
  const [currentUser, setCurrentUser] = useState(null);
  // Add these to your existing state declarations
  const [carouselCards, setCarouselCards] = useState([]);
  const [templateBodyVariables, setTemplateBodyVariables] = useState([]);
  const [isCarouselMode, setIsCarouselMode] = useState(false);
  const [showTemplateModal, setShowTemplateModal] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState<Template | null>(
    null
  );
  const [templateVariables, setTemplateVariables] = useState<
    TemplateVariable[]
  >([]);
  const [templateSearch, setTemplateSearch] = useState('');
  const [showVariableForm, setShowVariableForm] = useState(false);

  const [loadingMoreTemplates, setLoadingMoreTemplates] = useState(false);
  const selectedChannel = channels[0]?.whatsapp_no || '';

  const hasMoreTemplates = templatesPagination.hasMorePages;
  const templatePage = templatesPagination.currentPage;
  useEffect(() => {
    if (templates.length === 0 && !templatesLoading) {
      dispatch(
        fetchTemplates({
          page: 1,
          per_page: 20,
          appendMode: false,
        })
      );
    }
  }, [dispatch, templates.length, templatesLoading]);

  const loadMoreTemplates = async () => {
    if (loadingMoreTemplates || !templatesPagination.hasMorePages) return;

    console.log(
      'Loading more templates, current page:',
      templatesPagination.currentPage
    );
    console.log('Last page:', templatesPagination.lastPage);
    console.log('Has more pages:', templatesPagination.hasMorePages);

    setLoadingMoreTemplates(true);

    try {
      const nextPage = templatesPagination.currentPage + 1;

      console.log('Requesting page:', nextPage);

      const response = await dispatch(
        fetchTemplates({
          page: nextPage,
          per_page: 20,
          appendMode: true, // Append mode for pagination
        })
      ).unwrap();

      console.log('Load more response:', response);

      // Don't update local state - Redux handles this now
      console.log(
        'After loading - Current page:',
        templatesPagination.currentPage
      );
      console.log(
        'After loading - Has more pages:',
        templatesPagination.hasMorePages
      );
    } catch (error) {
      console.error('Failed to load more templates:', error);
    } finally {
      setLoadingMoreTemplates(false);
    }
  };
  useEffect(() => {
    const handleScroll = (e) => {
      const { scrollTop, scrollHeight, clientHeight } = e.target;
      const isNearBottom = scrollTop + clientHeight >= scrollHeight - 100;

      console.log('Scroll detected:', {
        scrollTop,
        scrollHeight,
        clientHeight,
        isNearBottom,
        hasMorePages: templatesPagination.hasMorePages,
        currentPage: templatesPagination.currentPage,
        lastPage: templatesPagination.lastPage,
      });

      if (
        isNearBottom &&
        templatesPagination.hasMorePages &&
        !loadingMoreTemplates
      ) {
        console.log('Loading more templates triggered');
        loadMoreTemplates();
      }
    };

    const scrollContainer = document.querySelector('[data-template-scroll]');
    if (scrollContainer && showTemplateModal && !showVariableForm) {
      scrollContainer.addEventListener('scroll', handleScroll);
      return () => scrollContainer.removeEventListener('scroll', handleScroll);
    }
  }, [
    showTemplateModal,
    showVariableForm,
    templatesPagination.hasMorePages,
    loadingMoreTemplates,
    templatesPagination.currentPage,
  ]);
  // Update your existing loadMoreTemplates function (around line ~95)

  const extractTemplateVariables = (template: Template): TemplateVariable[] => {
    const variables: TemplateVariable[] = [];

    template.components.forEach((component) => {
      if (component.text) {
        const matches = component.text.match(/\{\{(\d+)\}\}/g);
        if (matches) {
          matches.forEach((match) => {
            const index = parseInt(match.replace(/[{}]/g, ''));
            if (!variables.find((v) => v.index === index)) {
              variables.push({
                index,
                placeholder: `Variable ${index}`,
                value: '',
              });
            }
          });
        }
      }
    });

    return variables.sort((a, b) => a.index - b.index);
  };

  const handleTemplateSelect = async (template) => {
    setSelectedTemplate(template);
    
    // Check if it's a carousel template
    const isCarouselTemplate = template.components.some(c => c.type === 'CAROUSEL');
    
    if (isCarouselTemplate) {
      // Initialize carousel-specific state
      initializeCarouselData(template);
      setShowVariableForm(true); // Reuse existing variable form state for carousel UI
    } else {
      // Handle regular templates as before
      const variables = extractTemplateVariables(template);
      setTemplateVariables(variables);
  
      if (variables.length > 0) {
        setShowVariableForm(true);
      } else {
        setSendingTemplateId(template.id);
        try {
          await sendTemplateMessage(template, []);
        } catch (error) {
          console.error('Failed to send template:', error);
        } finally {
          setSendingTemplateId(null);
        }
      }
    }
  };
  
  const initializeCarouselData = (template) => {
    setIsCarouselMode(true);
    const carouselComponent = template.components.find(
      (c) => c.type === 'CAROUSEL'
    );
    const bodyComponent = template.components.find((c) => c.type === 'BODY');

    // Initialize template body variables
    const bodyVars = [];
    if (bodyComponent?.text) {
      const matches = bodyComponent.text.match(/\{\{(\d+)\}\}/g);
      if (matches) {
        matches.forEach((match) => {
          const index = parseInt(match.replace(/[{}]/g, ''));
          bodyVars.push({
            index,
            placeholder: `Template Variable ${index}`,
            value: '',
          });
        });
      }
    }
    setTemplateBodyVariables(bodyVars);

    // Initialize carousel cards
    if (carouselComponent?.cards) {
      const initializedCards = carouselComponent.cards.map(
        (card, cardIndex) => {
          const cardData = {
            cardIndex,
            header: {
              type: 'IMAGE',
              mediaUrl:
                card.components?.find((c) => c.type === 'HEADER')?.example
                  ?.header_handle?.[0] || '',
              assetId:
                card.components?.find((c) => c.type === 'HEADER')?.example
                  ?.header_handle?.[0] || '',
            },
            body: {
              text: card.components?.find((c) => c.type === 'BODY')?.text || '',
              variables: [],
            },
            buttons:
              card.components
                ?.find((c) => c.type === 'BUTTONS')
                ?.buttons?.map((button, btnIndex) => ({
                  type: button.type,
                  text: button.text,
                  url: button.url || '',
                  phoneNumber: button.phone_number || '',
                  payload:
                    button.payload || `CARD_${cardIndex}_BTN_${btnIndex}`,
                  index: btnIndex,
                })) || [],
          };

          // Extract card body variables
          const bodyText = cardData.body.text;
          const matches = bodyText.match(/\{\{(\d+)\}\}/g);
          if (matches) {
            matches.forEach((match) => {
              const index = parseInt(match.replace(/[{}]/g, ''));
              cardData.body.variables.push({
                index,
                placeholder: `Card ${cardIndex + 1} Variable ${index}`,
                value: '',
              });
            });
          }

          return cardData;
        }
      );

      setCarouselCards(initializedCards);
    }
  };

  const handleCardImageUrlChange = (cardIndex, url) => {
    setCarouselCards((prev) =>
      prev.map((card, index) =>
        index === cardIndex
          ? { ...card, header: { ...card.header, mediaUrl: url, assetId: url } }
          : card
      )
    );
  };

  const handleCardVariableChange = (cardIndex, variableIndex, value) => {
    setCarouselCards((prev) =>
      prev.map((card, index) => {
        if (index === cardIndex) {
          const updatedVariables = card.body.variables.map((variable) =>
            variable.index === variableIndex ? { ...variable, value } : variable
          );
          return {
            ...card,
            body: { ...card.body, variables: updatedVariables },
          };
        }
        return card;
      })
    );
  };

  const handleTemplateBodyVariableChange = (variableIndex, value) => {
    setTemplateBodyVariables((prev) =>
      prev.map((variable) =>
        variable.index === variableIndex ? { ...variable, value } : variable
      )
    );
  };

  const sendCarouselTemplate = async () => {
    setSendingTemplateId(selectedTemplate.id);

    try {
      const allVariables = [
        ...templateBodyVariables,
        ...carouselCards.flatMap((card) => card.body.variables),
      ].sort((a, b) => a.index - b.index);

      const variableValues = allVariables.map((v) => v.value);

      const templatePayload = {
        message: `Carousel Template: ${selectedTemplate.name}`,
        recipient_mobile: selectedConversation.contact_number,
        recipient_name: selectedConversation.contact_name,
        template_id: selectedTemplate.id,
        reaction: '',
        isReply: false,
        media_type: 'carousel',
        media_url: carouselCards[0]?.header?.mediaUrl || '',
        filename: '',
        caption: '',
        channel: channels[0]?.whatsapp_no || '',
        variables: variableValues.join(','),
        is_carousel: true,
        carousel_data: {
          cards: carouselCards,
          body_variables: templateBodyVariables,
          total_cards: carouselCards.length,
        },
      };

      await dispatch(sendMessage(templatePayload)).unwrap();

      // Reset state
      setSelectedTemplate(null);
      setTemplateVariables([]);
      setCarouselCards([]);
      setTemplateBodyVariables([]);
      setIsCarouselMode(false);
      setShowVariableForm(false);
      setShowTemplateModal(false);

      // Refresh conversation
      if (selectedChannel) {
        await dispatch(
          fetchConversation({
            contactNumber: selectedConversation.contact_number,
            selectedChannel: selectedChannel,
            page: 1,
          })
        );
      }
    } catch (error) {
      console.error('Failed to send carousel template:', error);
      alert('Failed to send carousel template: ' + error.message);
    } finally {
      setSendingTemplateId(null);
    }
  };
    

  const sendTemplateMessage = async (template, variables) => {
    if (!selectedConversation) return;

    try {
      const variableValues = variables
        .sort((a, b) => a.index - b.index)
        .map((v) => v.value);

      const variablesPayload =
        variableValues.length === 1
          ? variableValues[0]
          : variableValues.join(',');

      const generateTemplatePreview = (template, variables) => {
        const messageParts = [];

        // Process all components in order including buttons
        template.components.forEach((component) => {
          // Process text components (HEADER, BODY, FOOTER)
          if (component.text) {
            let componentText = component.text;

            // Replace variables in this component
            variables.forEach((variable) => {
              const placeholder = `{{${variable.index}}}`;
              componentText = componentText.replace(
                new RegExp(placeholder.replace(/[{}]/g, '\\$&'), 'g'),
                variable.value
              );
            });

            messageParts.push(componentText);
          }

          // Process button components
          if (component.type === 'BUTTONS' && component.buttons) {
            const buttonTexts = component.buttons.map((button) => {
              if (button.type === 'QUICK_REPLY') {
                return `📱 ${button.text}`;
              } else if (button.type === 'URL') {
                return `🔗 ${button.text}`;
              } else if (button.type === 'PHONE_NUMBER') {
                return `📞 ${button.text}`;
              }
              return button.text;
            });

            if (buttonTexts.length > 0) {
              messageParts.push('Buttons:\n' + buttonTexts.join('\n'));
            }
          }
        });

        // Join all parts with double line breaks for proper formatting
        const fullMessage = messageParts.join('\n\n');

        // Fallback if no text components found
        if (!fullMessage.trim()) {
          return `Template: ${template.name}`;
        }

        return fullMessage;
      };

      const templatePreview = generateTemplatePreview(template, variables);

      const hasMedia = template.components.some(
        (component) =>
          component.format === 'IMAGE' ||
          component.format === 'VIDEO' ||
          component.format === 'DOCUMENT' ||
          component.image_url
      );

      const mediaComponent = template.components.find(
        (component) => component.image_url || component.format
      );

      const getDynamicCountryId = () => {
        if (channels[0]?.country_id) {
          return channels[0].country_id;
        }

        if (currentUser?.country_id) {
          return currentUser.country_id;
        }

        if (selectedConversation?.country_id) {
          return selectedConversation.country_id;
        }

        const phoneNumber = selectedConversation?.contact_number;
        if (phoneNumber) {
          if (phoneNumber.startsWith('91') || phoneNumber.startsWith('+91')) {
            return 98;
          }

          if (phoneNumber.startsWith('1') || phoneNumber.startsWith('+1')) {
            return 1;
          }

          if (phoneNumber.startsWith('44') || phoneNumber.startsWith('+44')) {
            return 44;
          }
        }

        return 98;
      };

      const templatePayload = {
        message: templatePreview,
        recipient_mobile: selectedConversation.contact_number,
        recipient_name: selectedConversation.contact_name,
        template_id: template.id,
        reaction: '',
        isReply: false,
        media_type: hasMedia ? mediaComponent?.format || 'IMAGE' : 'text',
        media_url: mediaComponent?.image_url || '',
        filename: '',
        caption: hasMedia ? templatePreview : '',
        channel: channels[0]?.whatsapp_no || '',
        variables: variablesPayload,
      };

      console.log('Sending template with payload:', templatePayload);

      await dispatch(sendMessage(templatePayload)).unwrap();

      setSelectedTemplate(null);
      setTemplateVariables([]);
      setShowVariableForm(false);
      setShowTemplateModal(false);

      if (selectedChannel) {
        await dispatch(
          fetchConversation({
            contactNumber: selectedConversation.contact_number,
            selectedChannel: selectedChannel,
            page: 1,
          })
        );
      }
    } catch (error) {
      console.error('Failed to send template message:', error);

      if (error.response) {
        console.error('Response error:', error.response.data);
        alert(
          `Failed to send template: ${
            error.response.data.message || error.message
          }`
        );
      } else if (error.request) {
        console.error('Request error:', error.request);
        alert('Network error: Please check your connection and try again.');
      } else {
        console.error('Error:', error.message);
        alert(`Error: ${error.message}`);
      }
      throw error;
    }
  };

  const handleVariableChange = (index: number, value: string) => {
    setTemplateVariables((prev) =>
      prev.map((v) => (v.index === index ? { ...v, value } : v))
    );
  };

  const handleSendTemplate = () => {
    if (!selectedTemplate) return;

    if (isCarouselMode) {
      // Validate carousel data
      const hasEmptyBodyVars = templateBodyVariables.some(
        (v) => !v.value.trim()
      );
      if (hasEmptyBodyVars) {
        alert('Please fill all template body variables.');
        return;
      }

      for (let i = 0; i < carouselCards.length; i++) {
        const card = carouselCards[i];
        if (!card.header.mediaUrl) {
          alert(`Please add image for Card ${i + 1}`);
          return;
        }
        const hasEmptyCardVars = card.body.variables.some(
          (v) => !v.value.trim()
        );
        if (hasEmptyCardVars) {
          alert(`Please fill all variables for Card ${i + 1}`);
          return;
        }
      }

      // Send carousel template
      sendCarouselTemplate();
    } else {
      // Regular template logic
      const hasEmptyVariables = templateVariables.some((v) => !v.value.trim());
      if (hasEmptyVariables) {
        alert('Please fill in all template variables.');
        return;
      }
      sendTemplateMessage(selectedTemplate, templateVariables);
    }
  };

  const filteredTemplates = templates.filter(
    (template) =>
      template.name.toLowerCase().includes(templateSearch.toLowerCase()) ||
      template.category.toLowerCase().includes(templateSearch.toLowerCase())
  );

  const getTemplatePreview = (template: Template): string => {
    const textComponent = template.components.find((c) => c.text);
    if (!textComponent?.text) return 'No preview available';

    let preview = textComponent.text;
    preview = preview.replace(/\{\{(\d+)\}\}/g, '[Variable $1]');
    return preview.length > 100 ? preview.substring(0, 100) + '...' : preview;
  };

  useEffect(() => {
    const handleResize = () => {
      const width = window.innerWidth;
      setWindowWidth(width);
      setIsMobile(width < BREAKPOINTS.md);
      setIsTablet(width >= BREAKPOINTS.md && width < BREAKPOINTS.lg);

      if (width >= BREAKPOINTS.lg) {
        setActiveView('conversations');
        setShowMobileSidebar(false);
        setShowConversationList(false);
      } else if (width < BREAKPOINTS.md) {
        if (!selectedConversation) {
          setActiveView('conversations');
        }
      }
    };

    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [selectedConversation]);

  useEffect(() => {
    const getCurrentUser = async () => {
      try {
        const userData =
          localStorage.getItem('currentUser') ||
          sessionStorage.getItem('currentUser');
        if (userData) {
          const user = JSON.parse(userData);
          setCurrentUser(user);
        }
      } catch (error) {
        console.error('Failed to get current user:', error);
      }
    };
    getCurrentUser();
  }, []);

  const { isConnected, sendTyping, updatePresence } = useSocket(currentUser);

  useEffect(() => {
    if (currentUser && socketConnected) {
      updatePresence('online');
    }
  }, [currentUser, socketConnected, updatePresence]);

  useEffect(() => {
    if (selectedConversation && selectedChannel) {
      setIsInitialLoad(true);
      dispatch(markConversationAsRead(selectedConversation.contact_number));
      dispatch(
        fetchConversation({
          contactNumber: selectedConversation.contact_number,
          selectedChannel: selectedChannel,
          page: 1,
        })
      );
    }
  }, [selectedConversation, selectedChannel, dispatch]);

  useEffect(() => {
    dispatch(fetchMessages());
  }, [dispatch]);

  const formattedMessages = conversationMessages.map((msg) => ({
    id: msg.id.toString(),
    text: msg.text,
    sender: msg.type === 'sent' ? 'user' : 'contact',
    timestamp: new Date(msg.created_at).toLocaleString('en-GB', {
      day: '2-digit',
      month: '2-digit',
      year: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    }),
    status: msg.status,
    messageType: msg.method,
    isMedia: msg.is_media === '1',
    caption: msg.caption,
    media_url: msg.media_url,
    media_type: msg.media_type,
    filename: msg.filename,
    isTemplate: !!(msg.template_id || msg.method === 'template'),
    template_data: msg.template_data,
    buttons: undefined,
  }));

  const formattedSelectedConversation = selectedConversation
    ? {
        id: selectedConversation.id.toString(),
        name: selectedConversation.contact_name,
        phone: selectedConversation.contact_number,
        avatar: selectedConversation.contact_name.charAt(0).toUpperCase(),
        isOnline: selectedConversation.isActive,
        isTyping: selectedConversation.isTyping || false,
        messages: formattedMessages,
      }
    : null;

  useEffect(() => {
    setNewMessage('');
  }, [selectedConversation?.contact_number]);
  const handleSelectConversation = (conversation) => {
    setIsInitialLoad(true);
    handleTypingChange(false);

    setNewMessage('');

    if (isMobile) {
      setActiveView('chat');
      setShowConversationList(false);
    }
  };

  const handleSendMessage = async () => {
    if (!newMessage.trim() || !selectedConversation || sendingMessage) return;

    const messageToSend = newMessage.trim();
    setNewMessage('');
    setIsInitialLoad(false);

    try {
      await dispatch(
        sendMessage({
          message: messageToSend,
          recipient_mobile: selectedConversation.contact_number,
          recipient_name: selectedConversation.contact_name,
          template_id: null,
          reaction: '',
          isReply: false,
          media_type: 'text',
          media_url: '',
          filename: '',
          caption: '',
          channel: selectedChannel,
        })
      ).unwrap();

      if (selectedChannel) {
        dispatch(
          fetchConversation({
            contactNumber: selectedConversation.contact_number,
            selectedChannel: selectedChannel,
            page: 1,
          })
        );
      }
    } catch (error) {
      console.error('Failed to send message:', error);
      setNewMessage(messageToSend);
    }
  };

  const handleTypingChange = (isTyping) => {
    if (selectedConversation) {
      sendTyping(isTyping);
    }
  };

  const handleMessageChange = (value) => {
    setNewMessage(value);
    if (value.trim() && !newMessage.trim()) {
      handleTypingChange(true);
    }
    if (!value.trim() && newMessage.trim()) {
      handleTypingChange(false);
    }
  };

  const handleInputBlur = () => {
    handleTypingChange(false);
  };

  const handleBackToConversations = () => {
    setActiveView('conversations');
    setShowConversationList(false);
  };

  const handleShowSidebar = () => {
    if (isMobile) {
      setShowMobileSidebar(true);
    } else {
      setActiveView('sidebar');
    }
  };

  const handleCloseSidebar = () => {
    setShowMobileSidebar(false);
  };



  const handleOpenTemplateModal = () => {
    setShowTemplateModal(true);
    setTemplatePage(1);
    setHasMoreTemplates(true);
    setTemplateSearch('');

    dispatch(
      fetchTemplates({
        page: 1,
        per_page: 20,
        appendMode: false,
      })
    );
  };

  useEffect(() => {
    const baseTitle = 'Inbox - ChatApp';
    if (totalUnreadCount > 0) {
      document.title = `(${totalUnreadCount}) ${baseTitle}`;
    } else {
      document.title = baseTitle;
    }
  }, [totalUnreadCount]);

  const MobileNavBar = () => (
    <div className="lg:hidden bg-white border-b border-border px-4 py-3 flex items-center justify-between">
      {activeView === 'chat' && selectedConversation ? (
        <>
          <Button
            variant="ghost"
            size="sm"
            onClick={handleBackToConversations}
            className="p-2"
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div className="flex-1 mx-3">
            <h2 className="font-semibold text-foreground truncate">
              {formattedSelectedConversation?.name}
            </h2>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={handleShowSidebar}
            className="p-2"
          >
            <Info className="w-5 h-5" />
          </Button>
        </>
      ) : (
        <>
          <div className="flex items-center space-x-3">
            <h1 className="text-xl font-semibold text-foreground">Chats</h1>
            {totalUnreadCount > 0 && (
              <div className="bg-primary text-primary-foreground text-xs rounded-full px-2 py-1 min-w-[20px] text-center">
                {totalUnreadCount > 99 ? '99+' : totalUnreadCount}
              </div>
            )}
          </div>
          <div className="flex items-center space-x-2">
            <div
              className={`w-2 h-2 rounded-full ${
                isConnected ? 'bg-green-500' : 'bg-red-500'
              }`}
            />
            <Button variant="ghost" size="sm" className="p-2">
              <Settings className="w-5 h-5" />
            </Button>
          </div>
        </>
      )}
    </div>
  );

  return (
    <div className="h-[92vh] flex flex-col overflow-hidden">
      <MobileNavBar />

      <div className="flex-1 flex min-h-0 overflow-hidden">
        {windowWidth >= BREAKPOINTS.lg && (
          <PanelGroup direction="horizontal" className="flex-1">
            <Panel
              defaultSize={25}
              minSize={20}
              maxSize={35}
              className="bg-card border-r border-border"
            >
              <ConversationList
                onSelectConversation={handleSelectConversation}
                currentUser={currentUser}
              />
            </Panel>

            <PanelResizeHandle className="w-2 bg-border hover:bg-primary/20 transition-colors" />

            <Panel
              defaultSize={selectedConversation ? 50 : 75}
              minSize={40}
              className="flex flex-col min-w-0"
            >
              {selectedConversation ? (
                <>
                  <div className="flex-shrink-0 border-b border-border bg-white">
                    <ChatHeader
                      selectedConversation={formattedSelectedConversation}
                      showFilterModal={showFilterModal}
                      onToggleFilter={() =>
                        setShowFilterModal(!showFilterModal)
                      }
                      selectedAgent={selectedAgent}
                      onAgentChange={setSelectedAgent}
                      socketConnected={socketConnected}
                    />
                  </div>

                  <div className="flex-1 bg-muted/30 overflow-hidden">
                    <ChatMessages
                      messages={formattedMessages}
                      isInitialLoad={isInitialLoad}
                      isLoading={conversationLoading}
                      currentUser={currentUser}
                      selectedConversation={formattedSelectedConversation}
                    />
                  </div>

                  <div className="flex-shrink-0 bg-white border-t border-border">
                    <MessageInput
                      key={selectedConversation?.contact_number}
                      newMessage={newMessage}
                      onMessageChange={handleMessageChange}
                      onSendMessage={handleSendMessage}
                      onInputBlur={handleInputBlur}
                      isSending={sendingMessage}
                      onOpenTemplateModal={handleOpenTemplateModal}
                      onFileSelect={(files) =>
                        console.log('Files selected:', files)
                      }
                      placeholder={
                        formattedSelectedConversation?.isTyping
                          ? `${formattedSelectedConversation.name} is typing...`
                          : `Message ${
                              formattedSelectedConversation?.name || ''
                            }...`
                      }
                      disabled={!socketConnected}
                    />
                  </div>
                </>
              ) : (
                <WelcomeScreen
                  isConnected={isConnected}
                  totalUnreadCount={totalUnreadCount}
                  socketConnected={socketConnected}
                />
              )}
            </Panel>

            {selectedConversation && (
              <>
                <PanelResizeHandle className="w-2 bg-border hover:bg-primary/20 transition-colors" />
                <Panel
                  defaultSize={25}
                  minSize={20}
                  maxSize={35}
                  className="bg-muted/30 border-l border-border"
                >
                  <ChatSidebar
                    selectedConversation={formattedSelectedConversation}
                    chatNote={chatNote}
                    onChatNoteChange={setChatNote}
                    rating={rating}
                    onRatingChange={setRating}
                  />
                </Panel>
              </>
            )}
          </PanelGroup>
        )}

        {isTablet && (
          <>
            {showConversationList && (
              <div className="fixed inset-0 z-50 lg:hidden">
                <div
                  className="absolute inset-0 bg-black/50"
                  onClick={() => setShowConversationList(false)}
                />
                <div className="absolute left-0 top-0 h-full w-80 bg-card border-r border-border shadow-xl">
                  <div className="flex items-center justify-between p-4 border-b border-border">
                    <h2 className="text-lg font-semibold text-foreground">
                      Conversations
                    </h2>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setShowConversationList(false)}
                      className="p-2"
                    >
                      <X className="w-5 h-5" />
                    </Button>
                  </div>
                  <ConversationList
                    onSelectConversation={handleSelectConversation}
                    currentUser={currentUser}
                  />
                </div>
              </div>
            )}

            <div className="flex-1 flex flex-col min-w-0 h-full">
              {selectedConversation ? (
                <>
                  <div className="flex-1 bg-muted/30 overflow-hidden">
                    <ChatMessages
                      messages={formattedMessages}
                      isInitialLoad={isInitialLoad}
                      isLoading={conversationLoading}
                      currentUser={currentUser}
                      selectedConversation={formattedSelectedConversation}
                    />
                  </div>

                  <div className="flex-shrink-0 bg-white border-t border-border">
                    <MessageInput
                      key={selectedConversation?.contact_number}
                      newMessage={newMessage}
                      onMessageChange={handleMessageChange}
                      onSendMessage={handleSendMessage}
                      onInputBlur={handleInputBlur}
                      isSending={sendingMessage}
                      onOpenTemplateModal={handleOpenTemplateModal}
                      onFileSelect={(files) =>
                        console.log('Files selected:', files)
                      }
                      placeholder={
                        formattedSelectedConversation?.isTyping
                          ? `${formattedSelectedConversation.name} is typing...`
                          : `Message ${
                              formattedSelectedConversation?.name || ''
                            }...`
                      }
                      disabled={!socketConnected}
                    />
                  </div>
                </>
              ) : (
                <WelcomeScreen
                  isConnected={isConnected}
                  totalUnreadCount={totalUnreadCount}
                  socketConnected={socketConnected}
                />
              )}
            </div>
          </>
        )}

        {isMobile && (
          <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
            {activeView === 'conversations' && (
              <ConversationList
                onSelectConversation={handleSelectConversation}
                currentUser={currentUser}
              />
            )}

            {activeView === 'chat' && selectedConversation && (
              <div className="flex-1 flex flex-col min-w-0 h-full">
                <div className="flex-1 bg-muted/30 overflow-hidden">
                  <ChatMessages
                    messages={formattedMessages}
                    isInitialLoad={isInitialLoad}
                    isLoading={conversationLoading}
                    currentUser={currentUser}
                    selectedConversation={formattedSelectedConversation}
                  />
                </div>

                <div className="flex-shrink-0 bg-white border-t border-border">
                  <MessageInput
                    key={selectedConversation?.contact_number}
                    newMessage={newMessage}
                    onMessageChange={handleMessageChange}
                    onSendMessage={handleSendMessage}
                    onInputBlur={handleInputBlur}
                    isSending={sendingMessage}
                    onOpenTemplateModal={handleOpenTemplateModal}
                    placeholder={
                      formattedSelectedConversation?.isTyping
                        ? `${formattedSelectedConversation.name} is typing...`
                        : `Message ${
                            formattedSelectedConversation?.name || ''
                          }...`
                    }
                    disabled={!socketConnected}
                  />
                </div>
              </div>
            )}

            {!selectedConversation && activeView !== 'conversations' && (
              <WelcomeScreen
                isConnected={isConnected}
                totalUnreadCount={totalUnreadCount}
                socketConnected={socketConnected}
              />
            )}
          </div>
        )}
      </div>

      {showMobileSidebar && selectedConversation && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 bg-black/50"
            onClick={handleCloseSidebar}
          />
          <div className="absolute right-0 top-0 h-full w-full max-w-sm bg-card shadow-xl">
            <div className="flex items-center justify-between p-4 border-b border-border">
              <h2 className="text-lg font-semibold text-foreground">
                Chat Info
              </h2>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleCloseSidebar}
                className="p-2"
              >
                <X className="w-5 h-5" />
              </Button>
            </div>
            <ChatSidebar
              selectedConversation={formattedSelectedConversation}
              chatNote={chatNote}
              onChatNoteChange={setChatNote}
              rating={rating}
              onRatingChange={setRating}
            />
          </div>
        </div>
      )}

      {showTemplateModal && (
        <div
          className="fixed inset-0 z-[1000] bg-black/50 "
          onClick={() => setShowTemplateModal(false)}
        >
          <div
            className="absolute inset-4 md:inset-8 lg:inset-16 bg-card rounded-xl shadow-2xl border border-border flex flex-col max-w-4xl mx-auto"
            onClick={(e) => e.stopPropagation()}
          >
            {!showVariableForm ? (
              <>
                {/* Header */}
                <div className="p-6 border-b border-border bg-muted/50 rounded-t-xl shrink-0">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h3 className="text-2xl font-bold text-foreground">
                        Template Library
                      </h3>
                      <p className="text-sm text-muted-foreground mt-1">
                        Choose from available templates
                      </p>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setShowTemplateModal(false)}
                      className="w-10 h-10 p-0 text-muted-foreground hover:text-foreground hover:bg-accent rounded-full"
                      disabled={!!sendingTemplateId}
                    >
                      <X className="w-5 h-5" />
                    </Button>
                  </div>

                
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-5 h-5" />
                    <Input
                      placeholder="Search templates by name or category..."
                      value={templateSearch}
                      onChange={(e) => setTemplateSearch(e.target.value)}
                      className="pl-12 h-12 text-base border-border focus:border-primary focus:ring-2 focus:ring-primary/20"
                      disabled={!!sendingTemplateId}
                    />
                  </div>
                </div>

                {/* Content */}
                <div
                  className="flex-1 overflow-y-auto scrollbar-thin scrollbar-thumb-muted-foreground/20 scrollbar-track-transparent"
                  data-template-scroll // Add this data attribute for scroll detection
                >
                  {templatesLoading && templates.length === 0 ? (
                    <div className="flex items-center justify-center h-full">
                      <div className="text-center">
                        <Loader2 className="w-12 h-12 animate-spin mx-auto mb-4 text-primary" />
                        <h4 className="text-lg font-semibold text-foreground mb-2">
                          Loading Templates
                        </h4>
                        <p className="text-muted-foreground">
                          Fetching available templates...
                        </p>
                      </div>
                    </div>
                  ) : templatesError ? (
                    <div className="flex items-center justify-center h-full">
                      <div className="text-center px-6">
                        <AlertCircle className="w-16 h-16 mx-auto mb-4 text-destructive" />
                        <h4 className="text-xl font-semibold text-destructive mb-3">
                          Failed to Load Templates
                        </h4>
                        <p className="text-muted-foreground mb-6 max-w-md">
                          There was an error loading the templates. Please try
                          again.
                        </p>
                        <Button
                          variant="outline"
                          onClick={() => {
                            setTemplatePage(1);
                            setHasMoreTemplates(true);
                            dispatch(fetchTemplates({ page: 1, per_page: 20 }));
                          }}
                          className="px-6 py-3"
                        >
                          <RotateCcw className="w-4 h-4 mr-2" />
                          Retry
                        </Button>
                      </div>
                    </div>
                  ) : filteredTemplates.length === 0 ? (
                    <div className="flex items-center justify-center h-full">
                      <div className="text-center px-6">
                        <MessageSquare className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
                        <h4 className="text-xl font-semibold text-foreground mb-3">
                          No Templates Found
                        </h4>
                        <p className="text-muted-foreground mb-6 max-w-md">
                          {templateSearch
                            ? `No templates match "${templateSearch}". Try different search terms.`
                            : 'No templates available at the moment.'}
                        </p>
                      </div>
                    </div>
                  ) : (
                    <div className="p-6">
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {filteredTemplates.map((template) => {
                          const isLoading = sendingTemplateId === template.id;
                          const hasVariables =
                            extractTemplateVariables(template).length > 0;

                          return (
                            <div
                              key={template.id}
                              onClick={() =>
                                !sendingTemplateId &&
                                handleTemplateSelect(template)
                              }
                              className={`p-4 border border-border rounded-lg transition-all duration-200 min-h-[140px] ${
                                isLoading
                                  ? 'cursor-not-allowed bg-muted/50 border-primary/50'
                                  : 'hover:border-primary hover:bg-accent/50 cursor-pointer hover:shadow-sm'
                              } group`}
                            >
                   
                              {isLoading ? (
                                <div className="flex items-center justify-center h-full py-8">
                                  <div className="text-center">
                                    <Loader2 className="w-8 h-8 animate-spin mx-auto mb-3 text-primary" />
                                    <h4 className="text-sm font-semibold text-foreground mb-1">
                                      Sending Template
                                    </h4>
                                    <p className="text-xs text-muted-foreground">
                                      Please wait...
                                    </p>
                                  </div>
                                </div>
                              ) : (
                                <>
                                  <div className="flex items-start justify-between mb-3">
                                    <h4 className="font-semibold text-foreground text-sm truncate pr-2 group-hover:text-primary">
                                      {template.name}
                                    </h4>
                                    <div className="flex items-center gap-2 shrink-0">
                                      {template.components.some(
                                        (c) => c.type === 'CAROUSEL'
                                      ) && (
                                        <span className="px-2 py-1 text-xs font-medium rounded-full bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400">
                                          Carousel
                                        </span>
                                      )}
                                      {hasVariables && (
                                        <span className="px-2 py-1 text-xs font-medium rounded-full bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400">
                                          Variables
                                        </span>
                                      )}
                                      <span
                                        className={`px-2.5 py-1 text-xs font-medium rounded-full ${
                                          template.status === 'APPROVED'
                                            ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400'
                                            : template.status === 'PENDING'
                                            ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400'
                                            : 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400'
                                        }`}
                                      >
                                        {template.status}
                                      </span>
                                    </div>
                                  </div>

                                  <p className="text-xs text-muted-foreground mb-3 font-medium">
                                    Category: {template.category}
                                  </p>

                                  <p className="text-xs text-muted-foreground leading-relaxed">
                                    {getTemplatePreview(template)}
                                  </p>

                                  {!hasVariables && (
                                    <div className="mt-3 text-xs text-primary font-medium opacity-0 group-hover:opacity-100 transition-opacity">
                                      Click to send instantly
                                    </div>
                                  )}
                                </>
                              )}
                            </div>
                          );
                        })}
                      </div>

                      {/* Loading more indicator */}
                      {loadingMoreTemplates && (
                        <div className="flex items-center justify-center py-6">
                          <div className="text-center">
                            <Loader2 className="w-6 h-6 animate-spin mx-auto mb-2 text-primary" />
                            <p className="text-sm text-muted-foreground">
                              Loading more templates...
                            </p>
                          </div>
                        </div>
                      )}

                      {/* Template count and pagination info */}
                      {filteredTemplates.length > 0 && (
                        <div className="text-center py-4 mt-6 border-t border-border">
                          <p className="text-sm text-muted-foreground">
                            Showing {filteredTemplates.length} of{' '}
                            {templates.length} templates
                            {hasMoreTemplates && ' (scroll down to load more)'}
                          </p>
                        </div>
                      )}

                      {/* End of results indicator */}
                      {!hasMoreTemplates &&
                        templates.length > 0 &&
                        !loadingMoreTemplates && (
                          <div className="text-center py-4">
                            <p className="text-xs text-muted-foreground">
                              All templates loaded ({templates.length} total)
                            </p>
                          </div>
                        )}
                    </div>
                  )}
                </div>
              </>
            ) : (
              /* Variable form - existing code */
              <>
                <div className="p-4 border-b border-border bg-muted/50 rounded-t-xl shrink-0">
                  <div className="flex items-center gap-3">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        if (isCarouselMode) {
                          setShowVariableForm(false);
                          setIsCarouselMode(false);
                          setCarouselCards([]);
                          setTemplateBodyVariables([]);
                        } else {
                          setShowVariableForm(false);
                        }
                      }}
                      className="w-8 h-8 p-0 text-primary hover:text-primary/80 hover:bg-primary/10 rounded-full"
                    >
                      <ArrowLeft className="w-4 h-4" />
                    </Button>
                    <div className="flex-1 min-w-0">
                      <h3 className="text-lg font-semibold text-foreground">
                        {isCarouselMode
                          ? 'Edit Carousel Template'
                          : 'Fill Variables'}
                      </h3>
                      <p className="text-xs text-muted-foreground truncate">
                        {selectedTemplate?.name}
                      </p>
                    </div>
                    {isCarouselMode && (
                      <div className="px-3 py-1 bg-purple-100 text-purple-800 text-xs font-medium rounded-full">
                        Carousel
                      </div>
                    )}
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        setShowTemplateModal(false);
                        setShowVariableForm(false);
                        setSelectedTemplate(null);
                        setTemplateVariables([]);
                        setIsCarouselMode(false);
                      }}
                      className="w-8 h-8 p-0 text-muted-foreground hover:text-foreground hover:bg-accent rounded-full"
                    >
                      <X className="w-4 h-4" />
                    </Button>
                  </div>
                </div>

                <div className="flex-1 overflow-y-auto scrollbar-thin scrollbar-thumb-muted-foreground/20 scrollbar-track-transparent">
                  <div className="p-4">
                    {isCarouselMode ? (
                      <>
                        {/* Template Body Variables */}
                        {templateBodyVariables.length > 0 && (
                          <div className="mb-6 p-4 bg-yellow-50 rounded-lg border border-yellow-200">
                            <h4 className="font-semibold text-yellow-900 mb-3">
                              Template Variables
                            </h4>
                            <div className="space-y-3">
                              {templateBodyVariables.map((variable) => (
                                <div key={variable.index}>
                                  <label className="block text-sm font-medium text-yellow-800 mb-1">
                                    {variable.placeholder}{' '}
                                    <span className="text-red-600">*</span>
                                  </label>
                                  <Input
                                    value={variable.value}
                                    onChange={(e) =>
                                      handleTemplateBodyVariableChange(
                                        variable.index,
                                        e.target.value
                                      )
                                    }
                                    placeholder={`Enter value for {{${variable.index}}}`}
                                    className="border-yellow-300 focus:border-yellow-500"
                                  />
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Carousel Cards */}
                        <div className="space-y-6">
                          <h4 className="font-semibold text-foreground">
                            Carousel Cards ({carouselCards.length})
                          </h4>

                          {carouselCards.map((card, cardIndex) => (
                            <div
                              key={cardIndex}
                              className="p-4 border border-border rounded-lg bg-white"
                            >
                              <h5 className="font-semibold text-foreground mb-4">
                                Card {cardIndex + 1}
                              </h5>

                              {/* Image URL Input */}
                              <div className="mb-4">
                                <label className="block text-sm font-medium text-foreground mb-2">
                                  Card Image URL{' '}
                                  <span className="text-red-600">*</span>
                                </label>
                                <Input
                                  type="url"
                                  value={card.header.mediaUrl}
                                  onChange={(e) =>
                                    handleCardImageUrlChange(
                                      cardIndex,
                                      e.target.value
                                    )
                                  }
                                  placeholder="Enter image URL"
                                  className="w-full"
                                />
                                {card.header.mediaUrl && (
                                  <div className="mt-2">
                                    <img
                                      src={card.header.mediaUrl}
                                      alt={`Card ${cardIndex + 1}`}
                                      className="w-20 h-20 object-cover rounded border"
                                      onError={(e) => {
                                        e.target.style.display = 'none';
                                      }}
                                    />
                                  </div>
                                )}
                              </div>

                              {/* Card Variables */}
                              {card.body.variables.length > 0 && (
                                <div className="mb-4">
                                  <label className="block text-sm font-medium text-foreground mb-2">
                                    Card Variables
                                  </label>
                                  <div className="space-y-2">
                                    {card.body.variables.map((variable) => (
                                      <Input
                                        key={variable.index}
                                        value={variable.value}
                                        onChange={(e) =>
                                          handleCardVariableChange(
                                            cardIndex,
                                            variable.index,
                                            e.target.value
                                          )
                                        }
                                        placeholder={variable.placeholder}
                                        className="w-full"
                                      />
                                    ))}
                                  </div>
                                </div>
                              )}

                              {/* Card Buttons Display */}
                              {card.buttons.length > 0 && (
                                <div>
                                  <label className="block text-sm font-medium text-foreground mb-2">
                                    Buttons
                                  </label>
                                  <div className="space-y-1">
                                    {card.buttons.map((button, buttonIndex) => (
                                      <div
                                        key={buttonIndex}
                                        className="flex items-center gap-2 p-2 bg-gray-50 rounded text-sm"
                                      >
                                        <span className="min-w-0 flex-shrink-0">
                                          {button.type === 'URL'
                                            ? '🔗'
                                            : button.type === 'QUICK_REPLY'
                                            ? '📱'
                                            : '📞'}{' '}
                                          {button.text}
                                        </span>
                                        {button.url && (
                                          <span className="text-gray-500 text-xs truncate">
                                            ({button.url})
                                          </span>
                                        )}
                                      </div>
                                    ))}
                                  </div>
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      </>
                    ) : (
                      /* Regular template variables */
                      <div className="space-y-4">
                        {templateVariables.map((variable) => (
                          <div key={variable.index} className="space-y-2">
                            <label className="block text-sm font-medium text-foreground">
                              Variable {variable.index}{' '}
                              <span className="text-destructive">*</span>
                            </label>
                            <Input
                              placeholder={`Enter value for {{${variable.index}}}`}
                              value={variable.value}
                              onChange={(e) =>
                                handleVariableChange(
                                  variable.index,
                                  e.target.value
                                )
                              }
                              className="w-full h-9 text-sm border-border focus:border-primary focus:ring-1 focus:ring-primary/20"
                            />
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                <div className="p-4 border-t border-border bg-muted/30 rounded-b-xl shrink-0">
                  <div className="flex gap-3">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        if (isCarouselMode) {
                          setShowVariableForm(false);
                          setIsCarouselMode(false);
                          setCarouselCards([]);
                          setTemplateBodyVariables([]);
                        } else {
                          setShowVariableForm(false);
                        }
                      }}
                      className="flex-1 h-9 text-sm border-border hover:bg-accent"
                    >
                      <ArrowLeft className="w-4 h-4 mr-2" />
                      Back
                    </Button>
                    <Button
                      onClick={handleSendTemplate}
                      disabled={sendingMessage}
                      size="sm"
                      className="flex-1 h-9 text-sm bg-primary hover:bg-primary/90 text-primary-foreground disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {sendingMessage ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin mr-2" />
                          Sending...
                        </>
                      ) : (
                        <>
                          <Send className="w-4 h-4 mr-2" />
                          {isCarouselMode ? 'Send Carousel' : 'Send Template'}
                        </>
                      )}
                    </Button>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      <FilterModal
        show={showFilterModal}
        onClose={() => setShowFilterModal(false)}
        startDate={startDate}
        endDate={endDate}
        onStartDateChange={setStartDate}
        onEndDateChange={setEndDate}
        onApplyFilters={() => setShowFilterModal(false)}
        onResetFilters={() => {
          setStartDate('');
          setEndDate('');
        }}
      />

      <style jsx>{`
        .scrollbar-hide {
          scrollbar-width: none;
          -ms-overflow-style: none;
        }
        .scrollbar-hide::-webkit-scrollbar {
          display: none;
        }
        .min-h-0 {
          min-height: 0;
        }

        /* Custom scrollbar styles for resizable panels */
        .scrollbar-thin {
          scrollbar-width: thin;
        }
        .scrollbar-thumb-muted-foreground\/20::-webkit-scrollbar-thumb {
          background-color: rgba(113, 113, 122, 0.2);
        }
        .scrollbar-track-transparent::-webkit-scrollbar-track {
          background: transparent;
        }
        .scrollbar-thin::-webkit-scrollbar {
          width: 6px;
          height: 6px;
        }
      `}</style>
    </div>
  );
}

// Welcome Screen Component
const WelcomeScreen = ({ isConnected, totalUnreadCount, socketConnected }) => (
  <div className="flex-1 flex items-center justify-center relative overflow-hidden ">
    <div className="text-center z-10 max-w-md mx-auto px-6">
      <div className="relative mb-8">
        <div className="w-24 h-24 bg-primary rounded-2xl flex items-center justify-center mx-auto shadow-lg">
          <MessageSquare className="w-12 h-12 text-primary-foreground" />
        </div>
      </div>

      <div className="space-y-4">
        <h3 className="text-xl font-semibold text-foreground">
          Welcome to your inbox
        </h3>
        <p className="text-muted-foreground leading-relaxed">
          Select a conversation to start messaging, or create a new conversation
          to connect with your contacts.
        </p>

        {totalUnreadCount > 0 && (
          <div className="bg-primary/10 rounded-lg p-4 mt-6">
            <p className="text-primary font-medium">
              You have {totalUnreadCount} unread message
              {totalUnreadCount > 1 ? 's' : ''}
            </p>
          </div>
        )}

        <div className="flex flex-col sm:flex-row gap-3 justify-center mt-8">
          <Button
            className="px-6 py-3 shadow-md hover:shadow-lg"
            disabled={!socketConnected}
          >
            Start New Chat
          </Button>
          <Button variant="outline" className="px-6 py-3">
            View All Contacts
          </Button>
        </div>
      </div>
    </div>
  </div>
);
