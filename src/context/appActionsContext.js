import { createContext, useContext } from 'react';

export const AppActionsContext = createContext({
  openSuggestModal: () => {},
});

export function useAppActions() {
  return useContext(AppActionsContext);
}
