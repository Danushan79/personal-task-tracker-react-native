import { Tabs } from 'expo-router';

import { AppTabBar } from '@/components/app/tab-bar';

export default function AppLayout() {
  return (
    <Tabs screenOptions={{ headerShown: false }} tabBar={(props) => <AppTabBar {...props} />}>
      <Tabs.Screen name="index" options={{ title: 'Dashboard' }} />
      <Tabs.Screen name="tasks" options={{ title: 'Tasks' }} />
      <Tabs.Screen name="categories" options={{ title: 'Categories' }} />
    </Tabs>
  );
}
