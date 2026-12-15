import { AppActionsContext } from './appActionsContext';

export function AppActionsProvider({ value, children }) {
  return <AppActionsContext.Provider value={value}>{children}</AppActionsContext.Provider>;
}
