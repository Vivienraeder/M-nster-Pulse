import { createContext, useContext } from 'react';

// Selected reporting date, shared by Overview and the channel pages
export const DateCtx = createContext(null);
export const useSelectedDate = () => useContext(DateCtx);
