import React from "react";
import { Redirect, Slot } from "expo-router";
import { useAuth } from "@/providers/AuthProvider";
import LoadingIndicator from "@/components/LoadingIndicator";

export default function AppLayout() {
  const { session, isLoading } = useAuth();

  if (isLoading) {
    return <LoadingIndicator />;
  }

  if (!session) {
    return <Redirect href="/auth/" />;
  }

  return <Slot />;
}
