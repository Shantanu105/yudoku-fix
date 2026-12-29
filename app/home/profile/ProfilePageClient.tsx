"use client";

import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useSession } from "next-auth/react";
import { toast } from "sonner";
import { ProfileSkeleton } from "./ProfileSkeleton";
import ProfileClient, { type ProfileData } from "./ProfileClient";

async function getProfile() {
  const response = await fetch("/api/profile", { cache: "no-store" });
  if (!response.ok) {
    throw new Error("Failed to load profile");
  }
  return (await response.json()) as ProfileData;
}

export default function ProfilePageClient() {
  const { data: session, status } = useSession();
  const {
    data: profileData = null,
    isLoading,
    error,
  } = useQuery({
    queryKey: ["profile"],
    queryFn: getProfile,
    enabled: status === "authenticated",
  });

  useEffect(() => {
    if (error) toast.error("Failed to load profile");
  }, [error]);

  if (status === "loading" || isLoading) {
    return <ProfileSkeleton />;
  }

  if (error) {
    return (
      <div className="min-h-screen bg-background text-foreground">
        <div className="mx-auto max-w-5xl px-6 py-12 sm:px-8">
          <div className="rounded-xl border border-border bg-card p-8 text-center">
            <h2 className="mb-2 text-xl font-medium text-foreground">
              Error loading profile
            </h2>
            <p className="text-muted-foreground">Please try refreshing.</p>
          </div>
        </div>
      </div>
    );
  }

  return <ProfileClient profileData={profileData} session={session} />;
}
