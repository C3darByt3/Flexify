import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Text } from 'react-native';
import { Pressable } from 'react-native';
import { Link } from 'expo-router';
import { Slot } from 'expo-router';

//creating react query client
const queryClient = new QueryClient();

//Root component for the app
export default function RootLayout() {
  return (
    <QueryClientProvider client={queryClient}>
      <Slot />
    </QueryClientProvider>
  );
}


