import {
  GestureDetector,
  GestureHandlerRootView,
} from 'react-native-gesture-handler';

import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import GameJoinScreen from './screens/GameJoinScreen';
import PlayingScreen from './screens/PlayingScreen';
import LobbyScreen from './screens/LobbyScreen';
import { AppProvider } from './context/AppContext';
export type RootStackParamList = {
  GameJoin: undefined;
  Lobby: { roomId: string; username: string; isCreator: boolean };
  Playing: { roomId: string; users: string[] };
};

const Stack = createStackNavigator<RootStackParamList>();
function App() {
  return (
    <AppProvider>
      <NavigationContainer>
        <Stack.Navigator initialRouteName="GameJoin">
          <Stack.Screen
            name="GameJoin"
            component={GameJoinScreen}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="Lobby"
            component={LobbyScreen}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="Playing"
            component={PlayingScreen}
            options={{ headerShown: false }}
          />
        </Stack.Navigator>
      </NavigationContainer>
    </AppProvider>
  );
}

export default App;
