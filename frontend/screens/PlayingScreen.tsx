import React, { useEffect, useState } from 'react';
import { View, StyleSheet, Dimensions } from 'react-native';
import Board from '../components/Board';
import Paddle from '../components/Paddle';
import Ball from '../components/Ball';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { socket } from '../socket';
import { useAppContext } from '../context/AppContext';

interface GameState {
  ball: { x: number; y: number };
  paddles: Array<{ x: number; y: number }>;
  config? : any;
}

const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

const PlayingScreen: React.FC = () => {
  const {userRoomId} = useAppContext();
  const [gameState, setGameState] = useState<GameState>({
    ball: { x: screenWidth / 2, y: screenHeight / 2 },
    paddles: [
      { x: screenWidth / 2, y: screenHeight * 0.1875 },
      { x: screenWidth / 2, y: screenHeight * 0.8125 },
    ],
  });

  useEffect(() => {
    if (!userRoomId) return;
    socket.emit('screenDimensions', {
      roomId: userRoomId,
      width: screenWidth,
      height: screenHeight,
    });

    socket.on('gameState', (state: GameState) => {
      setGameState(prev => ({
        ...prev,
        ball: state.ball,
        config: state.config ?? prev.config,
      }));
    });

    socket.on('opponentPaddleMove', ({ x, y }) => {
      setGameState(prev => {
        const paddles = [...prev.paddles];
        paddles[0] = { x, y };
        return { ...prev, paddles };
      });
    });

    return () => {
      socket.off('gameState');
      socket.off('opponentPaddleMove');
    };
  }, [userRoomId]);

  const handlePaddleMove = (x: number, y: number) => {
    if (!userRoomId) return;

    setGameState(prev => {
      const paddles = [...prev.paddles];
      paddles[1] = { x, y };
      return { ...prev, paddles };
    });

    socket.emit('movePaddle', {
      roomId: userRoomId,
      player: 2,
      x: x,
      y: y,
    });
  };

  return (
    <GestureHandlerRootView style={styles.container}>
      <Board dimension={{screenWidth, screenHeight}} />
      <Ball gamePosition={gameState.ball}/>
      <Paddle 
        position="top" 
        gamePosition={gameState.paddles[0]} 
        dimension={{screenWidth, screenHeight}}
      />
      <Paddle
        position="bottom"
        gamePosition={gameState.paddles[1]}
        onMove={handlePaddleMove}
        dimension={{screenWidth, screenHeight}}
      />
    </GestureHandlerRootView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#111827',
    justifyContent: 'center',
    alignItems: 'center',
  },
});

export default PlayingScreen;
