import React, { useEffect, useState, memo, useRef } from "react";
import { useScrollToTop } from '@react-navigation/native';
import {
  View,
  Text,
  StyleSheet,
  Image,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Colors } from "../theme/colors";
import { getMoviesByCategory } from "../api/tmdb";
import { Ionicons } from "@expo/vector-icons";

const MovieCard = memo(({ item, navigation }: any) => {
  return (
    <TouchableOpacity 
      style={styles.card} 
      onPress={() => navigation.navigate('MovieDetails', { movie: item })}
    >
      <Image 
        source={{ uri: `https://image.tmdb.org/t/p/w500${item.poster_path}` }} 
        style={styles.image} 
      />
      <Text style={styles.movieTitle} numberOfLines={1}>{item.title}</Text>
    </TouchableOpacity>
  );
});


const HomeScreen = ({ navigation, route }: any) => {
  const [movies, setMovies] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState("now_playing");
  const [refreshing, setRefreshing] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [page, setPage] = useState(1);
  const flatListRef = useRef<FlatList>(null);
  useScrollToTop(flatListRef);

  const fetchMovies = async (category: string, pageNumber: number, isNewCategory = false) => {
    if (pageNumber === 1) {
      if (isNewCategory) setMovies([]);
      setLoading(true);
    } else {
      setLoadingMore(true);
    }

    try {
      const data = await getMoviesByCategory(category, pageNumber);
      if (pageNumber === 1) setMovies(data);
      else setMovies((previous) => [...previous, ...data]);
    } catch (error) {
      console.log("Error fetching movies:", error);
    } finally {
      setLoading(false);
      setLoadingMore(false);
      setRefreshing(false);
    }
  };
  const scrollToTop = () => {
    flatListRef.current?.scrollToOffset({ animated: true, offset: 0 });
  };

  const onRefresh = () => {
    setRefreshing(true);
    setPage(1);
    fetchMovies(activeTab, 1);
  };

  const loadMore = () => {
    if (!loadingMore) {
      const nextPage = page + 1;
      setPage(nextPage);
      fetchMovies(activeTab, nextPage);
    }
  };

  useEffect(() => {
    setPage(1);
    fetchMovies(activeTab, 1, true);
    scrollToTop();
  }, [activeTab]);

  const renderHeader = () => (
    <View>
      <View style={styles.header}>
        <Text style={styles.brandName}>ONE2WATCH</Text>
      </View>
      <Text style={styles.title}>What do you want to watch?</Text>
      
      <View style={{ marginVertical: 20 }}>
        <FlatList
          data={movies.slice(0, 5)}
          horizontal
          showsHorizontalScrollIndicator={false}
          keyExtractor={(item) => "featured-" + item.id.toString()}
          renderItem={({ item }) => (
            <TouchableOpacity style={styles.featuredContainer} onPress={() => navigation.navigate('MovieDetails', { movie: item })}>
              <View style={styles.featuredCard}>
                <Image source={{ uri: `https://image.tmdb.org/t/p/w500${item.poster_path}` }} style={styles.featuredImage} />
              </View>
            </TouchableOpacity>
          )}
        />
      </View>

      <View style={styles.tabs}>
  {[{ label: "Now playing", value: "now_playing" }, { label: "Upcoming", value: "upcoming" }, { label: "Top rated", value: "top_rated" }, { label: "Popular", value: "popular" }].map((tab) => (
    <TouchableOpacity 
      key={tab.value} 
      onPress={() => {
        if (activeTab === tab.value) {
          scrollToTop(); 
        } else {
          setActiveTab(tab.value);
        }
      }} 
      style={activeTab === tab.value ? styles.activeTabBorder : null}
    >
      <Text style={[styles.tabText, activeTab === tab.value && styles.activeTabText]}>
        {tab.label}
      </Text>
    </TouchableOpacity>
        ))}
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <FlatList
        ref={flatListRef}
        data={movies}
        numColumns={3}
        keyExtractor={(item) => item.id.toString()}
        ListHeaderComponent={renderHeader}
        renderItem={({ item }) => <MovieCard item={item} navigation={navigation} />}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.primary} />}
        onEndReached={loadMore}
        onEndReachedThreshold={0.5}
        ListFooterComponent={loadingMore ? <ActivityIndicator color={Colors.primary} /> : null}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: Colors.background 
  },
  header: { 
    paddingHorizontal: 20, 
    paddingTop: 10,
    marginBottom: 5 
  },
  brandName: { 
    color: Colors.primary, 
    fontSize: 24, 
    fontWeight: 'bold', 
    letterSpacing: 2, 
  },
  scrollContent: { 
    paddingHorizontal: 20, 
    paddingBottom: 150 
  },
  title: { 
    color: "white", 
    fontSize: 18, 
    fontWeight: "600", 
    marginTop: 15 
  },
  tabs: { 
    flexDirection: "row", 
    justifyContent: "space-between", 
    marginTop: 20, 
    marginBottom: 20 
  },
  tabText: { 
    color: "white", 
    fontSize: 14 
  },
  activeTabText: { 
    fontWeight: "bold" 
  },
  activeTabBorder: { 
    borderBottomWidth: 3, 
    borderBottomColor: Colors.surfaceMuted, 
    paddingBottom: 5 
  },
  gridContainer: { 
    flexDirection: "row", 
    flexWrap: "wrap", 
    justifyContent: "flex-start" 
  },
  card: { 
    width: "31%", 
    marginRight: "2.3%", 
    marginBottom: 15 
  },
  image: { 
    width: "100%", 
    height: 150, 
    borderRadius: 12 
  },
  movieTitle: { 
    color: "white", 
    marginTop: 5, 
    fontSize: 12, 
    fontWeight: "600" 
  },
  ratingContainer: { 
    flexDirection: "row", 
    alignItems: "center", 
    marginTop: 4 
  },
  ratingText: { 
    color: "#FFAD14", 
    fontSize: 11, 
    marginLeft: 4 
  },
  featuredContainer: { 
    width: 160, 
    height: 230, 
    marginRight: 20, 
    justifyContent: "center", 
    position: "relative" 
  },
  featuredCard: { 
    width: 145, 
    height: 210, 
    borderRadius: 16, 
    overflow: "hidden",
    alignSelf: "flex-end" 
  },
  featuredImage: { 
    width: "100%", 
    height: "100%" 
  },
});

export default HomeScreen;