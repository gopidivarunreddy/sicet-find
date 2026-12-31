import React, { useState } from 'react';
import { AmbientBackground } from './AmbientBackground';
import {
  AppFooter,
  DesktopSidebar,
  GlobalBannersAndToast,
  MobileBottomDock
} from './NavigationChrome';
import { TopNavbar } from './TopNavbar';

export const AppLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  return (
    <div className="relative min-h-screen flex flex-col">
      <AmbientBackground />
      <TopNavbar onToggleSidebar={() => setSidebarCollapsed((c) => !c)} />
      <GlobalBannersAndToast />

      <div className="mx-auto flex w-full max-w-[1440px] flex-1 gap-6 px-3 pt-5 sm:px-6">
        <DesktopSidebar sidebarCollapsed={sidebarCollapsed} />
        <main className="min-w-0 flex-1">{children}</main>
      </div>

      <AppFooter />
      <MobileBottomDock />
    </div>
  );
};
