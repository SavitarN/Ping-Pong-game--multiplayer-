import React, { useEffect, useState } from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { StackScreenProps } from '@react-navigation/stack';
import { RootStackParamList } from '../App';
//  socket.ts exporting io instance
import { socket } from '../socket';
type Props = StackScreenProps<RootStackParamList, 'Lobby'>;

const LobbyScreen: React.FC<Props> = ({ route, navigation }) => {
  const { roomId, username } = route.params;
  console.log(roomId);
  console.log(username);
  const [users, setUsers] = useState<string[]>([username]);
  const [ready, setReady] = useState(true);

  // Listen for other players joining
  useEffect(() => {
    // When a new user joins
    socket.on('userJoined', (newUser: string) => {
      setUsers(prev => {
        if (!prev.includes(newUser)) return [...prev, newUser];
        return prev;
      });
    });

    // Optionall server can tell when both are ready
    socket.on('bothReady', () => {
      setReady(true);
    });

    return () => {
      socket.off('userJoined');
      socket.off('bothReady');
    };
  }, []);

  const handlePlay = () => {
    if (users.length === 2) {
      // Notify server that this player is ready
      socket.emit('playerReady', { roomId, username });

      // Navigate to PlayingScreen with current users
      navigation.navigate('Playing', { roomId, users });
    }
  };

  return (
    <View style={styles.container}>
      <View>
        <Text style={styles.title}>Room ID : {roomId}</Text>
        <Text style={styles.title}>User : {username}</Text>
      </View>

      <View style={styles.userContainer}>
        <Text style={styles.user}>Player 1: {users[0]}</Text>
        <Text style={styles.user}>
          Player 2: {users[1] ? users[1] : 'Waiting for player...'}
        </Text>
      </View>

      <Pressable
        style={[styles.btn, users.length < 2 && styles.disabled]}
        onPress={handlePlay}
        disabled={users.length < 2}
      >
        <Text style={styles.btnText}>Play</Text>
      </Pressable>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#1E3A8A',
  },
  title: {
    fontSize: 24,
    fontWeight: '600',
    marginBottom: 30,
    color: 'yellow',
  },
  userContainer: {
    marginBottom: 40,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'yellow',
    borderRadius: 30,
    padding: 30,
    width: '100%',
  },
  user: {
    fontSize: 20,
    marginVertical: 10,
    color: 'yellow',
  },
  btn: {
    backgroundColor: '#2563eb',
    paddingVertical: 15,
    paddingHorizontal: 40,
    borderRadius: 10,
  },
  disabled: {
    backgroundColor: '#555',
  },
  btnText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 16,
  },
});

export default LobbyScreen;
