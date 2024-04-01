import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Slot } from "expo-router";
import { GestureHandlerRootView } from "react-native-gesture-handler";

//creating react query client
import React from "react";

const queryClient = new QueryClient();

//  Root component for the app
//  All child routes will be rendered in <Slot/>
// Make sure to define margins and padding in the child components!
export default function RootLayout() {
  console.log("mounting root layout");
  return (
    <QueryClientProvider client={queryClient}>
      <Slot />
    </QueryClientProvider>
  );
}
