import { Tabs } from 'expo-router';

// Default tab bar for now — restyled to the design (height 80, primaryContainer pill,
// bordered surface) in M2.8.
export default function AppLayout() {
  return (
    <Tabs screenOptions={{ headerShown: false }}>
      <Tabs.Screen name="index" options={{ title: 'Dashboard' }} />
      <Tabs.Screen name="tasks" options={{ title: 'Tasks' }} />
      <Tabs.Screen name="categories" options={{ title: 'Categories' }} />
    </Tabs>
  );
}
