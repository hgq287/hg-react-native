import React, {createContext, useContext} from 'react';

// True while the offline or pending-sync banner covers the top of the screen.
// Screens with an always-dark top, such as Welcome, use this so the status bar
// icons stay readable against the light banner background.
const TopBannerContext = createContext(false);

export function TopBannerProvider({
  visible,
  children,
}: {
  visible: boolean;
  children: React.ReactNode;
}) {
  return (
    <TopBannerContext.Provider value={visible}>
      {children}
    </TopBannerContext.Provider>
  );
}

export function useTopBannerVisible(): boolean {
  return useContext(TopBannerContext);
}
