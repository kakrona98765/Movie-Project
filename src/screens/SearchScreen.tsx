import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, FlatList, Image, TouchableOpacity, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../theme/colors';
import { searchMovies } from '../api/tmdb';
import { useRoute } from '@react-navigation/native';

const SearchScreen = ({ navigation }: any) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);

  const route = useRoute<any>();
  const user = route.params?.user || route.parent?.params?.user;

  const performSearch = async (q: string) => {
    const query = q.trim();
    if (query.length === 0) {
      setResults([]);
      setHasSearched(false);
      return;
    }

    setLoading(true);
    try {
      const data = await searchMovies(query);
      setResults(data || []);
      setHasSearched(true);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const getYear = (dateString: string) => {
    if (!dateString) return 'N/A';
    return dateString.split('-')[0];
  };

  const renderEmptyState = () => {
    if (hasSearched) {
      return (
        <View style={styles.emptyContainer}>
          <Ionicons name="alert-circle-outline" size={80} color="#3A3F47" />
          <Text style={styles.emptyText}>No results found for "{searchQuery}"</Text>
        </View>
      );
    }
    return (
      <View style={styles.emptyContainer}>
        <Ionicons name="search-outline" size={80} color="#3A3F47" />
        <Text style={styles.emptyText}>Find your favorite movies</Text>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="chevron-back" size={24} color="white" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Search</Text>
        <TouchableOpacity>
          <Ionicons name="information-circle-outline" size={24} color="white" />
        </TouchableOpacity>
      </View>

      <View style={styles.searchContainer}>
        <TextInput
          placeholder="Search name of the movie"
          placeholderTextColor={Colors.textMuted || '#67686D'}
          style={styles.searchInput}
          value={searchQuery}
          onChangeText={(val) => {
            setSearchQuery(val);
            performSearch(val);
          }}
          autoCorrect={false}
          autoCapitalize="none"
          onSubmitEditing={() => performSearch(searchQuery)}
        />
        <TouchableOpacity onPress={() => performSearch(searchQuery)}>
          <Ionicons name="search" size={20} color={Colors.textMuted || '#67686D'} />
        </TouchableOpacity>
      </View>

      {loading ? (
        <ActivityIndicator size="large" color={Colors.primary || '#0296E5'} style={{ marginTop: 50 }} />
      ) : results.length > 0 ? (
        <FlatList
          data={results}
          keyExtractor={(item: any) => item.id.toString()}
          contentContainerStyle={{ paddingBottom: 100 }}
          renderItem={({ item }) => (
            <TouchableOpacity 
              style={styles.movieRow}
              onPress={() => navigation.navigate('MovieDetails', { 
                movie: item, 
                user: user 
              })}
            >
              <Image
                source={{ 
                  uri: item.poster_path 
                    ? `https://image.tmdb.org/t/p/w500${item.poster_path}`
                    : 'https://via.placeholder.com/500x750.png?text=No+Poster'
                }}
                style={styles.image}
              />
              
              <View style={styles.infoContainer}>
                <Text style={styles.movieTitle} numberOfLines={2}>{item.title}</Text>
                
                <View style={styles.metaRow}>
                  <Ionicons name="star-outline" size={14} color="#FF9800" />
                  <Text style={styles.ratingText}>
                    {item.vote_average ? item.vote_average.toFixed(1) : '0.0'}
                  </Text>
                </View>

                <View style={styles.metaRow}>
                  <Ionicons name="ticket-outline" size={14} color="#92929D" />
                  <Text style={styles.metaText}>Action</Text> 
                </View>

                <View style={styles.metaRow}>
                  <Ionicons name="calendar-outline" size={14} color="#92929D" />
                  <Text style={styles.metaText}>{getYear(item.release_date)}</Text>
                </View>

                <View style={styles.metaRow}>
                  <Ionicons name="time-outline" size={14} color="#92929D" />
                  <Text style={styles.metaText}>139 minutes</Text>
                </View>
              </View>
            </TouchableOpacity>
          )}
        />
      ) : (
        renderEmptyState()
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: '#242A32', 
    paddingHorizontal: 24 
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 10,
    marginBottom: 20
  },
  headerTitle: {
    color: 'white',
    fontSize: 18,
    fontWeight: '600'
  },
  searchContainer: {
    backgroundColor: '#3A3F47', 
    borderRadius: 16,
    height: 42,
    paddingHorizontal: 15,
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 25,
  },
  searchInput: { 
    color: "white", 
    flex: 1, 
    fontSize: 14 
  },
  movieRow: {
    flexDirection: 'row',
    marginBottom: 20,
    alignItems: 'center'
  },
  image: { 
    width: 95, 
    height: 120, 
    borderRadius: 16,
    backgroundColor: '#3A3F47'
  },
  infoContainer: {
    flex: 1,
    marginLeft: 15,
    justifyContent: 'center'
  },
  movieTitle: { 
    color: "white", 
    fontSize: 16, 
    fontWeight: "400",
    marginBottom: 4
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4
  },
  ratingText: {
    color: '#FF9800', 
    fontSize: 12,
    marginLeft: 6,
    fontWeight: '600'
  },
  metaText: {
    color: '#92929D', 
    fontSize: 12,
    marginLeft: 6
  },
  emptyContainer: { 
    flex: 1, 
    justifyContent: 'center', 
    alignItems: 'center', 
    paddingBottom: 100 
  },
  emptyText: { 
    color: '#92929D', 
    marginTop: 10, 
    fontSize: 16 
  }
});

export default SearchScreen;