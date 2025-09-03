import React from 'react';
import { View, StyleSheet } from 'react-native';

type Props = {
  gamePosition: { x: number; y: number };
};

const Ball: React.FC<Props> = ({ gamePosition }) => {
  return (
    <View
      style={[
        styles.ball,
        {
          left: gamePosition.x - 10,
          top: gamePosition.y - 10,
        },
      ]}
    />
  );
};

const styles = StyleSheet.create({
  ball: {
    position: 'absolute',
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: 'white',
    // top: '50%',
    // left: '50%',
    // marginTop: -10,
    // marginLeft: -10,
  },
});

export default Ball;
