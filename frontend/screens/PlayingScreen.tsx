import React, { useEffect, useState } from 'react';
import { View, StyleSheet, Dimensions, Alert, Text } from 'react-native';
import Board from '../components/Board';
import Paddle from '../components/Paddle';
import Ball from '../components/Ball';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { socket } from '../socket';
import { useAppContext } from '../context/AppContext';

interface GameState {
  ball: { x: number; y: number };
  paddles: Array<{ x: number; y: number }>;
  config?: any;
}

const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

const PlayingScreen: React.FC = () => {
  const { userRoomId , playerNumber} = useAppContext();
  const [score, setScore] = useState<{ player1: number; player2: number }>({
    player1: 0,
    player2: 0,
  });
  const [gameState, setGameState] = useState<GameState>({
    ball: { x: screenWidth / 2, y: screenHeight / 2 },
    paddles: [
      { x: screenWidth / 2, y: screenHeight * 0.1875 },
      { x: screenWidth / 2, y: screenHeight * 0.8125 },
    ],
  });
  const [gameOver, setGameOver] = useState(false);

  useEffect(() => {
    if (!userRoomId) return;
    
    socket.emit('screenDimensions', {
      roomId: userRoomId,
      width: screenWidth,
      height: screenHeight,
    });

    socket.on('gameState', (state: any) => {
      setGameState(prev => ({
        ...prev,
        ball: state.ball,
        config: state.config ?? prev.config,
      }));

      setScore({ player1: state.player1Score, player2: state.player2Score });

      // Handle game over state from server
      if (state.gameOver && state.winner && !gameOver) {
        setGameOver(true);
        Alert.alert(
          `Game Over!`, 
          `Player ${state.winner} wins!`,
          [
            {
              text: 'Play Again',
              onPress: () => {
                socket.emit('restartGame', { roomId: userRoomId });
              },
            },
          ]
        );
      }
    });

    socket.on('opponentPaddleMove', ({ x, y }) => {
      setGameState(prev => {
        const paddles = [...prev.paddles];
        paddles[0] = { x, y };
        return { ...prev, paddles };
      });
    });

    socket.on('gameRestarted', () => {
      setScore({ player1: 0, player2: 0 });
      setGameOver(false);
      setGameState(prev => ({
        ...prev,
        ball: { x: screenWidth / 2, y: screenHeight / 2 },
        paddles: [
          { x: screenWidth / 2, y: screenHeight * 0.1875 },
          { x: screenWidth / 2, y: screenHeight * 0.8125 },
        ],
      }));
    });

    return () => {
      socket.off('gameState');
      socket.off('opponentPaddleMove');
      socket.off('gameRestarted');
    };
  }, [userRoomId, gameOver]);

  const handlePaddleMove = (x: number, y: number) => {
    if (!userRoomId || gameOver) return; // Don't move paddle if game is over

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
      <View style={styles.scoreboard}>
        <Text style={styles.score}>P1: {score.player1}</Text>
        <Text style={styles.score}>P2: {score.player2}</Text>
      </View>
      <Board dimension={{ screenWidth, screenHeight }} />
      <Ball gamePosition={gameState.ball} />
      <Paddle
        position={playerNumber === 1 ? "top" : "bottom"}
        gamePosition={playerNumber === 1 ? gameState.paddles[0] : gameState.paddles[1]}
        onMove={handlePaddleMove}
        dimension={{ screenWidth, screenHeight }}
      />
      {/* Opponent paddle */}
      <Paddle
        position={playerNumber === 1 ? "bottom" : "top"}
        gamePosition={playerNumber === 1 ? gameState.paddles[1] : gameState.paddles[0]}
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
  scoreboard: {
    position: 'absolute',
    top: 40,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 40,
    zIndex: 10,
  },
  score: {
    fontSize: 24,
    fontWeight: 'bold',
    color: 'white',
  },
});

export default PlayingScreen;