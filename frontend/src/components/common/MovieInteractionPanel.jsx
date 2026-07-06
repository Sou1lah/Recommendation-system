import { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Box, Stack, Typography, Rating, TextField, Divider, Button } from "@mui/material";
import { LoadingButton } from "@mui/lab";
import { toast } from "react-toastify";
import VisibilityOutlinedIcon from "@mui/icons-material/VisibilityOutlined";
import VisibilityIcon from "@mui/icons-material/Visibility";
import FavoriteBorderOutlinedIcon from "@mui/icons-material/FavoriteBorderOutlined";
import FavoriteIcon from "@mui/icons-material/Favorite";
import WatchLaterOutlinedIcon from "@mui/icons-material/WatchLaterOutlined";
import WatchLaterIcon from "@mui/icons-material/WatchLater";
import SendOutlinedIcon from "@mui/icons-material/SendOutlined";

import favoriteApi from "../../api/modules/favorite.api";
import watchApi from "../../api/modules/watch.api";
import watchlistApi from "../../api/modules/watchlist.api";
import reviewApi from "../../api/modules/review.api";

import {
  addFavorite,
  removeFavorite,
  addWatch,
  removeWatch,
  addWatchlist,
  removeWatchlist
} from "../../redux/features/userSlice";
import { setAuthModalOpen } from "../../redux/features/authModalSlice";

