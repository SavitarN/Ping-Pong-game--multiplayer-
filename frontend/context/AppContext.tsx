import React, { createContext, useContext, useState, ReactNode } from 'react';

type AppContextType = {
  username: string;
  setUsername: (name: string) => void;
  userRoomId: string;
  setUserRoomId: (id: string) => void;
};

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: ReactNode }> = ({
  children,
}) => {
  const [username, setUsername] = useState('');
  const [userRoomId, setUserRoomId] = useState('');

  return (
    <AppContext.Provider
      value={{ username, setUsername, userRoomId, setUserRoomId }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useAppContext = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useAppContext must be used within AppProvider');
  }
  return context;
};
