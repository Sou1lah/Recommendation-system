import DeleteIcon from '@mui/icons-material/Delete';
import { LoadingButton } from '@mui/lab';
import { Box, Button, Grid, Stack, Typography, Tab, Tabs, Rating, Paper } from "@mui/material";
import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from "react-redux";
import { Link, useLocation } from 'react-router-dom';
import { toast } from "react-toastify";
import dayjs from "dayjs";
import FavoriteIcon from '@mui/icons-material/Favorite';
import VisibilityIcon from '@mui/icons-material/Visibility';
import WatchLaterIcon from '@mui/icons-material/WatchLater';
import RateReviewIcon from '@mui/icons-material/RateReview';

import Container from '../components/common/Container';
import MediaItem from "../components/common/MediaItem";
import uiConfigs from '../configs/ui.config';
import tmdbConfigs from '../api/configs/tmdb.Configs';
import { routesGen } from '../routes/routes';

import reviewApi from '../api/modules/review.api';
import favoriteApi from '../api/modules/favorite.api';
import watchApi from '../api/modules/watch.api';
import watchlistApi from '../api/modules/watchlist.api';

import { removeFavorite, removeWatch, removeWatchlist } from '../redux/features/userSlice';
import { setGlobalLoading } from '../redux/features/globalLoadingSlice';

const ReviewItem = ({ review, onRemoved }) => {
  const [onRequest, setOnRequest] = useState(false);

  const onRemove = async () => {
    if (onRequest) return;
    setOnRequest(true);
    const { response, err } = await reviewApi.remove({ reviewId: review.id });
    setOnRequest(false);

    if (err) toast.error(err.message);
    if (response) {
      toast.success("Review removed successfully");
      onRemoved(review.id);
    }
  };

  return (
    <Box sx={{
      display: "flex",
      flexDirection: { xs: "column", sm: "row" },
      gap: 3,
      padding: 3,
      borderRadius: "12px",
      backgroundColor: "background.paper",
      border: "1px solid rgba(255,255,255,0.05)",
      transition: "all 0.3s ease",
      "&:hover": {
        boxShadow: "0 4px 20px rgba(0,0,0,0.2)",
        borderColor: "rgba(255,255,255,0.1)"
      }
    }}>
      {/* poster */}
      <Box sx={{
        width: { xs: "100%", sm: "120px" },
        minWidth: "120px",
        height: "180px",
        borderRadius: "8px",
        overflow: "hidden",
        ...uiConfigs.style.backgroundImage(tmdbConfigs.posterPath(review.mediaPoster))
      }} component={Link} to={routesGen.mediaDetail(review.mediaType, review.mediaId)} />

      {/* details */}
      <Stack spacing={2} flexGrow={1}>
        <Stack spacing={1}>
          <Typography
            variant="h5"
            fontWeight="700"
            component={Link}
            to={routesGen.mediaDetail(review.mediaType, review.mediaId)}
            sx={{
              color: "text.primary",
              textDecoration: "none",
              "&:hover": { color: "primary.main" }
            }}
          >
            {review.mediaTitle}
          </Typography>
          <Stack direction="row" alignItems="center" spacing={1.5}>
            <Rating
              value={review.rating || 5}
              readOnly
              size="small"
              sx={{
                "& .MuiRating-iconEmpty": {
                  color: "rgba(255,255,255,0.15)"
                }
              }}
            />
            <Typography variant="caption" sx={{ color: "text.secondary" }}>
              {dayjs(review.createdAt).format("DD-MM-YYYY HH:mm:ss")}
            </Typography>
          </Stack>
        </Stack>

        <Typography variant="body1" sx={{ color: "text.secondary", fontStyle: "italic" }}>
          "{review.content}"
        </Typography>

        <LoadingButton
          variant="contained"
          color="error"
          size="small"
          startIcon={<DeleteIcon />}
          loading={onRequest}
          onClick={onRemove}
          sx={{ width: "max-content", textTransform: "none", fontWeight: "600" }}
        >
          Remove
        </LoadingButton>
      </Stack>
    </Box>
  );
};

const ActivityItem = ({ media, onRemove }) => {
  const [onRequest, setOnRequest] = useState(false);

  const handleRemove = async () => {
    if (onRequest) return;
    setOnRequest(true);
    await onRemove(media.id);
    setOnRequest(false);
  };

  return (
    <Grid item xs={12} sm={6} md={4} lg={3}>
      <Box sx={{
        position: "relative",
        transition: "all 0.3s ease",
        "&:hover": { transform: "translateY(-5px)" }
      }}>
        <MediaItem media={media} mediaType={media.mediaType} />
        <Button
          fullWidth
          variant="contained"
          color="error"
          startIcon={<DeleteIcon />}
          onClick={handleRemove}
          disabled={onRequest}
          sx={{
            mt: 1,
            borderRadius: "0 0 8px 8px",
            textTransform: "none",
            fontWeight: "600"
          }}
        >
          Remove
        </Button>
      </Box>
    </Grid>
  );
};

