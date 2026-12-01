import { avatarUrl } from '../../services/assetUrl';
import WorkspaceSearch from './WorkspaceSearch';
import React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Menu, Sun, Moon, Bell, PanelLeft } from 'lucide-react';
import { toggleSidebar, toggleMobileSidebar, toggleTheme } from '../../redux/slices/uiSlice';
import { useNavigate } from 'react-router-dom';
import { getInitials } from '../../utils/cn';

export default function Navbar() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector((s) => s.auth);
  const { theme, sidebarOpen } = useSelector((s) => s.ui);
  const { unreadCount } = useSelector((s) => s.notifications);

  return (
    <header className="h-16 border-b border-border bg-card/80 backdrop-blur-sm flex items-center gap-4 px-4 md:px-6 flex-shrink-0 sticky top-0 z-30">
      {/* Desktop sidebar toggle */}
      <button
        onClick={() => dispatch(toggleSidebar())}
        className="hidden md:flex items-center justify-center w-8 h-8 rounded-lg hover:bg-accent transition-colors text-muted-foreground hover:text-foreground"
      >
        <PanelLeft size={18} />
      </button>

      {/* Mobile menu button */}
      <button
        onClick={() => dispatch(toggleMobileSidebar())}
        className="md:hidden flex items-center justify-center w-8 h-8 rounded-lg hover:bg-accent transition-colors text-muted-foreground"
      >
        <Menu size={18} />
      </button>

      <WorkspaceSearch />

      <div className="flex items-center gap-2 ml-auto">
        {/* Theme toggle */}
        <button
          onClick={() => dispatch(toggleTheme())}
          className="w-9 h-9 flex items-center justify-center rounded-lg hover:bg-accent transition-colors text-muted-foreground hover:text-foreground"
        >
          {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
        </button>

        {/* Notifications */}
        <button
          aria-label={`Notifications, ${unreadCount} unread`}
          onClick={() => navigate('/notifications')}
          className="relative w-9 h-9 flex items-center justify-center rounded-lg hover:bg-accent transition-colors text-muted-foreground hover:text-foreground"
        >
          <Bell size={18} />
          {unreadCount > 0 && (
            <span className="absolute -right-1 -top-1 min-w-4 rounded-full bg-brand-700 px-1 text-center text-[10px] font-bold leading-4 text-white">
              {unreadCount > 99 ? '99+' : unreadCount}
            </span>
          )}
        </button>

        {/* Avatar */}
        <button
          onClick={() => navigate('/profile')}
          className="w-9 h-9 rounded-full bg-brand-600 flex items-center justify-center text-white text-sm font-semibold overflow-hidden ring-2 ring-transparent hover:ring-primary transition-all"
        >
          {user?.avatar ? (
            <img src={avatarUrl(user.avatar)} alt={user.name} className="w-full h-full object-cover" />
          ) : (
            <span>{getInitials(user?.name)}</span>
          )}
        </button>
      </div>
    </header>
  );
}
