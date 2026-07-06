import React, { useEffect, useState, useCallback } from 'react';
import { useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import HeroSlide from '../components/common/HeroSlide';
import tmdbConfigs from '../api/configs/tmdb.Configs';
import { Box, Button, Stack, Typography, Chip, useTheme } from '@mui/material';
import uiConfigs from '../configs/ui.config';
import Container from '../components/common/Container';
import MediaSlide from '../components/common/MediaSlide';
import MoodFab from '../components/common/MoodFab';
import userApi from '../api/modules/user.api';
import { toast } from 'react-toastify';

// Icons
import SentimentSatisfiedAltIcon from "@mui/icons-material/SentimentSatisfiedAlt";
import WaterDropIcon from "@mui/icons-material/WaterDrop";
import LocalFireDepartmentIcon from "@mui/icons-material/LocalFireDepartment";
import PsychologyIcon from "@mui/icons-material/Psychology";
import SpaIcon from "@mui/icons-material/Spa";
import NightlightRoundIcon from "@mui/icons-material/NightlightRound";
import SpeedIcon from "@mui/icons-material/Speed";
import ExploreIcon from "@mui/icons-material/Explore";
import LightbulbIcon from "@mui/icons-material/Lightbulb";

const MOOD_META = {
  happy:      { icon: SentimentSatisfiedAltIcon, gradient: "linear-gradient(135deg, #FFD54F 0%, #FFB300 100%)" },
  sad:        { icon: WaterDropIcon,             gradient: "linear-gradient(135deg, #90CAF9 0%, #42A5F5 100%)" },
  spicy:      { icon: LocalFireDepartmentIcon,   gradient: "linear-gradient(135deg, #EF5350 0%, #E53935 100%)" },
  curious:    { icon: PsychologyIcon,            gradient: "linear-gradient(135deg, #CE93D8 0%, #AB47BC 100%)" },
  chill:      { icon: SpaIcon,                   gradient: "linear-gradient(135deg, #80CBC4 0%, #26A69A 100%)" },
  scared:     { icon: NightlightRoundIcon,       gradient: "linear-gradient(135deg, #78909C 0%, #37474F 100%)" },
  adrenaline: { icon: SpeedIcon,                 gradient: "linear-gradient(135deg, #FF8A65 0%, #F4511E 100%)" },
  epic:       { icon: ExploreIcon,               gradient: "linear-gradient(135deg, #A1887F 0%, #6D4C41 100%)" },
  inspiring:  { icon: LightbulbIcon,             gradient: "linear-gradient(135deg, #DCE775 0%, #C0CA33 100%)" },
};

const Homepage = () => {
  const { user } = useSelector((state) => state.user);
  const [recommendations, setRecommendations] = useState([]);
  const [currentMood, setCurrentMood] = useState(null);
  const [moodResults, setMoodResults] = useState([]);
  const [moodLabel, setMoodLabel] = useState("");
  const [moodLoading, setMoodLoading] = useState(false);
  const theme = useTheme();

  useEffect(() => {
    const fetchRecommendations = async () => {
      if (!user) {
        setRecommendations([]);
        return;
      }
      const { response, err } = await userApi.getRecommendations();
      if (response) setRecommendations(response);
      if (err) toast.error(err.message);
    };

    fetchRecommendations();
  }, [user]);

  const handleMoodSelect = useCallback(async (mood) => {
    if (!mood) {
      setCurrentMood(null);
      setMoodResults([]);
      setMoodLabel("");
      return;
    }

    setCurrentMood(mood);
    setMoodLoading(true);

    const { response, err } = await userApi.getMoodRecommendations({ mood });

    setMoodLoading(false);

    if (err) {
      toast.error(err.message);
      return;
    }

    if (response) {
      setMoodResults(response.results || []);
      setMoodLabel(response.label || "");
    }
  }, []);

  const moreButton = (to) => (
    <Button
      component={Link}
      to={to}
      variant="text"
      size="small"
      sx={{
        textTransform: "none",
        fontWeight: "700",
        fontSize: "0.95rem",
        color: "primary.main",
        "&:hover": {
          backgroundColor: `${theme.palette.primary.main}14`
        }
      }}
    >
      More →
    </Button>
  );

  const moodMeta = currentMood ? MOOD_META[currentMood] : null;
  const MoodIcon = moodMeta?.icon;

  const moodSectionHeader = currentMood && moodLabel && MoodIcon ? (
    <Stack direction="row" alignItems="center" spacing={1.5}>
      <Chip
        icon={<MoodIcon sx={{ color: '#fff !important' }} />}
        label={moodLabel}
        sx={{
          background: moodMeta.gradient,
          color: "#fff",
          fontWeight: "700",
          fontSize: "0.85rem",
          height: 32,
          '& .MuiChip-icon': {
            marginLeft: '8px'
          }
        }}
      />
      <Typography variant="caption" sx={{ color: "text.secondary" }}>
        Curated for your current vibe
      </Typography>
    </Stack>
  ) : null;

  return (
    <>
      <HeroSlide
        mediaType={tmdbConfigs.mediaType.movie}
        mediaCategory={tmdbConfigs.mediaCategory.popular}
      />

      <Box marginTop="-4rem" sx={{...uiConfigs.style.mainContent}}>

        {/* Mood-Driven Section */}
        {user && currentMood && moodResults.length > 0 && (
          <Box sx={{
            mb: 2,
            p: 3,
            borderRadius: "16px",
            background: `linear-gradient(135deg, ${theme.palette.primary.main}10 0%, ${theme.palette.primary.dark}10 100%)`,
            border: `1px solid ${theme.palette.primary.main}20`,
          }}>
            <Stack spacing={2}>
              <Stack direction="row" alignItems="center" justifyContent="space-between">
                <Box>
                  <Typography variant="h5" fontWeight="800" textTransform="uppercase" sx={{ mb: 0.5, color: "text.primary" }}>
                    Your Vibe Feed
                  </Typography>
                  {moodSectionHeader}
                </Box>
                <Stack direction="row" spacing={1} alignItems="center">
                  {moreButton(`/recommendations?mood=${currentMood}`)}
                  <Button
                    size="small"
                    onClick={() => handleMoodSelect(null)}
                    sx={{
                      textTransform: "none",
                      color: "text.secondary",
                      "&:hover": { color: "text.primary", backgroundColor: "action.hover" }
                    }}
                  >
                    Clear ✕
                  </Button>
                </Stack>
              </Stack>
              <MediaSlide medias={moodResults} />
            </Stack>
          </Box>
        )}

        <Container header="Trending Movies" action={moreButton("/movie")}>
          <MediaSlide mediaType={tmdbConfigs.mediaType.movie}
          mediaCategory={tmdbConfigs.mediaCategory.popular} />
        </Container>

        {user && recommendations.length > 0 && (
          <Container header="Based on movies you watch" action={moreButton("/recommendations")}>
            <MediaSlide medias={recommendations.slice(0, 20)} />
          </Container>
        )}

        <Container header="Must-Watch Series" action={moreButton("/tv")}>
          <MediaSlide mediaType={tmdbConfigs.mediaType.tv}
          mediaCategory={tmdbConfigs.mediaCategory.popular} />
        </Container>

        <Container header="Hot Right Now" action={moreButton("/movie")}>
          <MediaSlide mediaType={tmdbConfigs.mediaType.movie}
          mediaCategory={tmdbConfigs.mediaCategory.top_rated} />
        </Container>

        <Container header="Binge-Worthy Series" action={moreButton("/tv")}>
          <MediaSlide mediaType={tmdbConfigs.mediaType.tv}
          mediaCategory={tmdbConfigs.mediaCategory.top_rated} />
        </Container>
      </Box>

      {user && (
        <MoodFab
          onMoodSelect={handleMoodSelect}
          currentMood={currentMood}
          loading={moodLoading}
        />
      )}
    </>
  );
};

export default Homepage;