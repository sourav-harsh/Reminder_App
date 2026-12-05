
import { Stack } from 'expo-router';
import { ThemeProvider, useTheme } from '@/hooks/useTheme';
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

function RootNavigator() {
  const { resolved } = useTheme();
const isDark = resolved === 'dark';

  return (
    <QueryClientProvider client={queryClient}>
    
        <Stack screenOptions={{ headerShown: false,  animation: 'slide_from_right',gestureEnabled: true, contentStyle: {
          backgroundColor: isDark ? '#0f172a' : '#f8fafc',
        }, }}>
          <Stack.Screen name="(tabs)" />

          <Stack.Screen
            name="reminder/new"
            options={{ presentation: 'transparentModal' }}
          />

          <Stack.Screen
            name="reminder/edit"
            options={{ presentation: 'modal' }}
          />
        </Stack>
    
    </QueryClientProvider>
  );
}

// 2. Keep the providers in RootLayout
export default function RootLayout() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <RootNavigator />
      </ThemeProvider>
    </QueryClientProvider>
  );
}
