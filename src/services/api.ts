import axios, { AxiosInstance, AxiosResponse } from 'axios';

interface LoginCredentials {
  email: string;
  password: string;
}

interface RegisterData {
  name: string;
  email: string;
  password: string;
  mobile: string;
}

interface User {
  id: number;
  role_id: number;
  created_by: number | null;
  country_id: number;
  name: string;
  mobile: string;
  profile_photo: string | null;
  rememberToken: string | null;
  api_token: string;
  email: string;
  company_name: string | null;
  city: string | null;
  market_msg_charge: number | null;
  utilty_msg_charge: number;
  auth_msg_charge: number;
  balance: number;
  balance_enabled: number;
  online_status: string;
  agent_id: number | null;
  credit: number;
  debit: number;
  status: string;
  domain: string | null;
  logo: string | null;
  is_demo: string;
  demo_end: string;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
  webhook_token: string | null;
  permission?: any[];
}

interface LoginResponse {
  success: User;
}

interface DashboardData {
  data: {
    chatbot_count: number;
    template_count: number;
    report_count: number;
    user: User & {
      country: {
        id: number;
        name: string;
        mobile_code: string;
        created_at: string;
        updated_at: string;
        deleted_at: string | null;
      };
      agents: any[];
      users: any[];
    };
    balance: number;
  };
}

interface ChatMessage {
  id: number;
  user_id: number;
  contact_id: number;
  send_from: string;
  send_to: string;
  send_from_id: string;
  send_to_id: string;
  text: string;
  type: string;
  method: string;
  image_id: number | null;
  time: string;
  template_id: number | null;
  status: string;
  is_media: string;
  contact: string;
  response: string;
  message_id: string;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
}

interface Contact {
  id: number;
  user_id: number;
  name: string;
  mobile: string;
  time: number;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
  total_msg_count: number;
  last_chat: ChatMessage;
}

interface Channel {
  id: number;
  user_id: number;
  created_by: number;
  whatsapp_no: string;
  whatsapp_no_id: string;
  whatsapp_biz_id: string;
  parmenent_token: string;
  token: string;
  status: string;
  response: string | null;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
  user: User;
}

interface MessagesResponse {
  users: {
    current_page: number;
    data: Contact[];
    first_page_url: string;
    from: number;
    last_page: number;
    last_page_url: string;
    links: Array<{
      url: string | null;
      label: string;
      active: boolean;
    }>;
    next_page_url: string | null;
    path: string;
    per_page: number;
    prev_page_url: string | null;
    to: number;
    total: number;
  };
  channel: Channel[];
}

interface ApiError {
  error: string;
}

/**
 * Create a configured Axios instance for all API requests
 * This ensures consistent configuration across the application
 */
const apiClient: AxiosInstance = axios.create({
  baseURL: 'https://aigreentick.com/api/v1', // Base API URL
  timeout: 30000, // Request timeout in milliseconds
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
});

/**
 * Request interceptor
 * Adds authentication token to requests if available
 */
apiClient.interceptors.request.use(
  (config) => {
    // Get auth token from localStorage if available
    const token = localStorage.getItem('ai_green_tick_token');
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    // Log request for debugging (remove in production)
    console.log(
      `Making ${config.method?.toUpperCase()} request to ${config.url}`
    );

    return config;
  },
  (error) => {
    console.error('Request interceptor error:', error);
    return Promise.reject(error);
  }
);

/**
 * Response interceptor
 * Handles global response processing and error handling
 */
