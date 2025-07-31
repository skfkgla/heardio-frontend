import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { CATEGORY_COLORS, COLORS } from '@/constants/RadioData';
import { RadioStation } from '@/types/radio';
import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import {
  Dimensions,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

interface FeaturedStationCardProps {
  station: RadioStation;
  onPlay: () => void;
  isPlaying?: boolean;
  isLoading?: boolean;
}

const { width } = Dimensions.get('window');

export const FeaturedStationCard: React.FC<FeaturedStationCardProps> = ({
  station,
  onPlay,
  isPlaying = false,
  isLoading = false,
}) => {
  const categoryColor = CATEGORY_COLORS[station.radioStationName] || COLORS.secondary;

  const renderPlayButton = () => {
    if (isLoading) {
      return <LoadingSpinner size={32} color={COLORS.surface} />;
    }

    return (
      <Ionicons
        name={isPlaying ? 'pause' : 'play'}
        size={32}
        color={COLORS.surface}
      />
    );
  };

  return (
    <TouchableOpacity 
      style={styles.container} 
      onPress={onPlay}
      disabled={isLoading}
    >
      <View style={[styles.gradient, { backgroundColor: categoryColor }]}>
        <View style={styles.content}>
          <View style={styles.textContainer}>
            <Text style={styles.stationName}>{station.radioStationName}</Text>
            <Text style={styles.description}>{station.description}</Text>
            
            <View style={styles.categoryContainer}>
              <View style={styles.categoryDot} />
              <Text style={styles.categoryText}>{station.clickCount}회 재생</Text>
            </View>
          </View>

          <TouchableOpacity 
            style={[styles.playButton, isLoading && styles.loadingButton]} 
            onPress={onPlay}
            disabled={isLoading}
          >
            {renderPlayButton()}
          </TouchableOpacity>
        </View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    marginHorizontal: 20,
    marginBottom: 24,
    borderRadius: 20,
    overflow: 'hidden',
    shadowColor: COLORS.shadow,
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  gradient: {
    width: '100%',
    minHeight: 120,
    padding: 20,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  textContainer: {
    flex: 1,
    marginRight: 16,
  },
  stationName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.surface,
    marginBottom: 4,
  },
  frequency: {
    fontSize: 14,
    color: COLORS.surface,
    opacity: 0.9,
    marginBottom: 8,
  },
  description: {
    fontSize: 16,
    color: COLORS.surface,
    opacity: 0.9,
    marginBottom: 12,
  },
  categoryContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  categoryDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.surface,
    marginRight: 8,
  },
  categoryText: {
    fontSize: 14,
    color: COLORS.surface,
    fontWeight: '600',
  },
  clickCount: {
    fontSize: 12,
    color: COLORS.surface,
    opacity: 0.8,
  },
  playButton: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },
  loadingButton: {
    opacity: 0.8,
  },
});
