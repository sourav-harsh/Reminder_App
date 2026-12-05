import { Tabs } from 'expo-router';
import { Bell, Plug, Sun, Moon } from 'lucide-react-native';
import { useTheme } from '@/hooks/useTheme';
import { TouchableOpacity } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { Image } from 'react-native';

function ThemeToggleButton({ onPress, isDark }: { onPress: () => void; isDark: boolean }) {
  return (
    <TouchableOpacity
      onPress={onPress}
      style={{ padding: 8, marginRight: 12 }}
      activeOpacity={0.8}
    >
      {isDark ? <Sun size={22} color={'#fbbf24'} /> : <Moon size={22} color={'#64748b'} />}
    </TouchableOpacity>
  );
}

function Logo() {
  const { resolved } = useTheme();
  const isDark = resolved === 'dark';
  return (
    <Image
      source={require('@/assets/icon.png')}
      style={{ width: 28, height: 28, marginLeft: 8, marginRight: 8 }}
      resizeMode="contain"
    />
  );
}

export default function TabLayout() {
  const { resolved, toggle } = useTheme();
  const isDark = resolved === 'dark';

  return (
    <>
    <StatusBar style={isDark ? 'light' : 'dark'} />
    <Tabs
      screenOptions={({ route }) => ({
        tabBarActiveTintColor: isDark ? '#818cf8' : '#4f46e5',
        tabBarInactiveTintColor: isDark ? '#94a3b8' : '#64748b',
        tabBarStyle: {
          backgroundColor: isDark ? '#0f172a' : '#ffffff',
          borderTopColor: isDark ? '#1e293b' : '#e2e8f0',
          height: 64,
          paddingBottom: 8,
        },
        tabBarLabelStyle: { fontSize: 11, fontWeight: '600' },
        headerRight: () => <ThemeToggleButton onPress={toggle} isDark={isDark} />,
        headerLeft: () => <Logo />,
        headerStyle: {
          backgroundColor: isDark ? '#0f172a' : '#ffffff',
          borderBottomWidth: 1,
          borderBottomColor: isDark ? '#1e293b' : '#e2e8f0',
        },
        headerTintColor: isDark ? '#f8fafc' : '#0f172a',
      })}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Dashboard',
          tabBarIcon: ({ focused, color }) => (
            <Bell size={24} color={color} fill={focused ? color : 'transparent'} strokeWidth={2} />
          ),
        }}
      />
      <Tabs.Screen
        name="integrations"
        options={{
          title:'Integrations',
          tabBarIcon: ({ focused, color }) => (
            <Plug size={24} color={color} fill={focused ? color : 'transparent'} strokeWidth={2} />
          ),
        }}
      />
    </Tabs>
    </>
  );
}