import responseHandler from "../handlers/response.handler.js";
import tmdbApi from "../tmdb/tmdb.api.js";
import watchModel from "../models/watch.model.js";
import favoriteModel from "../models/favorite.model.js";

// Mood -> TMDB Genre ID mapping
const MOOD_MAP = {
  happy:      { genres: [35, 16, 12],     label: "Feeling Uplifted" },
  sad:        { genres: [18, 10751],      label: "Deep & Meaningful" },
  spicy:      { genres: [10749, 18],      label: "Passion & Drama" },
  curious:    { genres: [878, 9648, 53],  label: "Mind-Bending" },
  chill:      { genres: [16, 10751, 35],  label: "Cozy & Light" },
  scared:     { genres: [27, 53],         label: "Dark & Thrilling" },
  adrenaline: { genres: [28, 53],         label: "Action-Packed" },
  epic:       { genres: [12, 14, 36],     label: "Grand Adventures" },
  inspiring:  { genres: [99, 36, 18],     label: "Real & Inspiring" },
};

const getRecommendations = async (req, res) => {
  try {
    // 1. Fetch watched items and favorites for this user
    const watched = await watchModel.find({ user: req.user.id }).sort("-createdAt");
    const favorites = await favoriteModel.find({ user: req.user.id }).sort("-createdAt");

    const watchedIds = new Set(watched.map(e => e.mediaId.toString()));
    const favoriteIds = new Set(favorites.map(e => e.mediaId.toString()));

    // Combine recent watched and favorites to base recommendations on
    const sourceItems = [];
    const seenSourceIds = new Set();

    // Alternate between watched and favorites to build a balanced source list
    const maxSources = 3;
    let i = 0;
    while (sourceItems.length < maxSources && (i < watched.length || i < favorites.length)) {
      if (i < watched.length) {
        const item = watched[i];
        if (!seenSourceIds.has(item.mediaId.toString())) {
          sourceItems.push(item);
          seenSourceIds.add(item.mediaId.toString());
        }
      }
      if (sourceItems.length >= maxSources) break;
      if (i < favorites.length) {
        const item = favorites[i];
        if (!seenSourceIds.has(item.mediaId.toString())) {
          sourceItems.push(item);
          seenSourceIds.add(item.mediaId.toString());
        }
      }
      i++;
    }

    let recommendedList = [];

    if (sourceItems.length > 0) {
      // 2. Fetch recommendations for each source item
      for (const item of sourceItems) {
        try {
          const tmdbRes = await tmdbApi.mediaRecommend({
            mediaType: item.mediaType,
            mediaId: item.mediaId
          });
          if (tmdbRes && tmdbRes.results) {
            const labeled = tmdbRes.results.map(r => ({
              ...r,
              mediaType: r.media_type || item.mediaType
            }));
            recommendedList.push(...labeled);
          }
        } catch (err) {
          console.error(`Error fetching recommendations for ${item.mediaTitle}:`, err);
        }
      }

      // Remove duplicates and filter out items the user has already watched or liked
      const seenRecIds = new Set();
      recommendedList = recommendedList.filter(item => {
        const idStr = item.id.toString();
        if (watchedIds.has(idStr) || favoriteIds.has(idStr) || seenRecIds.has(idStr)) {
          return false;
        }
        seenRecIds.add(idStr);
        return true;
      });

      recommendedList = recommendedList.slice(0, 60);
    }

    // 3. Fallback: If no recommendations found, get popular movies
    if (recommendedList.length === 0) {
      try {
        const popularMoviesPage1 = await tmdbApi.mediaList({
          mediaType: "movie",
          mediaCategory: "popular",
          page: 1
        });
        const popularMoviesPage2 = await tmdbApi.mediaList({
          mediaType: "movie",
          mediaCategory: "popular",
          page: 2
        });
        const results = [
          ...(popularMoviesPage1?.results || []),
          ...(popularMoviesPage2?.results || [])
        ];
        recommendedList = results.map(item => ({
          ...item,
          mediaType: "movie"
        })).slice(0, 40);
      } catch (err) {
        console.error("Error fetching popular fallback recommendations:", err);
      }
    }

    responseHandler.ok(res, recommendedList);
  } catch (error) {
    console.error("Error in getRecommendations controller:", error);
    responseHandler.error(res);
  }
};

