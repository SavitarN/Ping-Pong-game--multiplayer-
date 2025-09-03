import React from 'react';
import { View, StyleSheet } from 'react-native';
import Board from '../components/Board';
import Paddle from '../components/Paddle';
import Ball from '../components/Ball';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

const PlayingScreen: React.FC = () => {
  return (
    <GestureHandlerRootView style={styles.container}>
      <Board />
      <Paddle position="top" />
      <Paddle position="bottom" />
      <Ball />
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
