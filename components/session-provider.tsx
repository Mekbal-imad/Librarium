"use client";

import { createContext, useContext, ReactNode, useState, useEffect, useRef } from "react";
import { authClient } from "@/lib/auth-client";

type Session = typeof authClient.$Infer.Session;

interface SessionContextType {
  session: Session | null;
}

const SessionContext = createContext<SessionContextType | undefined>(undefined);

export function SessionProvider({
  children,
  initialSession,
}: {
  children: ReactNode;
  initialSession: Session | null;
}) {
  // Start with the server-fetched session to avoid initial API call
  const [session, setSession] = useState<Session | null>(initialSession);
  const hasInitialized = useRef(false);
  
  // Only use the hook for reactivity (e.g., when signing out)
  // The hook uses nanostores which should be cached, but we prefer the initial session
  const { data: hookSession } = authClient.useSession();
  
  // Update session when hook session changes (for sign out, etc.)
  // But only after initial mount to avoid overriding the server session
  useEffect(() => {
    if (!hasInitialized.current) {
      hasInitialized.current = true;
      // Set initial session from server, hook will sync later if needed
      return;
    }
    
    // After initial mount, sync with hook for reactivity
    if (hookSession !== undefined) {
      setSession(hookSession);
    }
  }, [hookSession]);

  return (
    <SessionContext.Provider value={{ session }}>
      {children}
    </SessionContext.Provider>
  );
}

export function useSession() {
  const context = useContext(SessionContext);
  if (context === undefined) {
    throw new Error("useSession must be used within a SessionProvider");
  }
  return context.session;
}

