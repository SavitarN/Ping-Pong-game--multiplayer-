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
  gamePosition: { x: number; y: number };
  onMove?: (x: number) => void;
};

const PADDLE_WIDTH = 100;
const PADDLE_HEIGHT = 130;

const Paddle: React.FC<Props> = ({ position, gamePosition, onMove }) => {
  const paddleX = useSharedValue(0);
  const paddleY = useSharedValue(0);

  const panGesture = Gesture.Pan()
    .onUpdate(event => {
      paddleX.value = event.translationX;
      paddleY.value = event.translationY;
      if (onMove) onMove(event.translationX); // send coords to socket
    })
    .enabled(position === 'bottom'); // only bottom paddle draggable

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: withSpring(paddleX.value) },
      { translateY: withSpring(paddleY.value) },
      { rotate: position === 'bottom' ? '0deg' : '180deg' },
    ],
  }));

  return (
    <GestureDetector gesture={panGesture}>
      <Animated.View
        style={[
          styles.paddle,
          animatedStyle,
          {
            left: gamePosition.x - PADDLE_WIDTH / 2,
            top: gamePosition.y - PADDLE_HEIGHT / 2,
          },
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
  },
  image: {
    width: '100%',
    height: '100%',
  },
});

export default Paddle;
