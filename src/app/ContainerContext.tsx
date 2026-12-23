import React, {createContext, useContext} from 'react';

import type {AppContainer} from './container';

const ContainerContext = createContext<AppContainer | null>(null);

type Props = {
  container: AppContainer;
  children: React.ReactNode;
};

export function ContainerProvider({container, children}: Props) {
  return (
    <ContainerContext.Provider value={container}>
      {children}
    </ContainerContext.Provider>
  );
}

export function useContainer(): AppContainer {
  const container = useContext(ContainerContext);
  if (!container) {
    throw new Error('useContainer must be used inside ContainerProvider.');
  }
  return container;
}