apiClient.interceptors.response.use(
  (response: AxiosResponse) => {
    // Log successful responses (remove in production)
    console.log(`Response from ${response.config.url}:`, response.status);
    return response;
  },
  (error) => {
    // Global error handling
    if (error.response) {
      const status = error.response.status;
      const data = error.response.data;

      switch (status) {
        case 401:
          console.error('Unauthorized access - clearing stored token');
          localStorage.removeItem('ai_green_tick_token');
          localStorage.removeItem('ai_green_tick_user');
          // Could redirect to login page
          break;
        case 403:
          console.error('Forbidden - insufficient permissions');
          break;
        case 404:
          console.error('Resource not found');
          break;
        case 422:
          console.error('Validation error:', data);
          break;
        case 500:
          console.error('Server error occurred');
          break;
        default:
          console.error(`API error (${status}):`, data);
      }
    } else if (error.request) {
      console.error('Network error - no response received');
    } else {
      console.error('Request setup error:', error.message);
    }

    return Promise.reject(error);
  }
);

/**
 * AI Green Tick API Service
 * Organizes endpoints into logical groups
 */
export const AiGreenTickApi = {
  /**
   * Authentication endpoints
   */
  auth: {
    /**
     * User login
     * @param credentials - User email and password
     * @returns Promise resolving to user data with auth token
     */
    login: async (credentials: LoginCredentials): Promise<LoginResponse> => {
      const response = await apiClient.post<LoginResponse>(
        '/login',
        credentials
      );

      // Store token and user data in localStorage
      if (response.data.success) {
        localStorage.setItem(
          'ai_green_tick_token',
          response.data.success.api_token
        );
        localStorage.setItem(
          'ai_green_tick_user',
          JSON.stringify(response.data.success)
        );
      }

      return response.data;
    },

    /**
     * User logout
     * Clears stored authentication data
     */
    logout: async (): Promise<void> => {
      try {
        // Make logout request if endpoint exists
        await apiClient.post('/logout');
      } catch (error) {
        console.warn('Logout endpoint not available, clearing local data only');
      } finally {
        // Always clear stored data
        localStorage.removeItem('ai_green_tick_token');
        localStorage.removeItem('ai_green_tick_user');
      }
    },

    /**
     * Register a new user
     * @param userData - New user registration data
     * @returns Promise resolving to registration result
     */
    register: async (
      userData: RegisterData
    ): Promise<LoginResponse | ApiError> => {
      const response = await apiClient.post<LoginResponse | ApiError>(
        '/signup',
        userData
      );
      return response.data;
    },

    /**
     * Get stored user data
     * @returns User data from localStorage or null
     */
    getCurrentUser: (): User | null => {
      const userData = localStorage.getItem('ai_green_tick_user');
      return userData ? JSON.parse(userData) : null;
    },

    /**
     * Check if user is authenticated
     * @returns Boolean indicating authentication status
     */
    isAuthenticated: (): boolean => {
      const token = localStorage.getItem('ai_green_tick_token');
      const user = localStorage.getItem('ai_green_tick_user');
      return !!(token && user);
    },
  },

  /**
   * Dashboard endpoints
   */
  dashboard: {
    /**
     * Fetch dashboard data including counts and user info
     * @returns Promise resolving to dashboard statistics
     */
    fetchData: async (): Promise<DashboardData> => {
      const response = await apiClient.get<DashboardData>('/dashboard');
      return response.data;
    },
  },

  /**
   * Messaging endpoints
   */
  messages: {
    /**
     * Fetch messages with optional filtering
     * @param params - Query parameters for filtering
     * @returns Promise resolving to messages and contacts data
     */
    fetchAll: async (
      params: {
        selectedChannel?: string | null;
        chat?: string;
        page?: number;
        search?: string;
      } = {}
    ): Promise<MessagesResponse> => {
      const queryParams = new URLSearchParams();

      // Add parameters to query string
      if (params.selectedChannel !== undefined) {
        queryParams.append('selectedChannel', params.selectedChannel || '');
      }
      if (params.chat !== undefined) {
        queryParams.append('chat', params.chat);
      }
      if (params.page !== undefined) {
        queryParams.append('page', params.page.toString());
      }
      if (params.search !== undefined) {
        queryParams.append('search', params.search);
      }

      const response = await apiClient.get<MessagesResponse>(
        `/sendMessage?${queryParams.toString()}`
      );
      return response.data;
    },

    /**
     * Send a message
     * @param messageData - Message content and recipient info
     * @returns Promise resolving to send result
     */
    send: async (messageData: {
      to: string;
      message: string;
      type?: string;
      channel_id?: number;
    }): Promise<any> => {
      const response = await apiClient.post('/sendMessage', messageData);
      return response.data;
    },
  },

  /**
   * Chatbot endpoints
   */
  chatbots: {
    /**
     * Fetch all chatbots
     * @returns Promise resolving to chatbots list
     */
    fetchAll: async (): Promise<any> => {
      const response = await apiClient.get('/chatbots');
      return response.data;
    },

    /**
     * Create a new chatbot
     * @param chatbotData - Chatbot configuration
     * @returns Promise resolving to created chatbot
     */
    create: async (chatbotData: any): Promise<any> => {
      const response = await apiClient.post('/chatbots', chatbotData);
      return response.data;
    },

    /**
     * Update a chatbot
     * @param id - Chatbot ID
     * @param chatbotData - Updated chatbot configuration
     * @returns Promise resolving to updated chatbot
     */
    update: async (id: number, chatbotData: any): Promise<any> => {
      const response = await apiClient.put(`/chatbots/${id}`, chatbotData);
      return response.data;
    },

    /**
     * Delete a chatbot
     * @param id - Chatbot ID
     * @returns Promise resolving to deletion result
     */
    delete: async (id: number): Promise<any> => {
      const response = await apiClient.delete(`/chatbots/${id}`);
      return response.data;
    },
  },

  /**
   * Template endpoints
   */
  templates: {
    /**
     * Fetch all message templates
     * @returns Promise resolving to templates list
     */
    fetchAll: async (): Promise<any> => {
      const response = await apiClient.get('/templates');
      return response.data;
    },

    /**
     * Create a new template
     * @param templateData - Template configuration
     * @returns Promise resolving to created template
     */
    create: async (templateData: any): Promise<any> => {
      const response = await apiClient.post('/templates', templateData);
      return response.data;
    },

    /**
     * Update a template
     * @param id - Template ID
     * @param templateData - Updated template configuration
     * @returns Promise resolving to updated template
     */
    update: async (id: number, templateData: any): Promise<any> => {
      const response = await apiClient.put(`/templates/${id}`, templateData);
      return response.data;
    },

    /**
     * Delete a template
     * @param id - Template ID
     * @returns Promise resolving to deletion result
     */
    delete: async (id: number): Promise<any> => {
      const response = await apiClient.delete(`/templates/${id}`);
      return response.data;
    },
  },

  /**
   * Reports endpoints
   */
  reports: {
    /**
     * Fetch reports with optional filtering
     * @param params - Query parameters for filtering
     * @returns Promise resolving to reports data
     */
    fetchAll: async (
      params: {
        start_date?: string;
        end_date?: string;
        type?: string;
      } = {}
    ): Promise<any> => {
      const response = await apiClient.get('/reports', { params });
      return response.data;
    },
  },

  /**
   * Utility methods
   */
  utils: {
    /**
     * Get current API client instance
     * Useful for custom requests not covered by the service methods
     */
    getClient: (): AxiosInstance => apiClient,

    /**
     * Set custom headers for subsequent requests
     * @param headers - Headers object
     */
    setHeaders: (headers: Record<string, string>): void => {
      Object.keys(headers).forEach((key) => {
        apiClient.defaults.headers.common[key] = headers[key];
      });
    },

    /**
     * Clear all custom headers
     */
    clearHeaders: (): void => {
      apiClient.defaults.headers.common = {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      };
    },
  },
};

// Export the API client instance for direct use if needed
export { apiClient };

// Export types for use in other files
export type {
  LoginCredentials,
  RegisterData,
  User,
  LoginResponse,
  DashboardData,
  ChatMessage,
  Contact,
  Channel,
  MessagesResponse,
  ApiError,
};

// Default export
export default AiGreenTickApi;
