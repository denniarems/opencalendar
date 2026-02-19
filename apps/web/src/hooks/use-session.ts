import { useQuery } from "convex/react";

import { api } from "@opencalendar/backend/convex/_generated/api";

export function useSession() {
  const session = useQuery(api.auth.getCurrentUser);
  return session;
}
