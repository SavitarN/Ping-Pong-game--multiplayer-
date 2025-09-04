import React, { useEffect, useState } from 'react';
import { Modal, Pressable, View } from 'react-native';
import { StyleSheet } from 'react-native';
import { Image, Text } from 'react-native';
import { ImageBackground } from 'react-native';
import { TextInput } from 'react-native';
import { socket } from '../socket';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../App';

type GameJoinScreenProp = NativeStackNavigationProp<
  RootStackParamList,
  'GameJoin'
>;

const GameJoinScreen: React.FC = () => {
  const navigation = useNavigation<GameJoinScreenProp>();

  const [modalVisible, setModalVisible] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [roomId, setRoomId] = useState('');
  const [username, setUsername] = useState('');

  const openModal = (create: boolean) => {
    setIsCreating(create);
    setModalVisible(true);
  };

  const handleConfirm = () => {
    console.log('socket', socket);
    if (isCreating) {
      console.log('Create Room pressed');
      // emit event to server with username
      socket.emit('createRoom', { roomId, username });
    } else {
      //to join the romom
      console.log('Join Room pressed, roomId:', roomId);
      socket.emit('joinRoom', { roomId, username });
    }
    setModalVisible(false);
    setRoomId('');
    navigation.navigate('Lobby', { roomId, username });
  };

  useEffect(() => {
    socket.on('roomCreated', ({ roomId, users }) => {
      navigation.navigate('Lobby', { roomId, username });
    });

    return () => {
      socket.off('roomCreated');
    };
  }, []);

  return (
    <View style={styles.container}>
      <Image source={require('../assets/table.jpg')} style={styles.img} />
      <View style={styles.textContainer}>
        <Pressable onPress={() => openModal(true)}>
          <Text style={styles.text}>Create Room</Text>
        </Pressable>

        <Pressable onPress={() => openModal(false)}>
          <Text style={styles.text}>Join Room</Text>
        </Pressable>
      </View>
      <Modal visible={modalVisible} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalBox}>
            <Text style={styles.modalTitle}>
              {isCreating ? 'Create Room' : 'Join Room'}
            </Text>

            <View style={{ width: '100%' }}>
              {isCreating && (
                <>
                  <TextInput
                    placeholder="Enter username"
                    placeholderTextColor="#999"
                    value={username}
                    onChangeText={setUsername}
                    style={styles.input}
                  />
                  <TextInput
                    placeholder="Enter Room ID"
                    placeholderTextColor="#999"
                    value={roomId}
                    onChangeText={setRoomId}
                    style={styles.input}
                  />
                </>
              )}
              {!isCreating && (
                <>
                  <TextInput
                    placeholder="Enter Room ID"
                    placeholderTextColor="#999"
                    value={roomId}
                    onChangeText={setRoomId}
                    style={styles.input}
                  />
                  <TextInput
                    placeholder="Enter username"
                    placeholderTextColor="#999"
                    value={username}
                    onChangeText={setUsername}
                    style={styles.input}
                  />
                </>
              )}
            </View>

            <View style={styles.modalButtons}>
              <Pressable onPress={handleConfirm} style={styles.btn}>
                <Text style={styles.btnText}>
                  {isCreating ? 'Create' : 'Join'}
                </Text>
              </Pressable>
              <Pressable
                onPress={() => setModalVisible(false)}
                style={[styles.btn, styles.cancelBtn]}
              >
                <Text style={styles.btnText}>Cancel</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
};
const styles = StyleSheet.create({
  container: {
    flex: 1,

    justifyContent: 'center',
    backgroundColor: '#003845',
  },
  img: {
    borderRadius: 200,
    width: '100%',
    height: '50%',
  },
  textContainer: {
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 20,
    borderColor: 'red',
  },
  text: {
    color: 'white',
    paddingVertical: 15,
    paddingHorizontal: 30,
    borderRadius: 20,
    backgroundColor: 'black',
  },
  modalOverlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.6)',
  },
  modalBox: {
    width: '80%',
    backgroundColor: '#1e293b',
    borderRadius: 12,
    padding: 20,
    alignItems: 'center',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: 'white',
    marginBottom: 15,
  },
  input: {
    width: '100%',
    borderWidth: 1,
    borderColor: '#666',
    borderRadius: 8,
    padding: 10,
    color: 'white',
    marginBottom: 15,
  },
  modalButtons: {
    flexDirection: 'row',
    gap: 10,
  },
  btn: {
    backgroundColor: '#2563eb',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 8,
    marginHorizontal: 5,
  },
  cancelBtn: {
    backgroundColor: '#ef4444',
  },
  btnText: {
    color: 'white',
    fontWeight: '600',
  },
});

export default GameJoinScreen;
