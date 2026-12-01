import React, { useEffect } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from '../components/layout/Sidebar';
import Navbar from '../components/layout/Navbar';
import MobileSidebar from '../components/layout/MobileSidebar';
import { subscribeToInbox } from '../services/notification.service';
import { fetchNotifications } from '../redux/slices/notificationSlice';
import { useDispatch, useSelector } from 'react-redux';
import { cn } from '../utils/cn';

export default function DashboardLayout() {
  const dispatch = useDispatch();
  const token = useSelector((s) => s.auth.token);
  const { sidebarOpen } = useSelector((s) => s.ui);

  useEffect(() => {
    const refresh = () => {
      if (!document.hidden) dispatch(fetchNotifications());
    };
    refresh();
    const unsubscribe = subscribeToInbox(token, () => dispatch(fetchNotifications({ refresh: true })));
    const timer = window.setInterval(refresh, 30000);
    document.addEventListener('visibilitychange', refresh);
    window.addEventListener('focus', refresh);
    return () => {
      unsubscribe();
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', refresh);
      window.removeEventListener('focus', refresh);
    };
  }, [dispatch, token]);

  return (
    <div className="workspace-shell flex h-screen bg-background overflow-hidden">
      {/* Desktop Sidebar */}
      <Sidebar />

      {/* Mobile Sidebar Overlay */}
      <MobileSidebar />

      {/* Main content */}
      <div
        className={cn(
          'flex flex-col flex-1 overflow-hidden transition-all duration-300',
          sidebarOpen ? 'md:ml-64' : 'md:ml-0'
        )}
      >
        <Navbar />
        <main className="flex-1 overflow-y-auto p-4 md:p-6 lg:p-8">
          <div className="max-w-7xl mx-auto animate-fade-in">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
