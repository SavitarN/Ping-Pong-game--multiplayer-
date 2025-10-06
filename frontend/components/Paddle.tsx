import React from 'react';
import { StyleSheet, Image } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  runOnJS,
} from 'react-native-reanimated';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';

type Props = {
  position: 'top' | 'bottom';
  gamePosition: { x: number; y: number };
  onMove?: (x: number, y: number) => void;
  dimension: { screenWidth: number; screenHeight: number };
};

const PADDLE_WIDTH = 100;
const PADDLE_HEIGHT = 130;

const Paddle: React.FC<Props> = ({
  position,
  gamePosition,
  onMove,
  dimension,
}) => {
  const { screenWidth, screenHeight } = dimension;
  const isDragging = useSharedValue(false);

  // starting position when dragging begins
  const startX = useSharedValue(gamePosition.x);
  const startY = useSharedValue(gamePosition.y);

  const panGesture = Gesture.Pan()
    .onStart(() => {
      isDragging.value = true;
      startX.value = gamePosition.x;
      startY.value = gamePosition.y;
    })
    .onUpdate(event => {
      let targetX = startX.value + event.translationX;
      let targetY = startY.value + event.translationY;

      const minX = PADDLE_WIDTH / 2;
      const maxX = screenWidth - PADDLE_WIDTH / 2;
      targetX = Math.max(minX, Math.min(targetX, maxX));

      if (position === 'bottom') {
        const minY = screenHeight / 2 + PADDLE_HEIGHT / 2; //middle of screen
        const maxY = screenHeight - PADDLE_HEIGHT / 2;
        targetY = Math.max(minY, Math.min(targetY, maxY));
      } else {
        const minY = PADDLE_HEIGHT / 2 - PADDLE_HEIGHT / 2;
        const maxY = screenHeight / 2 + PADDLE_HEIGHT / 2;
        targetY = Math.max(minY, Math.min(targetY, maxY));
      }

      if (onMove) {
        runOnJS(onMove)(targetX, targetY);
      }
    })
    .onEnd(() => {
      isDragging.value = false;
    })
    .enabled(true);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: position === 'bottom' ? '0deg' : '180deg' }],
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
    width: PADDLE_WIDTH,
    height: PADDLE_HEIGHT,
  },
  image: {
    width: '100%',
    height: '100%',
    // backgroundColor: 'red',
  },
});

export default Paddle;
