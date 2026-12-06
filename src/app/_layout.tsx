import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

export default function RootLayout() {
  return (
    <>
      <Stack screenOptions={{ headerTintColor: '#5CB85C' }}>
        <Stack.Screen name="index" options={{ title: 'conduit' }} />
      </Stack>
      <StatusBar style="auto" />
    </>
  );
}
