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
  config?: {
    WORLD_WIDTH: number;
    WORLD_HEIGHT: number;
    PADDLE_SIZE: { width: number; height: number };
    BALL_SIZE: { radius: number };
  };
}

const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

const PlayingScreen: React.FC = () => {
  const { userRoomId } = useAppContext();
  const [gameState, setGameState] = useState<GameState | null>(null);

  const scaleX = gameState?.config
    ? screenWidth / gameState.config.WORLD_WIDTH
    : 1;
  const scaleY = gameState?.config
    ? screenHeight / gameState.config.WORLD_HEIGHT
    : 1;

  useEffect(() => {
    if (!userRoomId) return;
    socket.emit('screenDimensions', {
      roomId: userRoomId,
      width: screenWidth,
      height: screenHeight,
    });

    socket.on('gameState', (state: GameState) => {
      setGameState(state);
    });

    return () => {
      socket.off('gameState');
    };
  }, []);

  const handlePaddleMove = (screenX: number, screenY: number) => {
    if (!userRoomId || !gameState) return;

    const worldX = screenX / scaleX;
    const worldY = screenY / scaleY;

    socket.emit('movePaddle', {
      roomId: userRoomId,
      player: 2,
      x: worldX,
      y: worldY,
    });
  };

  if (!gameState) {
    return <View style={styles.container} />;
  }

  return (
    <GestureHandlerRootView style={styles.container}>
      <Board dimension={{ screenWidth, screenHeight }} />
      <Ball  gamePosition={{
          x: gameState.ball.x * scaleX,
          y: gameState.ball.y * scaleY,
        }} />
      <Paddle
        position="top"
        gamePosition={{
          x: gameState.paddles[0].x * scaleX,
          y: gameState.paddles[0].y * scaleY,
        }}
        dimension={{ screenWidth, screenHeight }}
      />
      <Paddle
        position="bottom"
        gamePosition={{
          x: gameState.paddles[1].x * scaleX,
          y: gameState.paddles[1].y * scaleY,
        }}
        onMove={handlePaddleMove}
        dimension={{ screenWidth, screenHeight }}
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
