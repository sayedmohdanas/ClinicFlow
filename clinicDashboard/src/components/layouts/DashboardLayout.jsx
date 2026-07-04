import React from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from '../molecules/Sidebar';
import { Bell, Search, Hospital } from 'lucide-react';
import { useSelector } from 'react-redux';

export const DashboardLayout = () => {
  const { clinic } = useSelector((state) => state.auth);

  return (
    <div className="app-container">
      {/* Sidebar Navigation Panel */}
      <Sidebar />

      {/* Main App Workspace */}
      <div className="main-content">
        <header className="top-bar glass">
          <div className="search-main">
            <Search size={16} style={{ color: 'var(--text-secondary)' }} />
            <input type="text" placeholder="Global search (Cmd + K)..." disabled />
          </div>

          <div className="header-actions">
            {clinic && (
              <div className="clinic-indicator" style={{ 
                display: 'flex', 
                alignItems: 'center', 
                gap: '8px', 
                padding: '6px 12px', 
                background: 'var(--primary-glow)', 
                borderRadius: '20px', 
                color: 'var(--primary)', 
                fontSize: '13px', 
                fontWeight: 600 
              }}>
                <Hospital size={16} />
                <span>{clinic.name}</span>
              </div>
            )}
            
            <button className="icon-btn" title="Notifications">
              <Bell size={18} />
            </button>
          </div>
        </header>

        {/* Content Outlet scroll zone */}
        <main className="content-scroll">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
