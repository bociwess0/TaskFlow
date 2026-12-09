"use client";

import { MutationCache, QueryCache, QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useState, type ReactNode } from "react";
import { isAuthRoute } from "@/lib/session";
import { isClientError, isUnauthorizedError } from "@/services/api-error";
import { clearMockSession } from "@/services/auth-service";

const MAX_RETRIES = 3;

/**
 * A 401 from any request means the session is gone (e.g. a cookie of a user that no longer
 * exists): the session and cached data are cleared and the user goes to sign in. On the public
 * pages a 401 is an answer to show (e.g. a wrong password), so it's left to the form.
 */
function handleUnauthorized(error: unknown, queryClient: QueryClient) {
  if (!isUnauthorizedError(error) || isAuthRoute(window.location.pathname)) return;
  clearMockSession();
  queryClient.clear();
  const next = `${window.location.pathname}${window.location.search}`;
  window.location.replace(`/login?next=${encodeURIComponent(next)}`);
}

export function QueryProvider({ children }: { children: ReactNode }) {
  const [queryClient] = useState(() => {
    const client: QueryClient = new QueryClient({
      queryCache: new QueryCache({ onError: (error) => handleUnauthorized(error, client) }),
      mutationCache: new MutationCache({ onError: (error) => handleUnauthorized(error, client) }),
      defaultOptions: {
        queries: {
          staleTime: 60 * 1000,
          refetchOnWindowFocus: false,
          // A client error (missing resource, not signed in, no access) won't change on retry;
          // other errors keep the default retries.
          retry: (failureCount, error) => !isClientError(error) && failureCount < MAX_RETRIES,
        },
      },
    });
    return client;
  });

  return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
}