const FeedItem = ({ item }) => {
  const getIcon = () => {
    switch (item.actionType) {
      case "like":
        return <FavoriteIcon sx={{ color: "error.main" }} />;
      case "watchlist":
        return <WatchLaterIcon sx={{ color: "info.main" }} />;
      case "watched":
        return <VisibilityIcon sx={{ color: "primary.main" }} />;
      case "review":
        return <RateReviewIcon sx={{ color: "success.main" }} />;
      default:
        return null;
    }
  };

  const getActionText = () => {
    switch (item.actionType) {
      case "like":
        return "liked this movie/series";
      case "watchlist":
        return "added this movie/series to wishlist";
      case "watched":
        return "marked this movie/series as watched";
      case "review":
        return `reviewed this movie/series`;
      default:
        return "";
    }
  };

  const posterPath = item.mediaPoster || item.poster_path;
  const title = item.mediaTitle || item.title || item.name;

  return (
    <Paper sx={{
      p: 2.5,
      mb: 2,
      display: "flex",
      alignItems: "center",
      gap: 2.5,
      backgroundColor: "background.paper",
      border: "1px solid rgba(255,255,255,0.05)",
      borderRadius: "12px",
      transition: "all 0.3s ease",
      "&:hover": {
        borderColor: "rgba(255,255,255,0.12)",
        boxShadow: "0 4px 15px rgba(0,0,0,0.15)"
      }
    }}>
      {/* Poster */}
      <Box sx={{
        width: "60px",
        minWidth: "60px",
        height: "90px",
        borderRadius: "6px",
        overflow: "hidden",
        ...uiConfigs.style.backgroundImage(tmdbConfigs.posterPath(posterPath))
      }} component={Link} to={routesGen.mediaDetail(item.mediaType, item.mediaId || item.id)} />

      {/* Info */}
      <Box sx={{ flexGrow: 1 }}>
        <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 0.5 }}>
          {getIcon()}
          <Typography variant="body1" sx={{ fontWeight: "600" }}>
            You {getActionText()}
          </Typography>
        </Stack>

        <Typography
          variant="h6"
          fontWeight="700"
          component={Link}
          to={routesGen.mediaDetail(item.mediaType, item.mediaId || item.id)}
          sx={{
            color: "text.primary",
            textDecoration: "none",
            fontSize: "1.1rem",
            display: "inline-block",
            mb: 0.5,
            "&:hover": { color: "primary.main" }
          }}
        >
          {title}
        </Typography>

        {item.actionType === "review" && (
          <Stack spacing={1} sx={{ mt: 1, pl: 1, borderLeft: "2px solid rgba(255,255,255,0.1)" }}>
            <Rating
              value={item.rating || 5}
              readOnly
              size="small"
              sx={{
                "& .MuiRating-iconEmpty": {
                  color: "rgba(255,255,255,0.15)"
                }
              }}
            />
            <Typography variant="body2" sx={{ color: "text.secondary", fontStyle: "italic" }}>
              "{item.content}"
            </Typography>
          </Stack>
        )}

        <Typography variant="caption" sx={{ display: "block", mt: 1, color: "text.secondary" }}>
          {dayjs(item.createdAt).format("DD-MM-YYYY HH:mm:ss")}
        </Typography>
      </Box>
    </Paper>
  );
};

