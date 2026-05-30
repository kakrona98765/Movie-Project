const API_KEY = "35087951b311a960a6798055eeb9eebc";
const BASE_URL = "https://api.themoviedb.org/3";

export const getMoviesByCategory = async (category: string, pageNum: number) => {
  try {
    const response = await fetch(`${BASE_URL}/movie/${category}?api_key=${API_KEY}&page=${pageNum}`);
    const data = await response.json();
    return data.results || [];
  } catch (error) {
    console.error("API Error:", error);
    return [];
  }
};

export const getMovieDetails = async (movieId: number) => {
  try {
    const response = await fetch(
      `${BASE_URL}/movie/${movieId}?api_key=${API_KEY}&language=en-US`
    );
    const data = await response.json();
    return data;
  } catch (error) {
    console.error("Detail API Error:", error);
    return null;
  }
};

export const getMovieCredits = async (movieId: number) => {
  const response = await fetch(`${BASE_URL}/movie/${movieId}/credits?api_key=${API_KEY}`);
  return await response.json();
};

export const getMovieReviews = async (movieId: number) => {
  try {
    const response = await fetch(
      `${BASE_URL}/movie/${movieId}/reviews?api_key=${API_KEY}&language=en-US&page=1`
    );
    const data = await response.json();
    return data.results || [];
  } catch (error) {
    console.error('Reviews API Error:', error);
    return [];
  }
};

export const searchMovies = async (query: string) => {
  try {
    const response = await fetch(
      `${BASE_URL}/search/movie?api_key=${API_KEY}&query=${query}&language=en-US`
    );
    const data = await response.json();
    return data.results || [];
  } catch (error) {
    console.error("Search Error:", error);
    return [];
  }
};