const MovieInteractionPanel = ({ media, mediaType, onReviewAdded }) => {
  const dispatch = useDispatch();
  const { user, listFavorites, listWatched, listWatchlist } = useSelector((state) => state.user);

  const [isFavorite, setIsFavorite] = useState(false);
  const [isWatched, setIsWatched] = useState(false);
  const [isWatchlisted, setIsWatchlisted] = useState(false);

  const [favRequest, setFavRequest] = useState(false);
  const [watchRequest, setWatchRequest] = useState(false);
  const [watchlistRequest, setWatchlistRequest] = useState(false);
  const [reviewRequest, setReviewRequest] = useState(false);

  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");

  useEffect(() => {
    if (user && media) {
      setIsFavorite(listFavorites.some(e => e.mediaId.toString() === media.id.toString()));
      setIsWatched(listWatched.some(e => e.mediaId.toString() === media.id.toString()));
      setIsWatchlisted(listWatchlist.some(e => e.mediaId.toString() === media.id.toString()));
    } else {
      setIsFavorite(false);
      setIsWatched(false);
      setIsWatchlisted(false);
    }
  }, [media, user, listFavorites, listWatched, listWatchlist]);

  const handleAction = (callback) => {
    if (!user) {
      dispatch(setAuthModalOpen(true));
      return;
    }
    callback();
  };

  const onFavoriteClick = () => handleAction(async () => {
    if (favRequest) return;
    setFavRequest(true);

    if (isFavorite) {
      const favorite = listFavorites.find(e => e.mediaId.toString() === media.id.toString());
      if (favorite) {
        const { response, err } = await favoriteApi.remove({ favoriteId: favorite.id });
        if (err) toast.error(err.message);
        if (response) {
          dispatch(removeFavorite(favorite));
          toast.success("Removed from favorites");
        }
      }
    } else {
      const body = {
        mediaId: media.id,
        mediaTitle: media.title || media.name,
        mediaType,
        mediaPoster: media.poster_path,
        mediaRate: media.vote_average
      };
      const { response, err } = await favoriteApi.add(body);
      if (err) toast.error(err.message);
      if (response) {
        dispatch(addFavorite(response));
        toast.success("Added to favorites");
      }
    }
    setFavRequest(false);
  });

  const onWatchClick = () => handleAction(async () => {
    if (watchRequest) return;
    setWatchRequest(true);

    if (isWatched) {
      const watchedItem = listWatched.find(e => e.mediaId.toString() === media.id.toString());
      if (watchedItem) {
        const { response, err } = await watchApi.remove({ watchId: watchedItem.id });
        if (err) toast.error(err.message);
        if (response) {
          dispatch(removeWatch(watchedItem));
          toast.success("Removed from watched list");
        }
      }
    } else {
      const body = {
        mediaId: media.id,
        mediaTitle: media.title || media.name,
        mediaType,
        mediaPoster: media.poster_path,
        mediaRate: media.vote_average
      };
      const { response, err } = await watchApi.add(body);
      if (err) toast.error(err.message);
      if (response) {
        dispatch(addWatch(response));
        toast.success("Added to watched list");
      }
    }
    setWatchRequest(false);
  });

  const onWatchlistClick = () => handleAction(async () => {
    if (watchlistRequest) return;
    setWatchlistRequest(true);

    if (isWatchlisted) {
      const watchlistItem = listWatchlist.find(e => e.mediaId.toString() === media.id.toString());
      if (watchlistItem) {
        const { response, err } = await watchlistApi.remove({ watchlistId: watchlistItem.id });
        if (err) toast.error(err.message);
        if (response) {
          dispatch(removeWatchlist(watchlistItem));
          toast.success("Removed from watchlist");
        }
      }
    } else {
      const body = {
        mediaId: media.id,
        mediaTitle: media.title || media.name,
        mediaType,
        mediaPoster: media.poster_path,
        mediaRate: media.vote_average
      };
      const { response, err } = await watchlistApi.add(body);
      if (err) toast.error(err.message);
      if (response) {
        dispatch(addWatchlist(response));
        toast.success("Added to watchlist");
      }
    }
    setWatchlistRequest(false);
  });

  const onPostReview = () => handleAction(async () => {
    if (!comment.trim()) {
      toast.error("Please enter a comment");
      return;
    }
    if (reviewRequest) return;
    setReviewRequest(true);

    const body = {
      content: comment,
      mediaId: media.id,
      mediaType,
      mediaTitle: media.title || media.name,
      mediaPoster: media.poster_path,
      rating
    };

    const { response, err } = await reviewApi.add(body);
    setReviewRequest(false);

    if (err) toast.error(err.message);
    if (response) {
      toast.success("Review posted successfully");
      setComment("");
      if (onReviewAdded) {
        onReviewAdded(response);
      }
    }
  });

  return (
    <Box sx={{
      padding: 3,
      borderRadius: "12px",
      backgroundColor: "background.paper",
      boxShadow: "0 8px 30px rgba(0,0,0,0.3)",
      border: "1px solid rgba(255,255,255,0.05)",
      color: "text.primary"
    }}>
      {/* Action buttons */}
      <Stack direction="row" spacing={2} justifyContent="space-around" sx={{ mb: 3 }}>
        {/* Watch */}
        <Stack
          spacing={1}
          alignItems="center"
          onClick={onWatchClick}
          sx={{
            cursor: "pointer",
            opacity: watchRequest ? 0.5 : 1,
            transition: "all 0.2s ease",
            "&:hover": { transform: "scale(1.05)", color: "primary.main" }
          }}
        >
          {isWatched ? (
            <VisibilityIcon sx={{ fontSize: "2.5rem", color: "primary.main" }} />
          ) : (
            <VisibilityOutlinedIcon sx={{ fontSize: "2.5rem", color: "text.secondary" }} />
          )}
          <Typography variant="body2" sx={{ fontWeight: "500", color: isWatched ? "primary.main" : "text.secondary" }}>
            {isWatched ? "Watched" : "Watch"}
          </Typography>
        </Stack>

        {/* Like */}
        <Stack
          spacing={1}
          alignItems="center"
          onClick={onFavoriteClick}
          sx={{
            cursor: "pointer",
            opacity: favRequest ? 0.5 : 1,
            transition: "all 0.2s ease",
            "&:hover": { transform: "scale(1.05)", color: "error.main" }
          }}
        >
          {isFavorite ? (
            <FavoriteIcon sx={{ fontSize: "2.5rem", color: "error.main" }} />
          ) : (
            <FavoriteBorderOutlinedIcon sx={{ fontSize: "2.5rem", color: "text.secondary" }} />
          )}
          <Typography variant="body2" sx={{ fontWeight: "500", color: isFavorite ? "error.main" : "text.secondary" }}>
            {isFavorite ? "Liked" : "Like"}
          </Typography>
        </Stack>

        {/* Watchlist */}
        <Stack
          spacing={1}
          alignItems="center"
          onClick={onWatchlistClick}
          sx={{
            cursor: "pointer",
            opacity: watchlistRequest ? 0.5 : 1,
            transition: "all 0.2s ease",
            "&:hover": { transform: "scale(1.05)", color: "info.main" }
          }}
        >
          {isWatchlisted ? (
            <WatchLaterIcon sx={{ fontSize: "2.5rem", color: "info.main" }} />
          ) : (
            <WatchLaterOutlinedIcon sx={{ fontSize: "2.5rem", color: "text.secondary" }} />
          )}
          <Typography variant="body2" sx={{ fontWeight: "500", color: isWatchlisted ? "info.main" : "text.secondary" }}>
            {isWatchlisted ? "Watchlist" : "Watchlist"}
          </Typography>
        </Stack>
      </Stack>

      <Divider sx={{ mb: 2, borderColor: "rgba(255,255,255,0.05)" }} />

      {/* Rating */}
      <Box sx={{ mb: 3 }}>
        <Typography variant="body1" align="center" sx={{ mb: 1, fontWeight: "600", color: "text.secondary" }}>
          Rate
        </Typography>
        <Stack direction="row" justifyContent="center">
          <Rating
            name="movie-rating"
            value={rating}
            onChange={(event, newValue) => handleAction(() => setRating(newValue || 1))}
            size="large"
            sx={{
              "& .MuiRating-iconEmpty": {
                color: "rgba(255,255,255,0.15)"
              }
            }}
          />
        </Stack>
      </Box>

      <Divider sx={{ mb: 2, borderColor: "rgba(255,255,255,0.05)" }} />

      {/* Review input */}
      <Box>
        <Typography variant="body1" sx={{ mb: 1, fontWeight: "600", color: "text.secondary" }}>
          Add Comment
        </Typography>
        <TextField
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder={user ? "Write a comment..." : "Sign in to write a comment"}
          disabled={!user}
          multiline
          rows={3}
          fullWidth
          variant="outlined"
          sx={{
            mb: 2,
            "& .MuiOutlinedInput-root": {
              backgroundColor: "rgba(255,255,255,0.02)",
              "&:hover fieldset": {
                borderColor: "primary.main"
              }
            }
          }}
        />
        <LoadingButton
          variant="contained"
          fullWidth
          startIcon={<SendOutlinedIcon />}
          loadingPosition="start"
          loading={reviewRequest}
          onClick={onPostReview}
          disabled={!user || !comment.trim()}
          sx={{
            py: 1.2,
            textTransform: "none",
            fontWeight: "600",
            fontSize: "1rem"
          }}
        >
          Post Review
        </LoadingButton>
      </Box>
    </Box>
  );
};

export default MovieInteractionPanel;
