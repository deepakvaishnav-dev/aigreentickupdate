import React from 'react';
import { Link } from 'react-router-dom';
import { MoreHorizontal } from 'lucide-react';
import { PopoverItem } from './types';

interface MoreDropdownProps {
  items: PopoverItem[];
  mounted: boolean;
  dropdownOpen: string | null;
  onDropdownToggle: (dropdown: string | null) => void;
}

export const MoreDropdown: React.FC<MoreDropdownProps> = ({
  items,
  mounted,
  dropdownOpen,
  onDropdownToggle,
}) => {
  return (
    <div className="relative inline-block text-left">
      {/* Trigger Button */}
      <button
        className={`p-2 rounded-lg text-gray-600 hover:text-gray-900 transition-all duration-300 ease-out hover:scale-105 hover:bg-gray-100 hover:shadow-lg group transform hover:-translate-y-0.5 focus:outline-none focus:ring-2 focus:ring-green-400 sm:p-2 ${
          mounted ? 'opacity-100 translate-x-0' : 'opacity-0 translate-x-10'
        }`}
        onClick={() =>
          onDropdownToggle(dropdownOpen === 'more' ? null : 'more')
        }
        type="button"
        style={{ transitionDelay: mounted ? '450ms' : '0ms' }}
      >
        <MoreHorizontal
          className={`w-5 h-5 cursor-pointer transition-all duration-300 ease-out sm:w-4 sm:h-4 ${
            dropdownOpen === 'more'
              ? 'rotate-90 scale-110'
              : 'group-hover:rotate-90 group-hover:scale-110'
          }`}
        />
      </button>

      {/* Dropdown */}
      <div
        className={`absolute right-0 mt-2 w-64 sm:w-56 bg-white rounded-xl shadow-xl border border-gray-200 z-50 transition-all duration-300 ease-out transform origin-top-right 
        ${dropdownOpen === 'more'
          ? 'opacity-100 scale-100 translate-y-0'
          : 'opacity-0 scale-95 -translate-y-2 pointer-events-none'
        }`}
      >
        {items.map((item, index) => (
          <Link
            key={item.name}
            to={item.href}
            className={`w-full flex items-center px-4 py-3 text-sm text-gray-700 hover:bg-gradient-to-r hover:from-green-50 hover:to-green-100 hover:text-green-600 transition-all duration-200 ease-out group
              ${dropdownOpen === 'more'
                ? 'opacity-100 translate-x-0'
                : 'opacity-0 -translate-x-4'
            }`}
            style={{
              transitionDelay:
                dropdownOpen === 'more' ? `${index * 50}ms` : '0ms',
            }}
          >
            <item.icon className="w-5 h-5 mr-3 transition-all duration-200 ease-out group-hover:scale-110 group-hover:rotate-12 sm:w-4 sm:h-4" />
            <div className="flex-1">
              <div className="font-medium transition-transform duration-200 ease-out group-hover:translate-x-1">
                {item.name}
              </div>
              <div className="text-xs text-gray-500 mt-0.5">
                {item.description}
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
};
