import React, { ReactNode } from 'react';
import { View, StyleSheet } from 'react-native';

type Props = {
  dimension: { screenWidth: number; screenHeight: number };
};

const Board: React.FC<Props> = ({ dimension }) => {
  const { screenWidth, screenHeight } = dimension;
  const tableWidth = screenWidth * 0.8;
  const tableHeight = screenHeight * 0.75;
  return (
    <View
      style={[
        styles.board,
        {
          width: tableWidth,
          height: tableHeight,
        },
      ]}
    >
      <View style={styles.net} />
    </View>
  );
};

const styles = StyleSheet.create({
  board: {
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
