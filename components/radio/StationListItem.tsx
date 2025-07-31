import { SoundWave } from '@/components/ui/SoundWave';
import { CATEGORY_COLORS, COLORS } from '@/constants/RadioData';
import { RadioStation } from '@/types/radio';
import React from 'react';
import {
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

interface StationListItemProps {
  station: RadioStation;
  onPress: () => void;
  isPlaying?: boolean;
  isLoading?: boolean;
}

export const StationListItem: React.FC<StationListItemProps> = ({
  station,
  onPress,
  isPlaying = false,
  isLoading = false,
}) => {
  const getInitial = (name: string) => {
    return name?.charAt(0).toUpperCase() || station.logo || '📻';
  };

  const categoryColor = CATEGORY_COLORS[station.radioStationName] || COLORS.secondary;
  const displayName = station.radioStationName

  return (
    <TouchableOpacity
      style={[styles.container, isPlaying && styles.playingContainer]}
      onPress={onPress}
      disabled={isLoading}
    >
      <View style={[styles.avatar, { backgroundColor: categoryColor }]}>
        <Text style={styles.avatarText}>{station.logo || getInitial(displayName)}</Text>
      </View>

      <View style={styles.content}>
        <Text style={[styles.stationName, isPlaying && styles.playingText]}>
          {displayName}
        </Text>
        <Text style={styles.description}>
          {station.description} • 재생 {station.clickCount}회
        </Text>
      </View>

      {(isPlaying || isLoading) && (
        <View style={styles.indicator}>
          <SoundWave 
            isPlaying={isPlaying && !isLoading} 
            color={COLORS.primary}
            size="small"
          />
        </View>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: COLORS.surface,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  playingContainer: {
    backgroundColor: `${COLORS.primary}08`,
    borderBottomColor: `${COLORS.primary}20`,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  avatarText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.surface,
  },
  content: {
    flex: 1,
  },
  stationName: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.text.primary,
    marginBottom: 4,
  },
  playingText: {
    color: COLORS.primary,
  },
  description: {
    fontSize: 14,
    color: COLORS.text.secondary,
  },
  indicator: {
    marginLeft: 12,
    width: 20,
    height: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
