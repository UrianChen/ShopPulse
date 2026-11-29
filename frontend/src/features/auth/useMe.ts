import { useQuery, type QueryClient } from '@tanstack/react-query';
import { api } from '../../lib/api';
import { keys } from '../../lib/queries';
import type { CurrentUser } from '../../lib/types';

/** The signed-in user (null once signed out); the shell loads it first, pages read the cache. */
export function useMe() {
  return useQuery({
    queryKey: keys.me,
    queryFn: () => api<CurrentUser | null>('/auth/me'),
    staleTime: Infinity,
    refetchOnWindowFocus: false,
  });
}

export function useIsAdmin() {
  return useMe().data?.role === 'admin';
}

/**
 * Switches the signed-in user: drops every cached response of the previous session, so nothing
 * one user loaded is shown to the next, and stores the new user (or null for the sign-in page).
 */
export function switchUser(client: QueryClient, user: CurrentUser | null) {
  client.removeQueries({ predicate: query => query.queryKey[0] !== keys.me[0] });
  client.setQueryData(keys.me, user);
}
