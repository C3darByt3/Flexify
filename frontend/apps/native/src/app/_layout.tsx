import {Slot} from 'expo-router';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

//creating react query client
const queryClient = new QueryClient();

//Root component for the app
export default function Page() {
  return (
    <QueryClientProvider client={queryClient}>//
      <Slot/>//Child routes will be rendered here
    </QueryClientProvider>
  );
}


