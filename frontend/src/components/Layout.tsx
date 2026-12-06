import React from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import Header from './Header';
import WelcomeModal from './onboarding/WelcomeModal';
import SpotlightTour from './onboarding/SpotlightTour';
import HelpDrawer from './HelpDrawer';

export default function Layout() {
  return (
    <div className="flex h-screen w-screen overflow-hidden bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      {/* Sidebar: Persistent on desktop, drawer on mobile/tablet */}
      <Sidebar />

      {/* Main Container: Flex column, min-w-0 prevents blowout */}
      <div className="flex-1 min-w-0 flex flex-col h-full overflow-hidden">
        {/* Top Bar Navigation */}
        <Header />

        {/* Scrollable Page Body: Responsive dynamic padding and adaptive container */}
        <main className="flex-1 min-w-0 overflow-y-auto px-3.5 py-4 sm:px-6 sm:py-6 lg:px-8 lg:py-8 scroll-smooth">
          <div className="w-full max-w-[1560px] mx-auto min-w-0 pb-16">
            <Outlet />
          </div>
        </main>
      </div>

      {/* Global Interactive Overlays */}
      <WelcomeModal />
      <SpotlightTour />
      <HelpDrawer />
    </div>
  );
}
