import React from 'react';
import {
  View,
  StyleSheet,
  FlatList,
  SafeAreaView,
  StatusBar,
  RefreshControl,
} from 'react-native';
import { SearchHeader, FeaturedStationCard, StationListItem } from '@/components/radio';
import { EmptyState, ErrorMessage, LoadingSpinner } from '@/components/ui';
import { useRadioPlayer } from '@/hooks/useRadioPlayer';
import { RadioStation } from '@/types/radio';
import { COLORS } from '@/constants/RadioData';

export const RadioScreen: React.FC = () => {
  const {
    stations,
    currentStation, // 🎵 현재 재생 중인 스테이션
    selectedStation, // 🎯 현재 선택된 스테이션 (정지 시에도 유지)
    playbackState,
    searchQuery,
    loadingStationId,
    isLoading,
    error,
    setSearchQuery,
    playStation,
    selectStation, // 🆕 스테이션 선택 기능
    retry,
  } = useRadioPlayer();

  // 🔄 Featured Station 로직 개선: 재생 중 > 선택된 > 첫 번째 순서로 우선순위
  const featuredStation = currentStation || selectedStation || stations[0];
  const otherStations = stations.filter(station => station.radioStationId !== featuredStation?.radioStationId);

  const renderStationItem = ({ item }: { item: RadioStation }) => {
    // 🎯 현재 재생 중인지 확인
    const isCurrentlyPlaying = currentStation?.radioStationId === item.radioStationId && playbackState === 'playing';
    const isCurrentlyLoading = loadingStationId === item.radioStationId;
    
    return (
      <StationListItem
        station={item}
        onPress={() => {
          // 🆕 스테이션 선택 + 재생 로직
          selectStation(item); // 먼저 선택 상태 업데이트
          playStation(item);   // 그다음 재생
        }}
        isPlaying={isCurrentlyPlaying}
        isLoading={isCurrentlyLoading}
      />
    );
  };

  const renderEmptyComponent = () => (
    <EmptyState
      title="채널을 찾을 수 없습니다"
      description={
        searchQuery 
          ? `"${searchQuery}"에 대한 검색 결과가 없습니다.\n다른 키워드로 검색해보세요.`
          : "현재 이용 가능한 라디오 채널이 없습니다."
      }
      iconName={searchQuery ? "search-outline" : "radio-outline"}
    />
  );

  const renderErrorComponent = () => (
    <ErrorMessage
      message={error || "오류가 발생했습니다"}
      onRetry={retry}
      showRetry={true}
    />
  );

  const renderLoadingComponent = () => (
    <View style={styles.loadingContainer}>
      <LoadingSpinner size={40} color={COLORS.primary} />
    </View>
  );

  const ListHeaderComponent = () => {
    if (!featuredStation) return null;
    
    // 🎯 Featured Station의 상태 결정
    const isFeaturedPlaying = currentStation?.radioStationId === featuredStation.radioStationId && playbackState === 'playing';
    const isFeaturedLoading = loadingStationId === featuredStation.radioStationId;
    
    return (
      <>
        <SearchHeader
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
        />
        
        <FeaturedStationCard
          station={featuredStation}
          onPlay={() => {
            // 🆕 Featured Station 클릭 시 선택 + 재생
            selectStation(featuredStation);
            playStation(featuredStation);
          }}
          isPlaying={isFeaturedPlaying}
          isLoading={isFeaturedLoading}
        />
      </>
    );
  };

  // 초기 로딩 상태
  if (isLoading && stations.length === 0) {
    return (
      <View style={styles.wrapper}>
        <SafeAreaView style={styles.container}>
          <StatusBar barStyle="dark-content" backgroundColor={COLORS.surface} />
          <SearchHeader
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
          />
          {renderLoadingComponent()}
        </SafeAreaView>
      </View>
    );
  }

  // 에러 상태
  if (error && stations.length === 0) {
    return (
      <View style={styles.wrapper}>
        <SafeAreaView style={styles.container}>
          <StatusBar barStyle="dark-content" backgroundColor={COLORS.surface} />
          <SearchHeader
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
          />
          {renderErrorComponent()}
        </SafeAreaView>
      </View>
    );
  }

  // 빈 상태
  if (stations.length === 0) {
    return (
      <View style={styles.wrapper}>
        <SafeAreaView style={styles.container}>
          <StatusBar barStyle="dark-content" backgroundColor={COLORS.surface} />
          <SearchHeader
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
          />
          {renderEmptyComponent()}
        </SafeAreaView>
      </View>
    );
  }

  return (
    <View style={styles.wrapper}>
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="dark-content" backgroundColor={COLORS.surface} />
        
        <FlatList
          data={otherStations}
          renderItem={renderStationItem}
          keyExtractor={(item) => item.radioStationId.toString()}
          ListHeaderComponent={ListHeaderComponent}
          ListEmptyComponent={otherStations.length === 0 ? renderEmptyComponent : null}
          showsVerticalScrollIndicator={false}
          style={styles.list}
          contentContainerStyle={[
            styles.listContent,
            otherStations.length === 0 && styles.emptyListContent
          ]}
          refreshControl={
            <RefreshControl
              refreshing={isLoading}
              onRefresh={retry}
              colors={[COLORS.primary]}
              tintColor={COLORS.primary}
            />
          }
          getItemLayout={(data, index) => ({
            length: 80,
            offset: 80 * index,
            index,
          })}
          removeClippedSubviews={true}
          maxToRenderPerBatch={10}
          windowSize={10}
        />
      </SafeAreaView>
    </View>
  );
};

const styles = StyleSheet.create({
  // 전체 래퍼 - 좌우 여백 색상을 위한 컨테이너
  wrapper: {
    flex: 1,
    backgroundColor: '#E5E7EB', // 연한 회색 배경 (데스크톱에서 보이는 좌우 여백)
    justifyContent: 'center',
    alignItems: 'center',
  },
  // 모바일 앱 컨테이너
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
    maxWidth: 430, // 모바일 최대 너비
    width: '100%',
    // 그림자 효과로 모바일 앱처럼 보이게
    shadowColor: COLORS.shadow,
    shadowOffset: {
      width: 0,
      height: 0,
    },
    shadowOpacity: 0.15,
    shadowRadius: 20,
    elevation: 10,
  },
  list: {
    flex: 1,
  },
  listContent: {
    paddingBottom: 100,
  },
  emptyListContent: {
    flexGrow: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 60,
  },
});

export default RadioScreen;
