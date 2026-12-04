
import { Stack } from 'expo-router';
import { ThemeProvider } from '@/hooks/useTheme';
import {
  QueryClient,
  QueryClientProvider,
} from '@tanstack/react-query';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      staleTime: 30_000,
      refetchOnWindowFocus: false,
    },
  },
});

export default function RootLayout() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <Stack screenOptions={{ headerShown: false }}>
          <Stack.Screen name="(tabs)" />

          <Stack.Screen
            name="reminder/new"
            options={{ presentation: 'modal' }}
          />

          <Stack.Screen
            name="reminder/edit"
            options={{ presentation: 'modal' }}
          />
        </Stack>
      </ThemeProvider>
    </QueryClientProvider>
  );
}
