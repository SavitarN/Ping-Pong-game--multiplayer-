import React, { useEffect, useState } from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { StackScreenProps } from '@react-navigation/stack';
import { RootStackParamList } from '../App';
import { socket } from '../socket';
import { useAppContext } from '../context/AppContext';

type Props = StackScreenProps<RootStackParamList, 'Lobby'>;

const LobbyScreen: React.FC<Props> = ({ route, navigation }) => {
  const { roomId, username } = route.params;

  const [users, setUsers] = useState<string[]>([]);

  // context
  const { setUsername, setUserRoomId, userRoomId, setPlayerNumber} = useAppContext();

  const [readyPlayers, setReadyPlayers] = useState<string[]>([]);

  console.log('room id', userRoomId);
  const handlePlay = () => {
    if (users.length === 2) {
      socket.emit('playerReady', { roomId, username });
    }
  };

  const renderReadyBadge = (player: string | undefined) => {
    if (!player) return null;

    const isReady = readyPlayers.includes(player);
    return isReady ? (
      <View style={styles.readyBadge}>
        <Text style={styles.readyText}>Ready</Text>
      </View>
    ) : null;
  };

  useEffect(() => {
    setUsername(username);
    setUserRoomId(roomId);
    socket.emit('joinRoom', { roomId, username });
    socket.on('roomCreated', ({ users }) => {
      setUsers(users.map(u => u.username));
    });

    // When anyone joins (both Player 1 and Player 2 will get this)
    socket.on('roomUpdated', ({ users }) => {
      const usernames = users.map(u => u.username);
      setUsers(usernames);

      if (usernames[0] === username) {
        setPlayerNumber(1);
      } else {
        setPlayerNumber(2);
      }
    });

    socket.on('bothReady', () => {
      navigation.navigate('Playing', { roomId, users });
    });
    return () => {
      socket.off('roomCreated');
      socket.off('roomUpdated');
      socket.off('readyUpdate');
      socket.off('bothReady');
    };
  }, [roomId, username, navigation, setUsername, setUserRoomId]);

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}> Ping Pong Game</Text>
        <View style={styles.roomCard}>
          <Text style={styles.roomLabel}>Room ID</Text>
          <Text style={styles.roomId}>{roomId}</Text>
        </View>
      </View>

      {/* Players */}
      <View style={styles.playersSection}>
        <Text style={styles.sectionTitle}>Players</Text>

        <View style={styles.playerCard}>
          <Text style={styles.playerNumber}>Player 1</Text>
          <Text style={styles.playerName}>{users[0]}</Text>
          {renderReadyBadge(users[0])}
        </View>

        <Text style={styles.vs}>VS</Text>

        <View style={styles.playerCard}>
          <Text style={styles.playerNumber}>Player 2</Text>
          {users[1] ? (
            <>
              <Text style={styles.playerName}>{users[1]}</Text>
              {renderReadyBadge(users[1])}
            </>
          ) : (
            <Text style={styles.waitingText}>Waiting for player...</Text>
          )}
        </View>
      </View>

      {/* Play Button */}
      <Pressable
        style={[styles.playButton, users.length < 2 && styles.disabledButton]}
        onPress={handlePlay}
        disabled={users.length < 2}
      >
        <Text style={styles.playButtonText}>
          {users.length < 2 ? 'Waiting...' : 'Start Game'}
        </Text>
      </Pressable>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1a1a2e',
    padding: 20,
    justifyContent: 'space-between',
  },
  header: {
    alignItems: 'center',
    marginTop: 60,
  },
  title: {
    fontSize: 30,
    fontWeight: 'bold',
    color: '#ffffff',
    marginBottom: 30,
  },
  roomCard: {
    backgroundColor: '#16213e',
    padding: 20,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: '#0f3460',
  },
  roomLabel: {
    fontSize: 14,
    color: '#a0a0a0',
    textAlign: 'center',
  },
  roomId: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#ffd700',
    textAlign: 'center',
    marginTop: 5,
  },
  playersSection: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sectionTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#ffffff',
    marginBottom: 30,
  },
  playerCard: {
    backgroundColor: '#16213e',
    padding: 25,
    borderRadius: 15,
    width: '100%',
    alignItems: 'center',
    marginVertical: 10,
    borderWidth: 1,
    borderColor: '#0f3460',
  },
  playerNumber: {
    fontSize: 16,
    color: '#a0a0a0',
    marginBottom: 10,
  },
  playerName: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#ffffff',
    marginBottom: 10,
  },
  readyBadge: {
    backgroundColor: '#27ae60',
    paddingHorizontal: 15,
    paddingVertical: 5,
    borderRadius: 25,
    alignItems: 'center',
    justifyContent: 'center',
  },
  readyText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: 'bold',
    textAlign: 'center',
    lineHeight: 18,
  },
  vs: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#ffd700',
    marginVertical: 15,
  },
  waitingText: {
    fontSize: 16,
    color: '#a0a0a0',
    fontStyle: 'italic',
  },
  playButton: {
    backgroundColor: '#e74c3c',
    padding: 18,
    borderRadius: 15,
    alignItems: 'center',
    marginBottom: 40,
  },
  disabledButton: {
    backgroundColor: '#555555',
  },
  playButtonText: {
    color: '#ffffff',
    fontSize: 18,
    fontWeight: 'bold',
  },
});
export default LobbyScreen;
