import { Link, useLocation } from 'react-router-dom';
import { MessageCircle, FileText, Settings, LogOut, Sparkles, User } from 'lucide-react';
import { cn } from '../lib/utils';
import { Avatar, Tooltip, ThemeToggle } from './ui';

const navigation = [
  { name: 'Chat', href: '/', icon: MessageCircle, description: 'AI conversations' },
  { name: 'Documents', href: '/documents', icon: FileText, description: 'Manage your files' },
  { name: 'Settings', href: '/settings', icon: Settings, description: 'App preferences' },
];

export default function Sidebar() {
  const location = useLocation();

  const handleLogout = () => {
    localStorage.removeItem('token');
    window.location.href = '/login';
  };

  // Get username from localStorage or token (simplified)
  const username = localStorage.getItem('username') || 'User';

  return (
    <div className="flex flex-col w-64 bg-[var(--background)] border-r border-[var(--border)] h-full">
      {/* Header */}
      <div className="flex items-center h-16 px-4 border-b border-[var(--border)]">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 bg-gradient-to-r from-[var(--primary)] to-blue-600 rounded-lg flex items-center justify-center">
            <Sparkles className="h-4 w-4 text-white" />
          </div>
          <h1 className="text-xl font-bold text-[var(--foreground)]">RAG Chat</h1>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4 space-y-2">
        {navigation.map((item) => {
          const Icon = item.icon;
          const isActive = location.pathname === item.href;
          
          return (
            <Tooltip key={item.name} content={item.description} position="right">
              <Link
                to={item.href}
                className={cn(
                  'flex items-center px-4 py-3 text-sm rounded-xl transition-all duration-200 group',
                  isActive
                    ? 'bg-[var(--primary)] text-white shadow-lg'
                    : 'text-[var(--muted-foreground)] hover:bg-[var(--muted)] hover:text-[var(--foreground)]'
                )}
              >
                <Icon className={cn(
                  'w-5 h-5 mr-3 transition-transform duration-200',
                  isActive ? 'text-white' : 'group-hover:scale-110'
                )} />
                <span className="font-medium">{item.name}</span>
                {isActive && (
                  <div className="ml-auto w-2 h-2 bg-white rounded-full animate-pulse" />
                )}
              </Link>
            </Tooltip>
          );
        })}
      </nav>

      {/* User Section */}
      <div className="p-4 border-t border-[var(--border)]">
        <div className="flex items-center space-x-3 mb-3 p-3 bg-[var(--muted)] rounded-xl">
          <Avatar
            fallback={username}
            size="sm"
            className="bg-gradient-to-r from-[var(--primary)] to-blue-600 text-white"
          />
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-[var(--foreground)] truncate">
              {username}
            </p>
            <p className="text-xs text-[var(--muted-foreground)]">
              Online
            </p>
          </div>
        </div>
        
        <div className="flex items-center justify-between px-4 py-2">
          <ThemeToggle />
        </div>
        
        <Tooltip content="Sign out of your account" position="right">
          <button
            onClick={handleLogout}
            className="flex items-center w-full px-4 py-3 text-sm text-[var(--muted-foreground)] rounded-xl hover:bg-red-500/10 hover:text-red-400 transition-all duration-200 group"
          >
            <LogOut className="w-5 h-5 mr-3 group-hover:scale-110 transition-transform duration-200" />
            <span className="font-medium">Sign Out</span>
          </button>
        </Tooltip>
      </div>
    </div>
  );
}