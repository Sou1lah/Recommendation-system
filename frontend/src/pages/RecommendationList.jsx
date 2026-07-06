import { LoadingButton } from "@mui/lab";
import { Box, Stack, Typography } from "@mui/material";
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useLocation } from "react-router-dom";
import userApi from "../api/modules/user.api";
import uiConfigs from "../configs/ui.config";
import MediaGrid from "../components/common/MediaGrid";
import { setAppState } from "../redux/features/appStateSlice";
import { setGlobalLoading } from "../redux/features/globalLoadingSlice";
import { toast } from "react-toastify";

const RecommendationList = () => {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.user);
  const location = useLocation();

  const searchParams = new URLSearchParams(location.search);
  const moodParam = searchParams.get("mood");

  const [allMedias, setAllMedias] = useState([]);
  const [displayedMedias, setDisplayedMedias] = useState([]);
  const [currPage, setCurrPage] = useState(1);
  const [loading, setLoading] = useState(false);

  const pageSize = 16;

  useEffect(() => {
    dispatch(setAppState("recommendations"));
    window.scrollTo(0, 0);
  }, [dispatch]);

  useEffect(() => {
    const getRecommendations = async () => {
      dispatch(setGlobalLoading(true));
      setLoading(true);

      const { response, err } = moodParam
        ? await userApi.getMoodRecommendations({ mood: moodParam })
        : await userApi.getRecommendations();

      setLoading(false);
      dispatch(setGlobalLoading(false));

      if (err) toast.error(err.message);
      if (response) {
        // Mood response comes inside { results: [...] }
        const medias = moodParam ? response.results : response;
        setAllMedias(medias || []);
        setDisplayedMedias((medias || []).slice(0, pageSize));
      }
    };

    if (user) {
      getRecommendations();
    }
  }, [user, dispatch]);

  const onLoadMore = () => {
    const nextPage = currPage + 1;
    const nextMedias = allMedias.slice(0, nextPage * pageSize);
    setDisplayedMedias(nextMedias);
    setCurrPage(nextPage);
  };

  return (
    <Box sx={{ ...uiConfigs.style.mainContent, pt: "8rem", minHeight: "100vh" }}>
      <Stack spacing={4}>
        <Stack direction="row" alignItems="center" justifyContent="space-between">
          <Typography fontWeight="700" variant="h4" textTransform="uppercase">
            {moodParam ? `Your Vibe Feed: ${moodParam}` : "Recommendations For You"}
          </Typography>
        </Stack>

        {displayedMedias.length === 0 ? (
          <Typography variant="body1" color="text.secondary" align="center" sx={{ py: 10 }}>
            {user ? "No recommendations found. Try watching or rating more movies!" : "Please log in to see personalized recommendations."}
          </Typography>
        ) : (
          <>
            <MediaGrid medias={displayedMedias} />
            {displayedMedias.length < allMedias.length && (
              <LoadingButton
                sx={{ marginTop: 4 }}
                fullWidth
                color="primary"
                loading={loading}
                onClick={onLoadMore}
                variant="outlined"
              >
                Load More
              </LoadingButton>
            )}
          </>
        )}
      </Stack>
    </Box>
  );
};

export default RecommendationList;
