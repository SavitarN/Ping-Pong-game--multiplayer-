import React from 'react';
import { View, StyleSheet } from 'react-native';

const Ball: React.FC = () => {
  return <View style={styles.ball} />;
};

const styles = StyleSheet.create({
  ball: {
    position: 'absolute',
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: 'white',
    top: '50%',
    left: '50%',
    marginTop: -10,
    marginLeft: -10,
  },
});

export default Ball;
