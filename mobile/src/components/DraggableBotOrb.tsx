import React, { useEffect, useRef } from "react";
import {
  Animated,
  Image,
  PanResponder,
  Platform,
  StyleSheet,
  View,
  useWindowDimensions,
} from "react-native";

interface DraggableBotOrbProps {
  visible: boolean;
  onPress: () => void;
  hasBottomBar: boolean;
}

const ORB_SIZE = 60;
const EDGE_MARGIN = 14;
const DRAG_THRESHOLD = 6;

export const DraggableBotOrb: React.FC<DraggableBotOrbProps> = ({
  visible,
  onPress,
  hasBottomBar,
}) => {
  const { width, height } = useWindowDimensions();

  const topLimit = Platform.OS === "ios" ? 54 : 18;
  const bottomLimit = hasBottomBar
    ? Platform.OS === "ios"
      ? 96
      : 84
    : Platform.OS === "ios"
      ? 32
      : 24;

  const getClampedPosition = (x: number, y: number) => {
    const minX = EDGE_MARGIN;
    const maxX = Math.max(minX, width - ORB_SIZE - EDGE_MARGIN);
    const minY = topLimit;
    const maxY = Math.max(minY, height - ORB_SIZE - bottomLimit);
    return {
      x: Math.min(Math.max(x, minX), maxX),
      y: Math.min(Math.max(y, minY), maxY),
    };
  };

  const defaultPos = getClampedPosition(
    width - ORB_SIZE - 18,
    height - ORB_SIZE - bottomLimit
  );

  const pan = useRef(new Animated.ValueXY(defaultPos)).current;
  const scale = useRef(new Animated.Value(1)).current;
  const currentPosRef = useRef(defaultPos);
  const dragStartRef = useRef(defaultPos);
  const hasMovedManuallyRef = useRef(false);
  const didDragRef = useRef(false);
  const onPressRef = useRef(onPress);
  const boundsRef = useRef({ width, height, topLimit, bottomLimit });

  useEffect(() => {
    onPressRef.current = onPress;
  }, [onPress]);

  useEffect(() => {
    boundsRef.current = { width, height, topLimit, bottomLimit };

    const target = hasMovedManuallyRef.current
      ? getClampedPosition(currentPosRef.current.x, currentPosRef.current.y)
      : getClampedPosition(width - ORB_SIZE - 18, height - ORB_SIZE - bottomLimit);

    currentPosRef.current = target;
    pan.setValue(target);
  }, [width, height, topLimit, bottomLimit]);

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: () => {
        dragStartRef.current = { ...currentPosRef.current };
        didDragRef.current = false;
        Animated.spring(scale, {
          toValue: 1.08,
          useNativeDriver: false,
          friction: 6,
          tension: 120,
        }).start();
      },
      onPanResponderMove: (_evt, gestureState) => {
        const dist = Math.hypot(gestureState.dx, gestureState.dy);
        if (dist >= DRAG_THRESHOLD) {
          didDragRef.current = true;
          hasMovedManuallyRef.current = true;
        }

        const {
          width: w,
          height: h,
          topLimit: minY,
          bottomLimit: bLimit,
        } = boundsRef.current;

        const minX = EDGE_MARGIN;
        const maxX = Math.max(minX, w - ORB_SIZE - EDGE_MARGIN);
        const maxY = Math.max(minY, h - ORB_SIZE - bLimit);

        const nextX = Math.min(
          Math.max(dragStartRef.current.x + gestureState.dx, minX),
          maxX
        );
        const nextY = Math.min(
          Math.max(dragStartRef.current.y + gestureState.dy, minY),
          maxY
        );

        currentPosRef.current = { x: nextX, y: nextY };
        pan.setValue({ x: nextX, y: nextY });
      },
      onPanResponderRelease: () => {
        Animated.spring(scale, {
          toValue: 1,
          useNativeDriver: false,
          friction: 6,
          tension: 120,
        }).start();

        if (!didDragRef.current) {
          onPressRef.current();
        }
      },
      onPanResponderTerminate: () => {
        Animated.spring(scale, {
          toValue: 1,
          useNativeDriver: false,
          friction: 6,
          tension: 120,
        }).start();
      },
    })
  ).current;

  if (!visible) {
    return null;
  }

  return (
    <Animated.View
      {...panResponder.panHandlers}
      accessibilityRole="button"
      accessibilityLabel="Open EDL AI Assistant (drag to move)"
      style={[
        styles.floatingBotFab,
        Platform.OS === "web"
          ? ({ cursor: "grab", touchAction: "none", userSelect: "none" } as any)
          : null,
        {
          transform: [
            { translateX: pan.x },
            { translateY: pan.y },
            { scale },
          ],
        },
      ]}
    >
      <View style={styles.floatingBotInnerRing} pointerEvents="none">
        <Image
          source={require("../../assets/edl-robot-orb.png")}
          style={styles.floatingBotImage}
          resizeMode="cover"
        />
      </View>
      <View style={styles.floatingBotOnlineDot} pointerEvents="none" />
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  floatingBotFab: {
    position: "absolute",
    top: 0,
    left: 0,
    width: ORB_SIZE,
    height: ORB_SIZE,
    borderRadius: ORB_SIZE / 2,
    backgroundColor: "#650B24",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 3,
    borderColor: "#FFFFFF",
    shadowColor: "#650B24",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.45,
    shadowRadius: 12,
    elevation: 10,
    zIndex: 50,
  },
  floatingBotInnerRing: {
    width: 52,
    height: 52,
    borderRadius: 26,
    overflow: "hidden",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1.5,
    borderColor: "rgba(255, 255, 255, 0.35)",
  },
  floatingBotImage: {
    width: 52,
    height: 52,
    borderRadius: 26,
  },
  floatingBotOnlineDot: {
    position: "absolute",
    top: -1,
    right: -1,
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: "#34D399",
    borderWidth: 2,
    borderColor: "#FFFFFF",
  },
});
