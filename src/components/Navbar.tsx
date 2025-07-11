import React, { useState, useEffect } from 'react';
import { Link, Links, useLocation } from 'react-router-dom';
import logoImage from '@/assets/images/logos/aiGreenTick.png';
import {
  LayoutDashboard,
  Inbox,
  Settings,
  Zap,
  Send,
  Phone,
  MoreHorizontal,
  Languages,
  User,
  Radio,
  Bot,
  LogOut,
  LucideIcon,
  Menu,
  X,
  Users,
  BarChart3,
  FileText,
  Target,
  ChevronDown,
  HelpCircle,
  UserPlus,
  Shield,
  UserCheck,
  Crown,
  SquareUser,
} from 'lucide-react';

// Types and Interfaces
interface NavigationItem {
  name: string;
  icon: LucideIcon;
  active?: boolean;
  href: string;
  badge?: string;
  badgeVariant?: 'default' | 'secondary' | 'destructive' | 'outline';
}

interface PopoverItem {
  name: string;
  icon: LucideIcon;
  href: string;
  description: string;
  deprecated?: boolean;
}

interface NavbarProps {
  className?: string;
  logoText?: string;

  userInitials?: string;
  userImage?: string;
  onNavigate?: (itemName: string) => void;
}

const Navbar: React.FC<NavbarProps> = ({
  className = '',
  logoText = 'aiGreenTick',

  userInitials = 'J',
  userImage,
  onNavigate,
}) => {
  const location = useLocation();
  const [dropdownOpen, setDropdownOpen] = useState<string | null>(null);
  const [hoveredItem, setHoveredItem] = useState<string | null>(null);
  const [mounted, setMounted] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const navigationItems: NavigationItem[] = [
    {
      name: 'Dashboard',
      icon: LayoutDashboard,
      href: '/dashboard',
    },
    {
      name: 'Campaigns',
      icon: Send,
      badge: 'New',
      badgeVariant: 'destructive',
      href: '/campaigns',
    },

    {
      name: 'Chatbots',
      icon: Bot,
      href: '/chatbots',
    },
    {
      name: 'Inbox',
      icon: Inbox,
      href: '/inbox',
    },

    {
      name: 'Contacts',
      icon: SquareUser,
      href: '/phonebook',
    },
  ];


  const popoverItems: PopoverItem[] = [
    {
      name: 'API Docs',
      icon: FileText,
      href: '/api-docs',
      description: 'Access API documentation and keys',
    },
    {
      name: 'More features',
      icon: MoreHorizontal,
      href: '/features',
      description: 'Explore additional platform features',
    },
    {
      name: 'Broadcast',
      icon: Radio,
      href: '/broadcast-legacy',
      description: 'Legacy broadcast system',
      deprecated: true,
    },
    {
      name: 'Chatbot',
      icon: Bot,
      href: '/chatbot-legacy',
      description: 'Legacy chatbot interface',
      deprecated: true,
    },
    {
      name: 'Chatbot Flow',
      icon: Settings,
      href: '/chatbot-flow',
      description: 'Visual chatbot flow builder',
      deprecated: true,
    },
  ];

  const handleNavClick = (itemName: string): void => {
    if (onNavigate) {
      onNavigate(itemName);
    }
    setMobileMenuOpen(false);
  };

  const handleDropdownItemClick = (action: string): void => {
    console.log(`${action} clicked`);
    setDropdownOpen(null);
  };

  const Badge = ({ variant, className, children }: any) => {
    const variants = {
      default: 'bg-gray-100 text-gray-800',
      secondary: 'bg-gray-100 text-gray-800',
      destructive: 'bg-red-100 text-red-800',
      outline: 'border border-gray-200 text-gray-800',
    };

    return (
      <span
        className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
          variants[variant || 'default']
        } ${className}`}
      >
        {children}
      </span>
    );
  };

  const Avatar = ({ children, className }: any) => (
    <div
      className={`relative inline-flex items-center justify-center ${className}`}
    >
      {children}
    </div>
  );

  const AvatarFallback = ({ children, className }: any) => (
    <div
      className={`flex items-center justify-center w-full h-full rounded-full ${className}`}
    >
      {children}
    </div>
  );

  return (
    <>
      <nav
        className={`bg-white sticky top-0 z-100  border-b border-gray-200 px-4 py-3 ${className}`}
      >
        <div className="flex items-center justify-between">
          {/* Left side - Logo and Navigation */}
          <div className="flex items-center space-x-6">
            {/* Mobile Menu Button */}
            <button
              className="lg:hidden p-2 rounded-lg text-gray-600 hover:text-gray-900 hover:bg-gray-100 transition-all duration-200"
              onClick={() => setMobileMenuOpen(true)}
              type="button"
            >
              <Menu className="w-5 h-5" />
            </button>

         
            <Link
              to="/"
              className={`flex items-center space-x-2 transition-all duration-500 ${
                mounted
                  ? 'opacity-100 translate-x-0'
                  : 'opacity-0 -translate-x-10'
              }`}
            >
              <div className="w-32 h-8 rounded-lg flex items-center justify-center relative overflow-hidden group cursor-pointer transform transition-all duration-300 ease-out hover:from-green-600 hover:to-green-700 hover:scale-105 hover:shadow-xl">
            
                <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -skew-x-12 translate-x-[-200%] group-hover:translate-x-[200%] transition-transform duration-1000 ease-out" />
                </div>

                <div className="absolute inset-0 rounded-lg opacity-0 group-hover:opacity-30 bg-white animate-ping" />

                {logoImage ? (
                  <img
                    src={logoImage}
                    alt="Logo"
                    className="w-36 object-contain relative z-10 transition-transform duration-300 ease-out "
                  />
                ) : (
                  <span className="text-white font-bold text-sm relative z-10 transition-all duration-300 ease-out group-hover:scale-105 group-hover:tracking-wider">
                    {logoText}
                  </span>
                )}
              </div>
            </Link>

           
            <div className="hidden lg:flex items-center space-x-1">
              {navigationItems.map((item: NavigationItem, index: number) => {
                const Icon: LucideIcon = item.icon;
                const isActive = location.pathname === item.href;

                return (
                  <Link
                    key={item.name}
                    to={item.href}
                    className={`flex items-center space-x-2 px-3 py-2 rounded-lg text-sm font-medium relative overflow-hidden group transition-all duration-300 ease-out transform hover:scale-105 hover:-translate-y-0.5 ${
                      isActive
                        ? 'text-green-600 bg-gradient-to-r from-green-50 to-green-100 shadow-sm ring-1 ring-green-200'
                        : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50 hover:shadow-lg'
                    } ${
                      mounted
                        ? 'opacity-100 translate-y-0'
                        : 'opacity-0 translate-y-4'
                    }`}
                    onClick={() => handleNavClick(item.name)}
                    onMouseEnter={() => setHoveredItem(item.name)}
                    onMouseLeave={() => setHoveredItem(null)}
                    style={{
                      transitionDelay: mounted ? `${index * 50}ms` : '0ms',
                    }}
                  >
           
                    <div
                      className={`absolute inset-0 bg-gradient-to-r from-green-500/0 via-green-500/10 to-green-500/0 transition-all duration-500 ease-out ${
                        hoveredItem === item.name
                          ? 'opacity-100 scale-100'
                          : 'opacity-0 scale-95'
                      }`}
                    />

               
                    <div
                      className={`absolute bottom-0 left-0 h-0.5 bg-gradient-to-r from-green-400 to-green-600 transition-all duration-300 ease-out ${
                        isActive ? 'w-full' : 'w-0 group-hover:w-full'
                      }`}
                    />

                
                    <div className="absolute inset-0 rounded-lg">
                      <div className="absolute inset-0 rounded-lg bg-green-500 opacity-0 group-active:opacity-25 scale-0 group-active:scale-100 transition-all duration-300 ease-out" />
                    </div>

                    <Icon
                      className={`w-4 h-4 relative z-10 transition-all duration-300 ease-out ${
                        isActive
                          ? 'text-green-600 scale-110'
                          : 'group-hover:text-green-500 group-hover:scale-110 group-hover:rotate-6'
                      }`}
                    />

                    <span
                      className={`relative z-10 transition-all duration-300 ease-out ${
                        hoveredItem === item.name ? 'translate-x-0.5' : ''
                      }`}
                    >
                      {item.name}
                    </span>

                    {item.badge && (
                      <Badge
                        variant={item.badgeVariant || 'secondary'}
                        className={`ml-1 text-xs px-1.5 py-0.5 relative z-10 transition-all duration-300 ease-out ${
                          hoveredItem === item.name
                            ? 'scale-110 shadow-sm'
                            : 'animate-pulse'
                        }`}
                      >
                        {item.badge}
                      </Badge>
                    )}
                  </Link>
                );
              })}

           
              <div className="relative">
                <button
                  className={`flex items-center space-x-2 px-3 py-2 rounded-lg text-sm font-medium text-gray-600 hover:text-gray-900 hover:bg-gray-50 transition-all duration-300 ease-out transform hover:scale-105 hover:-translate-y-0.5 ${
                    mounted
                      ? 'opacity-100 translate-y-0'
                      : 'opacity-0 translate-y-4'
                  }`}
                  onClick={() =>
                    setDropdownOpen(
                      dropdownOpen === 'features' ? null : 'features'
                    )
                  }
                  type="button"
                  style={{
                    transitionDelay: mounted
                      ? `${navigationItems.length * 50}ms`
                      : '0ms',
                  }}
                >
                  <MoreHorizontal className="w-4 h-4" />
                  <span>More</span>
                  <ChevronDown
                    className={`w-3 h-3 transition-transform duration-200 ${
                      dropdownOpen === 'features' ? 'rotate-180' : ''
                    }`}
                  />
                </button>

            
                <div
                  className={`absolute left-0 mt-2 w-80 bg-white rounded-xl shadow-xl border border-gray-200 z-50 transition-all duration-300 ease-out transform origin-top-left ${
                    dropdownOpen === 'features'
                      ? 'opacity-100 scale-100 translate-y-0'
                      : 'opacity-0 scale-95 -translate-y-2 pointer-events-none'
                  }`}
                >
                  <div className="p-3">
                    {popoverItems.map((item, index) => (
                      <Link
                        key={item.name}
                        to={item.href}
                        onClick={() => setDropdownOpen(null)}
                        className={`flex items-start p-3 rounded-lg hover:bg-gray-50 transition-all duration-200 group ${
                          dropdownOpen === 'features'
                            ? 'opacity-100 translate-x-0'
                            : 'opacity-0 -translate-x-4'
                        }`}
                        style={{
                          transitionDelay:
                            dropdownOpen === 'features'
                              ? `${index * 50}ms`
                              : '0ms',
                        }}
                      >
                        <div className="flex-shrink-0 mr-3 mt-0.5">
                          <item.icon className="w-5 h-5 text-gray-400 group-hover:text-green-500 transition-colors duration-200" />
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center space-x-2">
                            <h4 className="text-sm font-medium text-gray-900 group-hover:text-green-600 transition-colors duration-200">
                              {item.name}
                            </h4>
                            {item.deprecated && (
                              <Badge variant="destructive" className="text-xs">
                                Deprecated
                              </Badge>
                            )}
                          </div>
                          <p className="text-xs text-gray-500 mt-1">
                            {item.description}
                          </p>
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

       
          <div className="flex items-center space-x-4">
          
            <button
              className={`hidden md:flex items-center space-x-1 px-3 py-2 rounded-lg text-gray-600 hover:text-gray-900 transition-all duration-300 ease-out hover:scale-105 hover:bg-gray-100 hover:shadow-lg group transform hover:-translate-y-0.5 ${
                mounted
                  ? 'opacity-100 translate-x-0'
                  : 'opacity-0 translate-x-10'
              }`}
              onClick={() => handleDropdownItemClick('Language Toggle')}
              type="button"
              style={{ transitionDelay: mounted ? '400ms' : '0ms' }}
            >
              <Languages className="w-4 h-4 transition-all duration-300 ease-out group-hover:rotate-180 group-hover:scale-110" />
              <span className="text-sm font-medium transition-all duration-300 ease-out group-hover:translate-x-0.5">
                RTL
              </span>
            </button>

         
            <div className="relative">
              <button
                className={`p-2 rounded-lg text-gray-600 hover:text-gray-900 transition-all duration-300 ease-out hover:scale-105 hover:bg-gray-100 hover:shadow-lg group transform hover:-translate-y-0.5 ${
                  mounted
                    ? 'opacity-100 translate-x-0'
                    : 'opacity-0 translate-x-10'
                }`}
                onClick={() =>
                  setDropdownOpen(dropdownOpen === 'more' ? null : 'more')
                }
                type="button"
                style={{ transitionDelay: mounted ? '450ms' : '0ms' }}
              >
                <MoreHorizontal
                  className={`w-4 h-4 transition-all duration-300 ease-out ${
                    dropdownOpen === 'more'
                      ? 'rotate-90 scale-110'
                      : 'group-hover:rotate-90 group-hover:scale-110'
                  }`}
                />
              </button>

          
              <div
                className={`absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-xl border border-gray-200 z-50 transition-all duration-300 ease-out transform origin-top-right ${
                  dropdownOpen === 'more'
                    ? 'opacity-100 scale-100 translate-y-0'
                    : 'opacity-0 scale-95 -translate-y-2 pointer-events-none'
                }`}
              >
                {/* User Management Section */}
                <div className="px-3 py-2 border-b border-gray-100">
                  <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
                    User Management
                  </h3>
                </div>

                {[
                  {
                    icon: Users,
                    label: 'User Management',
                    action: 'Manage Users',
                    href: '/users',
                    description: 'View and manage all users',
                  },
                
                ].map((item, index) => (
                  <Link
                    key={item.action}
                    to={item.href}
                    onClick={() => handleDropdownItemClick(item.action)}
                    className={`w-full flex items-center px-4 py-3 text-sm text-gray-700 hover:bg-gradient-to-r hover:from-green-50 hover:to-green-100 hover:text-green-600 transition-all duration-200 ease-out group ${
                      dropdownOpen === 'more'
                        ? 'opacity-100 translate-x-0'
                        : 'opacity-0 -translate-x-4'
                    }`}
                    style={{
                      transitionDelay:
                        dropdownOpen === 'more' ? `${index * 50}ms` : '0ms',
                    }}
                  >
                    <item.icon className="w-4 h-4 mr-3 transition-all duration-200 ease-out group-hover:scale-110 group-hover:rotate-12" />
                    <div className="flex-1">
                      <div className="font-medium transition-transform duration-200 ease-out group-hover:translate-x-1">
                        {item.label}
                      </div>
                      <div className="text-xs text-gray-500 mt-0.5">
                        {item.description}
                      </div>
                    </div>
                  </Link>
                ))}

                {/* Divider */}
                <div className="border-t border-gray-100 my-2"></div>

                {/* General Options Section */}
                <div className="px-3 py-2 border-b border-gray-100">
                  <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
                    General
                  </h3>
                </div>

                {[
                  {
                    icon: Zap,
                    label: 'Integrations',
                    action: 'Integrations',
                    href: '/integrations',
                  },
                  {
                    icon: Settings,
                    label: 'Settings',
                    action: 'Settings',
                  href: '/settings',
                  },
                  {
                    icon: HelpCircle,
                    label: 'Support',
                    action: 'Support',
                    href: '/support',
                  },
                ].map((item, index) => (
                  <Link
                    key={item.action}
                    to={item.href}
                    onClick={() => handleDropdownItemClick(item.action)}
                    className={`w-full flex items-center px-4 py-3 text-sm text-gray-700 hover:bg-gradient-to-r hover:from-green-50 hover:to-green-100 hover:text-green-600 transition-all duration-200 ease-out group last:rounded-b-xl ${
                      dropdownOpen === 'more'
                        ? 'opacity-100 translate-x-0'
                        : 'opacity-0 -translate-x-4'
                    }`}
                    style={{
                      transitionDelay:
                        dropdownOpen === 'more'
                          ? `${(index + 4) * 50}ms`
                          : '0ms',
                    }}
                  >
                    <item.icon className="w-4 h-4 mr-3 transition-all duration-200 ease-out group-hover:scale-110 group-hover:rotate-12" />
                    <span className="transition-transform duration-200 ease-out group-hover:translate-x-1">
                      {item.label}
                    </span>
                  </Link>
                ))}
              </div>
            </div>

         
            <div className="relative">
              <button
                className={`relative h-10 w-10 rounded-full transition-all duration-300 ease-out hover:scale-110 hover:shadow-xl group transform hover:-translate-y-0.5 ${
                  mounted ? 'opacity-100 scale-100' : 'opacity-0 scale-75'
                }`}
                onClick={() =>
                  setDropdownOpen(dropdownOpen === 'profile' ? null : 'profile')
                }
                type="button"
                style={{ transitionDelay: mounted ? '500ms' : '0ms' }}
              >
                <Avatar className="h-10 w-10 rounded-full transition-all duration-300 ease-out group-hover:ring-2 group-hover:ring-green-500 group-hover:ring-offset-2 overflow-hidden">
                  {userImage ? (
                    <img
                      src={userImage}
                      alt="Profile"
                      className="w-full h-full object-cover transition-transform duration-300 ease-out group-hover:scale-110"
                    />
                  ) : (
                    <AvatarFallback className="bg-gradient-to-br from-green-500 to-green-600 text-white transition-all duration-300 ease-out group-hover:from-green-600 group-hover:to-green-700 w-full h-full">
                      {userInitials}
                    </AvatarFallback>
                  )}
                </Avatar>
               
                <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-green-400 border-2 border-white rounded-full shadow-sm">
                  <div className="absolute inset-0 bg-green-400 rounded-full animate-ping opacity-75"></div>
                  <div className="absolute inset-0 bg-green-400 rounded-full animate-ping animation-delay-200 opacity-50"></div>
                </div>
              </button>

            
              <div
                className={`absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-xl border border-gray-200 z-50 transition-all duration-300 ease-out transform origin-top-right ${
                  dropdownOpen === 'profile'
                    ? 'opacity-100 scale-100 translate-y-0'
                    : 'opacity-0 scale-95 -translate-y-2 pointer-events-none'
                }`}
              >
                {[
                  {
                    icon: User,
                    label: 'Profile',
                    action: 'Profile',
                    href: '/user/profile',
                    color: 'green',
                  },
                  {
                    icon: Settings,
                    label: 'Account Settings',
                    href: '/user/settings',
                    action: 'Account Settings',
                    color: 'green',
                  },
                  {
                    icon: LogOut,
                    label: 'Sign Out',
                    href: ' ',
                    action: 'Sign Out',
                    color: 'red',
                  },
                ].map((item, index) => (
                  <Link
                    to={item.href}
                    key={item.action}
                    onClick={() => handleDropdownItemClick(item.action)}
                    className={`w-full flex items-center px-4 py-3 text-sm transition-all duration-200 ease-out group first:rounded-t-xl last:rounded-b-xl ${
                      item.color === 'red'
                        ? 'text-red-600 hover:bg-gradient-to-r hover:from-red-50 hover:to-red-100'
                        : 'text-gray-700 hover:bg-gradient-to-r hover:from-green-50 hover:to-green-100 hover:text-green-600'
                    } ${
                      dropdownOpen === 'profile'
                        ? 'opacity-100 translate-x-0'
                        : 'opacity-0 -translate-x-4'
                    }`}
                    style={{
                      transitionDelay:
                        dropdownOpen === 'profile' ? `${index * 50}ms` : '0ms',
                    }}
                  >
                    <item.icon className="w-4 h-4 mr-3 transition-all duration-200 ease-out group-hover:scale-110 group-hover:rotate-12" />
                    <span className="transition-transform duration-200 ease-out group-hover:translate-x-1">
                      {item.label}
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>

     
        {dropdownOpen && (
          <div
            className="fixed inset-0 z-40"
            onClick={() => setDropdownOpen(null)}
          />
        )}
      </nav>

    
      <div
        className={`fixed inset-0 bg-black bg-opacity-50 z-50 lg:hidden transition-opacity duration-300 ${
          mobileMenuOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
        onClick={() => setMobileMenuOpen(false)}
      />

    
      <div
        className={`fixed left-0 top-0 h-full w-80 bg-white shadow-xl z-50 lg:hidden transform transition-transform duration-300 ease-out ${
          mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
    
        <div className="flex items-center justify-between p-4 border-b border-gray-200">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-gradient-to-r from-green-500 to-green-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-xs">{logoText}</span>
            </div>
            <span className="font-semibold text-gray-900">Menu</span>
          </div>
          <button
            onClick={() => setMobileMenuOpen(false)}
            className="p-2 rounded-lg hover:bg-gray-100 transition-colors duration-200"
          >
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

     
        <div className="flex-1 overflow-y-auto p-4">
          <div className="space-y-2">
            {navigationItems.map((item, index) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.href;

              return (
                <Link
                  key={item.name}
                  to={item.href}
                  onClick={() => handleNavClick(item.name)}
                  className={`flex items-center space-x-3 px-4 py-3 rounded-lg transition-all duration-200 ${
                    isActive
                      ? 'bg-green-50 text-green-600 border-l-4 border-green-500'
                      : 'text-gray-700 hover:bg-gray-50'
                  } ${
                    mobileMenuOpen
                      ? 'opacity-100 translate-x-0'
                      : 'opacity-0 -translate-x-4'
                  }`}
                  style={{
                    transitionDelay: mobileMenuOpen ? `${index * 50}ms` : '0ms',
                  }}
                >
                  <Icon
                    className={`w-5 h-5 ${
                      isActive ? 'text-green-600' : 'text-gray-400'
                    }`}
                  />
                  <span className="font-medium">{item.name}</span>
                  {item.badge && (
                    <Badge
                      variant={item.badgeVariant || 'secondary'}
                      className="ml-auto"
                    >
                      {item.badge}
                    </Badge>
                  )}
                </Link>
              );
            })}
          </div>

        
          <div className="mt-8">
            <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-3">
              User Management
            </h3>
            <div className="space-y-2">
              {[
                {
                  icon: Users,
                  name: 'User Management',
                  href: '/admin/users',
                  description: 'View and manage all users',
                }
              ].map((item, index) => (
                <Link
                  key={item.name}
                  to={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`flex items-start space-x-3 px-4 py-3 rounded-lg hover:bg-gray-50 transition-all duration-200 ${
                    mobileMenuOpen
                      ? 'opacity-100 translate-x-0'
                      : 'opacity-0 -translate-x-4'
                  }`}
                  style={{
                    transitionDelay: mobileMenuOpen
                      ? `${(navigationItems.length + index) * 50}ms`
                      : '0ms',
                  }}
                >
                  <item.icon className="w-5 h-5 text-gray-400 mt-0.5" />
                  <div className="flex-1">
                    <div className="flex items-center space-x-2">
                      <span className="text-sm font-medium text-gray-700">
                        {item.name}
                      </span>
                    </div>
                    <p className="text-xs text-gray-500 mt-1">
                      {item.description}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </div>

        
          <div className="mt-8">
            <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-3">
              More Features
            </h3>
            <div className="space-y-2">
              {popoverItems.map((item, index) => (
                <Link
                  key={item.name}
                  to={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`flex items-start space-x-3 px-4 py-3 rounded-lg hover:bg-gray-50 transition-all duration-200 ${
                    mobileMenuOpen
                      ? 'opacity-100 translate-x-0'
                      : 'opacity-0 -translate-x-4'
                  }`}
                  style={{
                    transitionDelay: mobileMenuOpen
                      ? `${(navigationItems.length + 4 + index) * 50}ms`
                      : '0ms',
                  }}
                >
                  <item.icon className="w-5 h-5 text-gray-400 mt-0.5" />
                  <div className="flex-1">
                    <div className="flex items-center space-x-2">
                      <span className="text-sm font-medium text-gray-700">
                        {item.name}
                      </span>
                      {item.deprecated && (
                        <Badge variant="destructive" className="text-xs">
                          Deprecated
                        </Badge>
                      )}
                    </div>
                    <p className="text-xs text-gray-500 mt-1">
                      {item.description}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>

     
        <div className="border-t border-gray-200 p-4">
          <div className="flex items-center space-x-3">
            <Avatar className="h-10 w-10 rounded-full">
              {userImage ? (
                <img
                  src={userImage}
                  alt="Profile"
                  className="w-full h-full object-cover"
                />
              ) : (
                <AvatarFallback className="bg-gradient-to-br from-green-500 to-green-600 text-white w-full h-full">
                  {userInitials}
                </AvatarFallback>
              )}
            </Avatar>
            <div className="flex-1">
              <div className="text-sm font-medium text-gray-900">John Doe</div>
              <div className="text-xs text-gray-500">john@example.com</div>
            </div>
            <button
              onClick={() => handleDropdownItemClick('Sign Out')}
              className="p-2 rounded-lg hover:bg-gray-100 transition-colors duration-200"
            >
              <LogOut className="w-4 h-4 text-gray-400" />
            </button>
          </div>
        </div>
      </div>

      <style jsx>{`
        @keyframes ping {
          75%,
          100% {
            transform: scale(2);
            opacity: 0;
          }
        }

        .animate-ping {
          animation: ping 1s cubic-bezier(0, 0, 0.2, 1) infinite;
        }

        .animation-delay-200 {
          animation-delay: 200ms;
        }

        /* Custom spring animations */
        @keyframes springIn {
          0% {
            opacity: 0;
            transform: scale(0.9) translateY(-10px);
          }
          50% {
            transform: scale(1.02) translateY(2px);
          }
          100% {
            opacity: 1;
            transform: scale(1) translateY(0);
          }
        }

        /* Shimmer effect for badges */
        @keyframes shimmer {
          0% {
            background-position: -200% center;
          }
          100% {
            background-position: 200% center;
          }
        }

        .animate-shimmer {
          background: linear-gradient(
            90deg,
            transparent 25%,
            rgba(255, 255, 255, 0.3) 50%,
            transparent 75%
          );
          background-size: 200% 100%;
          animation: shimmer 2s infinite;
        }
      `}</style>
    </>
  );
};

export default Navbar;
