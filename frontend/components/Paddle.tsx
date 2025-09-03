import { StyleSheet, Image, Dimensions } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  runOnJS,
  clamp,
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
const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

// Board SIZE
const BOARD_WIDTH = SCREEN_WIDTH * 0.8;
const BOARD_HEIGHT = SCREEN_HEIGHT * 0.75;


const BOARD_LEFT = (SCREEN_WIDTH - BOARD_WIDTH) / 2;
const BOARD_RIGHT = BOARD_LEFT + BOARD_WIDTH;
const BOARD_TOP = (SCREEN_HEIGHT - BOARD_HEIGHT) / 2;
const BOARD_BOTTOM = BOARD_TOP + BOARD_HEIGHT;
const BOARD_CENTER_Y = BOARD_TOP + BOARD_HEIGHT / 2;

const Paddle: React.FC<Props> = ({ position, gamePosition, onMove }) => {
  const paddleX = useSharedValue(0);
  const paddleY = useSharedValue(0);
  
  const panGesture = Gesture.Pan()
    .onUpdate(event => {
        paddleX.value = clamp(
        event.translationX,
        -SCREEN_WIDTH/2,
        SCREEN_WIDTH/2
      );
      if (position === 'bottom') {
        // max and min boundery for screen and for player 1
        paddleY.value = clamp(
          event.translationY,
          BOARD_CENTER_Y - gamePosition.y + 20,
          PADDLE_HEIGHT / 2  + 50
        );
      } else {
        // max and min boundery for screen and for player 1
        paddleY.value = clamp(
          event.translationY,
          -BOARD_CENTER_Y +gamePosition.y + 150,
           (PADDLE_HEIGHT / 2 + 200),
        );
      }
      
      if (onMove) runOnJS(onMove)(paddleX.value); // send coords to socket
    })
    .enabled(true); // only bottom paddle draggable
    
  const animatedStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: paddleX.value },
      { translateY: paddleY.value },
      { rotate: position === 'bottom' ? '-50deg' : '180deg' },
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