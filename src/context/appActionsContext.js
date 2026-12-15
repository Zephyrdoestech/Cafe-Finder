import { createContext, useContext } from 'react';

export const AppActionsContext = createContext({
  openMoodFinder: () => {},
  openSuggestModal: () => {},
});

export function useAppActions() {
  return useContext(AppActionsContext);
}