const getMoodRecommendations = async (req, res) => {
  try {
    const { mood } = req.params;
    const moodConfig = MOOD_MAP[mood.toLowerCase()];

    if (!moodConfig) {
      return responseHandler.badrequest(res, `Invalid mood: ${mood}. Valid moods: ${Object.keys(MOOD_MAP).join(", ")}`);
    }

    const allowedGenres = new Set(moodConfig.genres);

    // Step 1: Gather the user's personalized recommendation pool
    const watched = await watchModel.find({ user: req.user.id }).sort("-createdAt");
    const favorites = await favoriteModel.find({ user: req.user.id }).sort("-createdAt");

    const watchedIds = new Set(watched.map(e => e.mediaId.toString()));
    const favoriteIds = new Set(favorites.map(e => e.mediaId.toString()));

    const sourceItems = [];
    const seenSourceIds = new Set();
    const maxSources = 5; // use more sources for mood to widen the pool

    let idx = 0;
    while (sourceItems.length < maxSources && (idx < watched.length || idx < favorites.length)) {
      if (idx < watched.length) {
        const item = watched[idx];
        if (!seenSourceIds.has(item.mediaId.toString())) {
          sourceItems.push(item);
          seenSourceIds.add(item.mediaId.toString());
        }
      }
      if (sourceItems.length >= maxSources) break;
      if (idx < favorites.length) {
        const item = favorites[idx];
        if (!seenSourceIds.has(item.mediaId.toString())) {
          sourceItems.push(item);
          seenSourceIds.add(item.mediaId.toString());
        }
      }
      idx++;
    }

    let candidatePool = [];

    // Phase 1: Personalized recommendations from user's history
    if (sourceItems.length > 0) {
      for (const item of sourceItems) {
        try {
          const tmdbRes = await tmdbApi.mediaRecommend({
            mediaType: item.mediaType,
            mediaId: item.mediaId
          });
          if (tmdbRes && tmdbRes.results) {
            const labeled = tmdbRes.results.map(r => ({
              ...r,
              mediaType: r.media_type || item.mediaType
            }));
            candidatePool.push(...labeled);
          }
        } catch (err) {
          // silently skip
        }
      }
    }

    // Phase 2: Add TMDB Discover results for each mood genre as enrichment
    for (const genreId of moodConfig.genres) {
      try {
        const discoverRes = await tmdbApi.mediaDiscover({
          mediaType: "movie",
          with_genres: genreId,
          page: 1
        });
        if (discoverRes && discoverRes.results) {
          candidatePool.push(...discoverRes.results.map(m => ({ ...m, mediaType: "movie" })));
        }
      } catch (err) {
        // silently skip
      }
    }

    // Phase 3: Apply the Mood Genre Mask — keep only movies that match the mood's genres
    const seenIds = new Set();
    const moodFiltered = candidatePool.filter(item => {
      const idStr = item.id.toString();
      // Skip already seen, already watched, already liked
      if (seenIds.has(idStr) || watchedIds.has(idStr) || favoriteIds.has(idStr)) return false;
      seenIds.add(idStr);

      // Check genre intersection
      const itemGenres = item.genre_ids || [];
      return itemGenres.some(g => allowedGenres.has(g));
    });

    // Phase 4: Sort by popularity (descending) for a premium feel
    moodFiltered.sort((a, b) => (b.popularity || 0) - (a.popularity || 0));

    const result = moodFiltered.slice(0, 40);

    responseHandler.ok(res, {
      mood: mood.toLowerCase(),
      label: moodConfig.label,
      results: result
    });
  } catch (error) {
    console.error("Error in getMoodRecommendations:", error);
    responseHandler.error(res);
  }
};

export default { getRecommendations, getMoodRecommendations };
