import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, Image, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context'; 
import { Colors } from '../theme/colors';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useIsFocused, useRoute } from '@react-navigation/native'; 
import { Ionicons } from '@expo/vector-icons';

const WatchlistScreen = ({ navigation }: any) => {
  const [watchlist, setWatchlist] = useState<any[]>([]);
  const isFocused = useIsFocused();
  const route = useRoute<any>();

  const user = route.params?.user || route.parent?.params?.user;

  const loadWatchlist = async () => {
    if (!user?.id) return;

    try {
      const storageKey = `watchlist_${user.id}`; 
      const storedData = await AsyncStorage.getItem(storageKey);
      
      if (storedData) {
        setWatchlist(JSON.parse(storedData));
      } else {
        setWatchlist([]); 
      }
    } catch (error) {
      console.log("Error loading watchlist", error);
    }
  };

  useEffect(() => {
    if (isFocused) {
      loadWatchlist();
    }
  }, [isFocused, user?.id]); 

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.header}>
        {user?.firstName ? `${user.firstName}'s Watchlist` : "My Watchlist"}
      </Text>
      
      {watchlist.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Ionicons name="bookmark-outline" size={80} color={Colors.surfaceMuted} />
          <Text style={styles.emptyText}>Your watchlist is empty</Text>
        </View>
      ) : (
        <FlatList
          data={watchlist}
          keyExtractor={(item) => item.id.toString()}
          numColumns={3}
          showsVerticalScrollIndicator={false} 
          renderItem={({ item }) => (
            <TouchableOpacity 
              style={styles.card}
              onPress={() => navigation.navigate('MovieDetails', { 
                movie: item, 
                user: user 
              })}
            >
              <Image
                source={{ uri: `https://image.tmdb.org/t/p/w500${item.poster_path}` }}
                style={styles.image}
              />
              <Text style={styles.movieTitle} numberOfLines={1}>{item.title}</Text>
            </TouchableOpacity>
          )}
        />
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: Colors.background, 
    paddingHorizontal: 15 
  },
  header: { 
    color: 'white', 
    fontSize: 24, 
    fontWeight: 'bold', 
    marginTop: 10, 
    marginBottom: 20,
    textAlign: 'center' 
  },
  emptyContainer: { 
    flex: 1, 
    justifyContent: 'center', 
    alignItems: 'center', 
    marginBottom: 100 
  },
  emptyText: { 
    color: Colors.textSecondary, 
    marginTop: 10, 
    fontSize: 16 
  },
  card: { 
    width: "31%", 
    marginRight: "2%", 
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
});

export default WatchlistScreen;