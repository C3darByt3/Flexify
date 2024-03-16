import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Slot } from "expo-router";

//creating react query client
const queryClient = new QueryClient();

//  Root component for the app
//  All child routes will be rendered in <Slot/
export default function RootLayout() {
  return (
    <QueryClientProvider client={queryClient}>
      <Slot />
    </QueryClientProvider>
  );
}
