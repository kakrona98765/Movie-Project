import React, { useState, useEffect } from 'react'; 
import { View, Text, StyleSheet, Image, ScrollView, TouchableOpacity, Dimensions, Alert, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../theme/colors';
import { getMovieDetails, getMovieCredits, getMovieReviews } from '../api/tmdb'; 
import AsyncStorage from '@react-native-async-storage/async-storage';
import { goBackSafe } from '../navigation/navigationHelpers';

const MovieDetailsScreen = ({ navigation, route }: any) => {
  const { movie, user } = route.params;
  const [activeTab, setActiveTab] = useState('About Movie');
  const [fullDetails, setFullDetails] = useState<any>(null); 
  const [cast, setCast] = useState<any[]>([]); 
  const [reviews, setReviews] = useState<any[]>([]);
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [loading, setLoading] = useState(true);

  const storageKey = `watchlist_${user?.id}`;

  const checkBookmarkStatus = async () => {
    if (!user?.id) return; 
    try {
      const storedData = await AsyncStorage.getItem(storageKey);
      if (storedData) {
        const watchlist = JSON.parse(storedData);
        setIsBookmarked(watchlist.some((item: any) => item.id === movie.id));
      }
    } catch (error) { console.log(error); }
  };

  const toggleWatchlist = async () => {
    if (!user?.id) {
      Alert.alert("Login Required", "Please login to save movies.");
      return;
    }
    try {
      const storedData = await AsyncStorage.getItem(storageKey);
      let watchlist = storedData ? JSON.parse(storedData) : [];
      const isExist = watchlist.find((item: any) => item.id === movie.id);

      if (isExist) {
        watchlist = watchlist.filter((item: any) => item.id !== movie.id);
        setIsBookmarked(false);
      } else {
        watchlist.push(movie);
        setIsBookmarked(true);
      }
      await AsyncStorage.setItem(storageKey, JSON.stringify(watchlist));
    } catch (error) { console.log(error); }
  };

  useEffect(() => {
    checkBookmarkStatus();
    const fetchData = async () => {
      setLoading(true);
      try {
        const [details, credits, movieReviews] = await Promise.all([
          getMovieDetails(movie.id),
          getMovieCredits(movie.id),
          getMovieReviews(movie.id)
        ]);
        setFullDetails(details);
        setCast(credits.cast || []);
        setReviews(movieReviews || []);
      } catch (error) {
        console.log("Error fetching data:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [movie.id, user?.id]);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => goBackSafe(navigation, 'MainTabs')}>
          <Ionicons name="chevron-back" size={28} color="white" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Detail</Text>
        <TouchableOpacity onPress={toggleWatchlist}>
          <Ionicons 
            name={isBookmarked ? "bookmark" : "bookmark-outline"} 
            size={24} 
            color={isBookmarked ? "#FFAD14" : "white"} 
          />
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        <View>
          <Image source={{ uri: `https://image.tmdb.org/t/p/w500${movie.poster_path}` }} style={styles.backdrop} />
          <View style={styles.ratingTag}>
            <Ionicons name="star" size={14} color="#FFAD14" />
            <Text style={styles.ratingText}>{movie.vote_average.toFixed(1)}</Text>
          </View>
        </View>

        <View style={styles.infoSection}>
          <Image source={{ uri: `https://image.tmdb.org/t/p/w500${movie.poster_path}` }} style={styles.mainPoster} />
          <Text style={styles.movieTitle}>{movie.title}</Text>
        </View>

        <View style={styles.row}>
          <View style={styles.iconInfo}>
            <Ionicons name="calendar-outline" size={16} color={Colors.textSecondary} />
            <Text style={styles.subText}>{movie.release_date?.split('-')[0]}</Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.iconInfo}>
            <Ionicons name="time-outline" size={16} color={Colors.textSecondary} />
            <Text style={styles.subText}>{fullDetails ? `${fullDetails.runtime} Minutes` : '...'}</Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.iconInfo}>
            <Ionicons name="videocam-outline" size={16} color={Colors.textSecondary} />
            <Text style={styles.subText}>{fullDetails?.genres?.[0]?.name || 'Movie'}</Text>
          </View>
        </View>

        <View style={styles.tabs}>
          {['About Movie', 'Reviews', 'Cast'].map((tab) => (
            <TouchableOpacity key={tab} onPress={() => setActiveTab(tab)} style={styles.tabItem}>
              <Text style={[styles.tabText, activeTab === tab && styles.activeTabText]}>{tab}</Text>
              {activeTab === tab && <View style={styles.activeUnderline} />}
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.contentPadding}>
          {loading ? (
            <ActivityIndicator color={Colors.primary} style={{ marginTop: 20 }} />
          ) : (
            <>
              {activeTab === 'About Movie' && (
                <Text style={styles.description}>{movie.overview}</Text>
              )}

              {activeTab === 'Reviews' && (
                <View>
                  {reviews.length > 0 ? (
                    reviews.map((item) => (
                      <View key={item.id} style={styles.reviewCard}>
                        <View style={styles.reviewHeader}>
                          <Image 
                            source={{ 
                              uri: item.author_details?.avatar_path && item.author_details.avatar_path.startsWith('/http')
                                ? item.author_details.avatar_path.substring(1)
                                : item.author_details?.avatar_path
                                ? `https://image.tmdb.org/t/p/w200${item.author_details.avatar_path}`
                                : `https://ui-avatars.com/api/?name=${item.author}&background=random`
                            }} 
                            style={styles.reviewAvatar} 
                          />
                          <View style={styles.reviewAuthorInfo}>
                            <Text style={styles.reviewAuthorName}>{item.author}</Text>
                            <Text style={styles.reviewRating}>
                              {item.author_details?.rating ? item.author_details.rating.toFixed(1) : movie.vote_average.toFixed(1)}
                            </Text>
                          </View>
                        </View>
                        <Text style={styles.reviewContent} numberOfLines={5}>
                          {item.content}
                        </Text>
                      </View>
                    ))
                  ) : (
                    <View style={styles.emptyReviews}>
                      <Ionicons name="chatbubbles-outline" size={50} color={Colors.surfaceMuted} />
                      <Text style={styles.noReviewText}>No reviews yet.</Text>
                    </View>
                  )}
                </View>
              )}

              {activeTab === 'Cast' && (
                <View style={styles.castGrid}>
                  {cast.slice(0, 8).map((person) => (
                    <View key={person.id} style={styles.castCard}>
                      <Image 
                        source={{ 
                          uri: person.profile_path 
                            ? `https://image.tmdb.org/t/p/w200${person.profile_path}` 
                            : 'https://ui-avatars.com/api/?name=' + person.name 
                        }} 
                        style={styles.castImage} 
                      />
                      <Text style={styles.castName} numberOfLines={2}>{person.name}</Text>
                      <Text style={styles.characterName} numberOfLines={1}>{person.character}</Text>
                    </View>
                  ))}
                </View>
              )}
            </>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: Colors.background 
  },
  header: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    padding: 20, 
    alignItems: 'center' 
  },
  headerTitle: { 
    color: 'white', 
    fontSize: 18, 
    fontWeight: '600' 
  },
  backdrop: { 
    width: '100%', 
    height: 210, 
    borderBottomLeftRadius: 16, 
    borderBottomRightRadius: 16 
  },
  ratingTag: { 
    position: 'absolute', 
    bottom: 15, 
    right: 15, 
    backgroundColor: 'rgba(36, 39, 44, 0.7)', 
    flexDirection: 'row', 
    padding: 5, 
    borderRadius: 8, 
    alignItems: 'center' 
  },
  ratingText: { 
    color: '#FFAD14', 
    marginLeft: 5, 
    fontWeight: 'bold' 
  },
  infoSection: { 
    flexDirection: 'row', 
    paddingHorizontal: 20, 
    marginTop: -60, 
    alignItems: 'flex-end' 
  },
  mainPoster: { 
    width: 110, 
    height: 160, 
    borderRadius: 16 
  },
  movieTitle: { 
    color: 'white', 
    fontSize: 20, 
    fontWeight: 'bold', 
    marginLeft: 15, 
    flex: 1, 
    marginBottom: 10 
  },
  row: { 
    flexDirection: 'row', 
    justifyContent: 'center', 
    marginTop: 30, 
    alignItems: 'center' 
  },
  iconInfo: { 
    flexDirection: 'row', 
    alignItems: 'center' 
  },
  subText: { 
    color: Colors.textSecondary, 
    marginLeft: 5, 
    fontSize: 14 
  },
  divider: { 
    width: 1, 
    height: 15, 
    backgroundColor: Colors.textSecondary, 
    marginHorizontal: 15 
  },
  tabs: { 
    flexDirection: 'row', 
    marginTop: 30, 
    borderBottomWidth: 0.2, 
    borderBottomColor: Colors.surfaceMuted 
  },
  tabItem: { 
    flex: 1, 
    alignItems: 'center' 
  },
  tabText: { 
    color: 'white', 
    fontSize: 14, 
    paddingBottom: 10 
  },
  activeTabText: { 
    fontWeight: 'bold' 
  },
  activeUnderline: { 
    height: 4, 
    backgroundColor: Colors.surfaceMuted, 
    borderRadius: 10, 
    width: '60%', 
    position: 'absolute', 
    bottom: 0 
  },
  contentPadding: { 
    padding: 25 
  },
  description: { 
    color: 'white', 
    lineHeight: 22, 
    fontSize: 14 
  },
  emptyReviews: { 
    alignItems: 'center', 
    marginTop: 30 
  },
  noReviewText: { 
    color: 'white', 
    fontSize: 16, 
    fontWeight: 'bold', 
    marginTop: 10 
  },
  reviewCard: {
    marginBottom: 25,
    borderBottomWidth: 0.5,
    borderBottomColor: '#252836',
    paddingBottom: 15
  },
  reviewHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10
  },
  reviewAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#252836'
  },
  reviewAuthorInfo: {
    marginLeft: 12,
    flex: 1
  },
  reviewAuthorName: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600'
  },
  reviewRating: {
    color: '#0296E5',
    fontSize: 12,
    marginTop: 2,
    fontWeight: '500'
  },
  reviewContent: {
    color: '#ECECEC',
    fontSize: 13,
    lineHeight: 20
  },
  castGrid: { 
    flexDirection: 'row', 
    flexWrap: 'wrap', 
    justifyContent: 'space-between' 
  },
  castCard: { 
    width: '22%', 
    alignItems: 'center', 
    marginBottom: 20 
  },
  castImage: { 
    width: 65, 
    height: 65, 
    borderRadius: 32.5, 
    marginBottom: 8, 
    backgroundColor: Colors.surfaceMuted 
  },
  castName: { 
    color: 'white', 
    fontSize: 11, 
    fontWeight: 'bold', 
    textAlign: 'center' 
  },
  characterName: { 
    color: Colors.textSecondary, 
    fontSize: 9, 
    textAlign: 'center', 
    marginTop: 2 
  }
});

export default MovieDetailsScreen;