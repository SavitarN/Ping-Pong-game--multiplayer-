import React, { ReactNode } from 'react';
import { View, StyleSheet } from 'react-native';

const Board: React.FC = () => {
  return (
    <View style={styles.board}>
      <View style={styles.net} />
    </View>
  );
};

const styles = StyleSheet.create({
  board: {
    width: '80%',
    height: '60%',
    backgroundColor: '#1E3A8A',
    borderColor: '#FFFFFF',
    borderWidth: 4,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },

  net: {
    position: 'absolute',
    height: 4,
    width: '100%',
    top: '50%',
    backgroundColor: '#FFD700',
  },
});

export default Board;
