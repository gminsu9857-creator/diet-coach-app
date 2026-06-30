"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { UserProfile } from "./types";
import { ProfileStorage } from "./storage";

/** Loads the profile from localStorage; redirects to /profile if missing. */
export function useProfile() {
  const router = useRouter();
  const [profile, setProfile] = useState<UserProfile | null | undefined>(undefined);

  useEffect(() => {
    const p = ProfileStorage.get();
    if (!p) {
      router.replace("/profile");
      return;
    }
    // Reading localStorage must happen post-mount (SSR has no window); this is
    // the one-time client/external-store sync this rule's heuristic misfires on.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setProfile(p);
  }, [router]);

  return profile; // undefined = loading, null = redirecting, UserProfile = ready
}
