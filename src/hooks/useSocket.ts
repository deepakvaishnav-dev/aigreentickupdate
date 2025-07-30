// hooks/useSocket.js
import { useEffect, useRef, useCallback } from 'react';
import { useAppDispatch, useAppSelector } from '@/redux/store';
import socketService from '@/services/socketService';
import {
  addNewMessage,
  updateConversationLastMessage,
  updateContactOnlineStatus,
  setTypingStatus,
  selectSelectedConversation,
} from '@/redux/messageSlice';

export const useSocket = (currentUser) => {
  const dispatch = useAppDispatch();
  const selectedConversation = useAppSelector(selectSelectedConversation);
  const audioRef = useRef(null);
  const isInitialized = useRef(false);

  // Initialize audio notification
  useEffect(() => {
    if (!audioRef.current) {
      audioRef.current = new Audio('/assets/msg.mp3');
      audioRef.current.preload = 'auto';
    }
  }, []);

  // Play notification sound
  const playNotificationSound = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.currentTime = 0;
      audioRef.current.play().catch((error) => {
        console.error('Error playing notification sound:', error);
      });
    }
  }, []);

  // Handle new message from socket
  const handleNewMessage = useCallback(
    (messageData) => {
      console.log('📨 New message received:', messageData);

      try {
        // Play notification sound if message is for current user
        if (currentUser && messageData.user_id === currentUser.id) {
          playNotificationSound();
        }

        // Clean phone numbers (remove country code prefixes)
        const cleanPhoneNumber = (phone) => phone?.replace(/^91/, '') || phone;
        const messageFrom = cleanPhoneNumber(messageData.send_from);
        const messageTo = cleanPhoneNumber(messageData.send_to);
        const selectedPhone = cleanPhoneNumber(
          selectedConversation?.contact_number
        );

        // Check if message belongs to currently selected conversation
        if (
          selectedConversation &&
          (messageFrom === selectedPhone || messageTo === selectedPhone)
        ) {
          // Add message to current conversation
          dispatch(
            addNewMessage({
              ...messageData,
              type:
                messageData.send_from === currentUser?.phone
                  ? 'sent'
                  : 'receive',
            })
          );
        }

        // Update conversation list for any conversation
        const contactNumber =
          messageData.send_from === currentUser?.phone
            ? messageData.send_to
            : messageData.send_from;

        dispatch(
          updateConversationLastMessage({
            contactNumber: cleanPhoneNumber(contactNumber),
            lastMessage: {
              text: messageData.text || messageData.message,
              created_at: messageData.created_at || new Date().toISOString(),
              type:
                messageData.send_from === currentUser?.phone
                  ? 'sent'
                  : 'receive',
              status: messageData.status || 'delivered',
            },
          })
        );

        // Show browser notification for important messages
        if (
          'Notification' in window &&
          Notification.permission === 'granted' &&
          messageData.send_from !== currentUser?.phone
        ) {
          new Notification(`New message from ${messageData.send_from}`, {
            body: messageData.text || 'New message received',
            icon: '/favicon.ico',
            tag: `msg-${messageData.id}`,
          });
        }
      } catch (error) {
        console.error('Error handling socket message:', error);
      }
    },
    [currentUser, selectedConversation, dispatch, playNotificationSound]
  );

  // Handle typing indicators
  const handleTyping = useCallback(
    (data) => {
      const { conversationId, isTyping, userId } = data;

      if (
        selectedConversation &&
        (conversationId === selectedConversation.id ||
          userId === selectedConversation.contact_number)
      ) {
        dispatch(
          setTypingStatus({
            contactNumber: selectedConversation.contact_number,
            isTyping,
          })
        );
      }
    },
    [selectedConversation, dispatch]
  );

  // Handle user status changes
  const handleUserStatusChange = useCallback(
    (data) => {
      const { userId, isOnline } = data;
      dispatch(
        updateContactOnlineStatus({
          contactNumber: userId,
          isOnline,
        })
      );
    },
    [dispatch]
  );

  // Handle message status updates
  const handleMessageStatusUpdate = useCallback((data) => {
    const { messageId, status } = data;
    // You can implement message status update logic here
    console.log('Message status update:', messageId, status);
  }, []);

  // Initialize socket connection and listeners
  useEffect(() => {
    if (!currentUser || isInitialized.current) return;

    console.log('🔌 Initializing socket for user:', currentUser.id);

    // Join user room
    socketService.joinUserRoom(currentUser.id);

    // Set up event listeners
    socketService.onNewMessage(handleNewMessage);
    socketService.onTyping(handleTyping);
    socketService.onUserStatusChange(handleUserStatusChange);
    socketService.onMessageStatusUpdate(handleMessageStatusUpdate);

    // Update presence status
    socketService.updatePresence('online');

    isInitialized.current = true;

    // Cleanup function
    return () => {
      console.log('🔌 Cleaning up socket listeners');
      socketService.off('receive_msg', handleNewMessage);
      socketService.off('user_typing', handleTyping);
      socketService.off('user_status_change', handleUserStatusChange);
      socketService.off('message_status_update', handleMessageStatusUpdate);
      isInitialized.current = false;
    };
  }, [
    currentUser,
    handleNewMessage,
    handleTyping,
    handleUserStatusChange,
    handleMessageStatusUpdate,
  ]);

  // Join/leave conversation rooms when conversation changes
  useEffect(() => {
    if (!selectedConversation) return;

    const conversationId = `conversation_${selectedConversation.contact_number}`;
    socketService.joinConversationRoom(conversationId);

    // Mark conversation as read when opened
    if (selectedConversation.unreadCount > 0) {
      socketService.sendBulkReadReceipts(
        [], // You might want to pass actual message IDs here
        conversationId,
        currentUser?.id
      );
    }

    return () => {
      socketService.leaveConversationRoom(conversationId);
    };
  }, [selectedConversation, currentUser]);

  // Request notification permission
  useEffect(() => {
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission().then((permission) => {
        console.log('Notification permission:', permission);
      });
    }
  }, []);

  // Socket utility functions
  const sendMessage = useCallback(
    (messageData) => {
      socketService.sendMessage({
        ...messageData,
        user_id: currentUser?.id,
        timestamp: new Date().toISOString(),
      });
    },
    [currentUser]
  );

  const sendTyping = useCallback(
    (isTyping) => {
      if (selectedConversation) {
        socketService.sendTyping({
          conversationId: `conversation_${selectedConversation.contact_number}`,
          isTyping,
          userId: currentUser?.id,
        });
      }
    },
    [selectedConversation, currentUser]
  );

  const sendReadReceipt = useCallback(
    (messageId) => {
      if (selectedConversation) {
        socketService.sendReadReceipt({
          messageId,
          conversationId: `conversation_${selectedConversation.contact_number}`,
          userId: currentUser?.id,
        });
      }
    },
    [selectedConversation, currentUser]
  );

  const updatePresence = useCallback((status) => {
    socketService.updatePresence(status);
  }, []);

  // Connection status
  const isConnected = socketService.isConnected();
  const connectionInfo = socketService.getConnectionInfo();

  return {
    // Connection status
    isConnected,
    connectionInfo,

    // Utility functions
    sendMessage,
    sendTyping,
    sendReadReceipt,
    updatePresence,
    playNotificationSound,

    // Socket service instance (for advanced usage)
    socketService,
  };
};

// Hook for managing typing indicator
export const useTyping = (onTypingChange, delay = 1000) => {
  const typingTimeout = useRef(null);
  const isTyping = useRef(false);

  const startTyping = useCallback(() => {
    if (!isTyping.current) {
      isTyping.current = true;
      onTypingChange?.(true);
    }

    // Clear existing timeout
    if (typingTimeout.current) {
      clearTimeout(typingTimeout.current);
    }

    // Set new timeout to stop typing
    typingTimeout.current = setTimeout(() => {
      isTyping.current = false;
      onTypingChange?.(false);
    }, delay);
  }, [onTypingChange, delay]);

  const stopTyping = useCallback(() => {
    if (typingTimeout.current) {
      clearTimeout(typingTimeout.current);
    }
    if (isTyping.current) {
      isTyping.current = false;
      onTypingChange?.(false);
    }
  }, [onTypingChange]);

  useEffect(() => {
    return () => {
      if (typingTimeout.current) {
        clearTimeout(typingTimeout.current);
      }
    };
  }, []);

  return {
    startTyping,
    stopTyping,
    isTyping: isTyping.current,
  };
};

export default useSocket;
