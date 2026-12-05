import type { ReactNode } from "react";

type AppProvidersProps = {
  children: ReactNode;
};

// Global client providers are added here in later phases.
export function AppProviders({ children }: AppProvidersProps) {
  return <>{children}</>;
}
