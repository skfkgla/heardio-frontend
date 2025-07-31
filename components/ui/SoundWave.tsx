import React, { useEffect, useRef } from 'react';
import {
  View,
  StyleSheet,
  Animated,
} from 'react-native';
import { COLORS } from '@/constants/RadioData';

interface SoundWaveProps {
  isPlaying?: boolean;
  color?: string;
  size?: 'small' | 'medium' | 'large';
}

export const SoundWave: React.FC<SoundWaveProps> = ({
  isPlaying = false,
  color = COLORS.primary,
  size = 'medium',
}) => {
  const bar1 = useRef(new Animated.Value(0.3)).current;
  const bar2 = useRef(new Animated.Value(0.7)).current;
  const bar3 = useRef(new Animated.Value(0.5)).current;

  const sizeConfig = {
    small: { width: 2, maxHeight: 12, spacing: 1 },
    medium: { width: 3, maxHeight: 16, spacing: 1 },
    large: { width: 4, maxHeight: 20, spacing: 2 },
  };

  const config = sizeConfig[size];

  useEffect(() => {
    if (isPlaying) {
      const createAnimation = (animValue: Animated.Value, delay: number) =>
        Animated.loop(
          Animated.sequence([
            Animated.timing(animValue, {
              toValue: 1,
              duration: 400,
              delay,
              useNativeDriver: false,
            }),
            Animated.timing(animValue, {
              toValue: 0.3,
              duration: 400,
              useNativeDriver: false,
            }),
          ])
        );

      const animation1 = createAnimation(bar1, 0);
      const animation2 = createAnimation(bar2, 200);
      const animation3 = createAnimation(bar3, 100);

      animation1.start();
      animation2.start();
      animation3.start();

      return () => {
        animation1.stop();
        animation2.stop();
        animation3.stop();
      };
    } else {
      bar1.setValue(0.3);
      bar2.setValue(0.7);
      bar3.setValue(0.5);
    }
  }, [isPlaying, bar1, bar2, bar3]);

  return (
    <View style={styles.container}>
      <Animated.View
        style={[
          styles.bar,
          {
            width: config.width,
            backgroundColor: color,
            height: bar1.interpolate({
              inputRange: [0, 1],
              outputRange: [config.maxHeight * 0.3, config.maxHeight],
            }),
            marginHorizontal: config.spacing,
          },
        ]}
      />
      <Animated.View
        style={[
          styles.bar,
          {
            width: config.width,
            backgroundColor: color,
            height: bar2.interpolate({
              inputRange: [0, 1],
              outputRange: [config.maxHeight * 0.7, config.maxHeight],
            }),
            marginHorizontal: config.spacing,
          },
        ]}
      />
      <Animated.View
        style={[
          styles.bar,
          {
            width: config.width,
            backgroundColor: color,
            height: bar3.interpolate({
              inputRange: [0, 1],
              outputRange: [config.maxHeight * 0.5, config.maxHeight],
            }),
            marginHorizontal: config.spacing,
          },
        ]}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'center',
  },
  bar: {
    borderRadius: 2,
  },
});