const ReviewList = () => {
  const dispatch = useDispatch();
  const location = useLocation();
  const { listFavorites, listWatched, listWatchlist } = useSelector((state) => state.user);

  const [reviews, setReviews] = useState([]);
  const [tabValue, setTabValue] = useState(0);
  const [activities, setActivities] = useState([]);

  useEffect(() => {
    const getReviews = async () => {
      dispatch(setGlobalLoading(true));
      const { response, err } = await reviewApi.getList();
      dispatch(setGlobalLoading(false));

      if (err) toast.error(err.message);
      if (response) {
        setReviews(response);
      }
    };
    getReviews();
  }, [dispatch]);

  // Synchronize Tab selection based on current URL path
  useEffect(() => {
    const path = location.pathname;
    if (path.includes("favorites")) {
      setTabValue(1);
    } else if (path.includes("watchlist") || path.includes("wishlist")) {
      setTabValue(2);
    } else if (path.includes("activity")) {
      setTabValue(3);
    } else {
      setTabValue(0); // Default to Reviews
    }
  }, [location]);

  // Build the chronological unified Activity Feed
  useEffect(() => {
    const allActivities = [
      ...reviews.map(e => ({ ...e, actionType: "review", date: new Date(e.createdAt) })),
      ...listFavorites.map(e => ({ ...e, actionType: "like", date: new Date(e.createdAt) })),
      ...listWatchlist.map(e => ({ ...e, actionType: "watchlist", date: new Date(e.createdAt) })),
      ...listWatched.map(e => ({ ...e, actionType: "watched", date: new Date(e.createdAt) }))
    ];
    // Sort descending chronologically
    allActivities.sort((a, b) => b.date - a.date);
    setActivities(allActivities);
  }, [reviews, listFavorites, listWatchlist, listWatched]);

  const handleTabChange = (event, newValue) => {
    setTabValue(newValue);
  };

  const onReviewRemoved = (id) => {
    setReviews(reviews.filter(e => e.id !== id));
  };

  const handleRemoveFavorite = async (id) => {
    const favorite = listFavorites.find(e => e.id === id);
    if (!favorite) return;
    const { response, err } = await favoriteApi.remove({ favoriteId: favorite.id });
    if (err) toast.error(err.message);
    if (response) {
      dispatch(removeFavorite(favorite));
      toast.success("Removed from favorites");
    }
  };

  const handleRemoveWatchlist = async (id) => {
    const watchlistItem = listWatchlist.find(e => e.id === id);
    if (!watchlistItem) return;
    const { response, err } = await watchlistApi.remove({ watchlistId: watchlistItem.id });
    if (err) toast.error(err.message);
    if (response) {
      dispatch(removeWatchlist(watchlistItem));
      toast.success("Removed from watchlist");
    }
  };

  return (
    <Box sx={{ ...uiConfigs.style.mainContent, minHeight: "100vh", pt: "8rem" }}>
      <Container header="Your Activity & Profile">
        <Box sx={{ width: '100%', mb: 4 }}>
          <Tabs
            value={tabValue}
            onChange={handleTabChange}
            variant="scrollable"
            scrollButtons="auto"
            sx={{
              borderBottom: 1,
              borderColor: 'divider',
              '& .MuiTab-root': {
                fontSize: "1.1rem",
                fontWeight: "600",
                textTransform: "none",
                minWidth: 120,
                color: "text.secondary",
                '&.Mui-selected': {
                  color: 'primary.main',
                }
              }
            }}
          >
            <Tab label={`Reviews (${reviews.length})`} />
            <Tab label={`Favorites (${listFavorites.length})`} />
            <Tab label={`Wishlist (${listWatchlist.length})`} />
            <Tab label={`Activity (${activities.length})`} />
          </Tabs>
        </Box>

        {/* Reviews Tab */}
        {tabValue === 0 && (
          <Stack spacing={3}>
            {reviews.length === 0 ? (
              <Typography variant="body1" color="text.secondary" align="center" sx={{ py: 5 }}>
                You haven't written any reviews yet.
              </Typography>
            ) : (
              reviews.map((review) => (
                <ReviewItem key={review.id} review={review} onRemoved={onReviewRemoved} />
              ))
            )}
          </Stack>
        )}

        {/* Favorites Tab */}
        {tabValue === 1 && (
          <Grid container spacing={2}>
            {listFavorites.length === 0 ? (
              <Grid item xs={12}>
                <Typography variant="body1" color="text.secondary" align="center" sx={{ py: 5 }}>
                  You haven't liked any movies or series yet.
                </Typography>
              </Grid>
            ) : (
              listFavorites.map((media) => (
                <ActivityItem
                  key={media.id}
                  media={media}
                  onRemove={handleRemoveFavorite}
                />
              ))
            )}
          </Grid>
        )}

        {/* Wishlist Tab */}
        {tabValue === 2 && (
          <Grid container spacing={2}>
            {listWatchlist.length === 0 ? (
              <Grid item xs={12}>
                <Typography variant="body1" color="text.secondary" align="center" sx={{ py: 5 }}>
                  You haven't added any movies or series to your wishlist yet.
                </Typography>
              </Grid>
            ) : (
              listWatchlist.map((media) => (
                <ActivityItem
                  key={media.id}
                  media={media}
                  onRemove={handleRemoveWatchlist}
                />
              ))
            )}
          </Grid>
        )}

        {/* Activity Feed Tab */}
        {tabValue === 3 && (
          <Stack spacing={1}>
            {activities.length === 0 ? (
              <Typography variant="body1" color="text.secondary" align="center" sx={{ py: 5 }}>
                No recent activity recorded.
              </Typography>
            ) : (
              activities.map((item, index) => (
                <FeedItem key={index} item={item} />
              ))
            )}
          </Stack>
        )}
      </Container>
    </Box>
  );
};

export default ReviewList;