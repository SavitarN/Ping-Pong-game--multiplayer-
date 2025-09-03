import { StyleSheet, Image } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
} from 'react-native-reanimated';
import {
  Gesture,
  GestureDetector,
  GestureHandlerRootView,
} from 'react-native-gesture-handler';

type Props = {
  position: 'top' | 'bottom';
  onMove?: (x: number) => void;
};

const Paddle: React.FC<Props> = ({ position, onMove }) => {
  const paddleX = useSharedValue(0);

  const panGesture = Gesture.Pan()
    .onUpdate(event => {
      paddleX.value = event.translationX;
      if (onMove) onMove(event.translationX); // send coords to socket
    })
    .enabled(position === 'bottom'); // only bottom paddle draggable

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: withSpring(paddleX.value) },
      { rotate: position === 'bottom' ? '-10deg' : '170deg' },
    ],
  }));

  return (
    <GestureDetector gesture={panGesture}>
      <Animated.View
        style={[
          styles.paddle,
          position === 'top' ? { top: 10 } : { bottom: 10 },
          animatedStyle,
        ]}
      >
        <Image source={require('../assets/batImg.png')} style={styles.image} />
      </Animated.View>
    </GestureDetector>
  );
};

const styles = StyleSheet.create({
  paddle: {
    position: 'absolute',
    width: 100,
    height: 130,
    left: '50%',
    marginLeft: -50,
  },
  image: {
    width: '100%',
    height: '100%',
  },
});

export default Paddle;
