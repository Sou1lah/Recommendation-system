import React, { useState } from "react";
import {
  Fab,
  Dialog,
  DialogTitle,
  DialogContent,
  Box,
  Typography,
  IconButton,
  Zoom,
  CircularProgress,
  Grid,
  useTheme,
} from "@mui/material";

// Icons
import BoltIcon from "@mui/icons-material/Bolt";
import CloseIcon from "@mui/icons-material/Close";
import SentimentSatisfiedAltIcon from "@mui/icons-material/SentimentSatisfiedAlt";
import WaterDropIcon from "@mui/icons-material/WaterDrop";
import LocalFireDepartmentIcon from "@mui/icons-material/LocalFireDepartment";
import PsychologyIcon from "@mui/icons-material/Psychology";
import SpaIcon from "@mui/icons-material/Spa";
import NightlightRoundIcon from "@mui/icons-material/NightlightRound";
import SpeedIcon from "@mui/icons-material/Speed";
import ExploreIcon from "@mui/icons-material/Explore";
import LightbulbIcon from "@mui/icons-material/Lightbulb";

const MOODS = [
  {
    key: "happy",
    icon: SentimentSatisfiedAltIcon,
    label: "Happy",
    description: "Feel-good & laughs",
    gradient: "linear-gradient(135deg, #FFD54F 0%, #FFB300 100%)",
  },
  {
    key: "sad",
    icon: WaterDropIcon,
    label: "Emotional",
    description: "Deep & meaningful",
    gradient: "linear-gradient(135deg, #90CAF9 0%, #42A5F5 100%)",
  },
  {
    key: "spicy",
    icon: LocalFireDepartmentIcon,
    label: "Spicy",
    description: "Passion & romance",
    gradient: "linear-gradient(135deg, #EF5350 0%, #E53935 100%)",
  },
  {
    key: "curious",
    icon: PsychologyIcon,
    label: "Curious",
    description: "Mind-bending",
    gradient: "linear-gradient(135deg, #CE93D8 0%, #AB47BC 100%)",
  },
  {
    key: "chill",
    icon: SpaIcon,
    label: "Chill",
    description: "Cozy & easy-going",
    gradient: "linear-gradient(135deg, #80CBC4 0%, #26A69A 100%)",
  },
  {
    key: "scared",
    icon: NightlightRoundIcon,
    label: "Scared",
    description: "Horror & thrills",
    gradient: "linear-gradient(135deg, #78909C 0%, #37474F 100%)",
  },
  {
    key: "adrenaline",
    icon: SpeedIcon,
    label: "Adrenaline",
    description: "Action-packed",
    gradient: "linear-gradient(135deg, #FF8A65 0%, #F4511E 100%)",
  },
  {
    key: "epic",
    icon: ExploreIcon,
    label: "Epic",
    description: "Grand adventures",
    gradient: "linear-gradient(135deg, #A1887F 0%, #6D4C41 100%)",
  },
  {
    key: "inspiring",
    icon: LightbulbIcon,
    label: "Inspiring",
    description: "Real life & history",
    gradient: "linear-gradient(135deg, #DCE775 0%, #C0CA33 100%)",
  },
];

const MoodFab = ({ onMoodSelect, currentMood, loading }) => {
  const [open, setOpen] = useState(false);
  const theme = useTheme();

  const handleMoodClick = (moodKey) => {
    setOpen(false);
    onMoodSelect(moodKey);
  };

  const handleClearMood = () => {
    setOpen(false);
    onMoodSelect(null);
  };

  const currentMoodData = MOODS.find((m) => m.key === currentMood);
  const CurrentMoodIcon = currentMoodData?.icon;

  return (
    <>
      <Zoom in>
        <Fab
          onClick={() => setOpen(true)}
          sx={{
            position: "fixed",
            bottom: 32,
            right: 32,
            zIndex: 1200,
            width: 64,
            height: 64,
            background: currentMood
              ? currentMoodData?.gradient || theme.palette.primary.main
              : theme.palette.primary.main,
            color: theme.palette.primary.contrastText,
            boxShadow: `0 8px 32px ${theme.palette.primary.main}40`,
            transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
            "&:hover": {
              transform: "scale(1.12)",
              background: currentMood
                ? currentMoodData?.gradient || theme.palette.primary.dark
                : theme.palette.primary.dark,
            },
            "&::after": currentMood
              ? {
                  content: '""',
                  position: "absolute",
                  top: -4,
                  right: -4,
                  width: 16,
                  height: 16,
                  borderRadius: "50%",
                  backgroundColor: "#4caf50",
                  border: `2px solid ${theme.palette.background.default}`,
                  animation: "pulse 2s infinite",
                }
              : {},
            "@keyframes pulse": {
              "0%": { transform: "scale(1)", opacity: 1 },
              "50%": { transform: "scale(1.3)", opacity: 0.7 },
              "100%": { transform: "scale(1)", opacity: 1 },
            },
          }}
        >
          {loading ? (
            <CircularProgress size={28} sx={{ color: theme.palette.primary.contrastText }} />
          ) : currentMood ? (
            <CurrentMoodIcon sx={{ fontSize: 32 }} />
          ) : (
            <BoltIcon sx={{ fontSize: 32 }} />
          )}
        </Fab>
      </Zoom>

      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        maxWidth="md"
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: "16px",
            backgroundColor: theme.palette.background.paper,
            backgroundImage: "none",
            p: 2,
          },
        }}
      >
        <DialogTitle sx={{ textAlign: "center", position: "relative", pb: 3 }}>
          <IconButton
            onClick={() => setOpen(false)}
            sx={{
              position: "absolute",
              right: 8,
              top: 8,
              color: "text.secondary",
            }}
          >
            <CloseIcon />
          </IconButton>
          <Box sx={{ color: theme.palette.primary.main, mb: 1 }}>
             <BoltIcon sx={{ fontSize: 40 }} />
          </Box>
          <Typography variant="h5" fontWeight="800" sx={{ color: "text.primary" }}>
            How are you feeling today?
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
            Select a mood and we'll tailor your recommendations instantly.
          </Typography>
        </DialogTitle>

        <DialogContent sx={{ overflowX: "hidden" }}>
          <Grid container spacing={2}>
            {MOODS.map((mood) => {
              const Icon = mood.icon;
              const isSelected = currentMood === mood.key;
              return (
                <Grid item xs={12} sm={6} md={4} key={mood.key}>
                  <Box
                    onClick={() => handleMoodClick(mood.key)}
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      gap: 2,
                      p: 2,
                      borderRadius: "12px",
                      cursor: "pointer",
                      backgroundColor: isSelected
                        ? "action.selected"
                        : "background.default",
                      border: "1px solid",
                      borderColor: isSelected
                        ? "primary.main"
                        : "divider",
                      transition: "all 0.2s ease",
                      "&:hover": {
                        backgroundColor: "action.hover",
                        borderColor: "primary.main",
                        transform: "translateY(-4px)",
                        boxShadow: `0 4px 12px ${theme.palette.primary.main}20`,
                      },
                    }}
                  >
                    <Box
                      sx={{
                        width: 48,
                        height: 48,
                        borderRadius: "12px",
                        background: mood.gradient,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        color: "#fff",
                        flexShrink: 0,
                      }}
                    >
                      <Icon />
                    </Box>
                    <Box>
                      <Typography fontWeight="700" color="text.primary">
                        {mood.label}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {mood.description}
                      </Typography>
                    </Box>
                  </Box>
                </Grid>
              );
            })}
          </Grid>

          <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4, gap: 2 }}>
            {currentMood && (
              <Box
                onClick={handleClearMood}
                sx={{
                  cursor: "pointer",
                  p: 1.5,
                  borderRadius: "8px",
                  border: "1px dashed",
                  borderColor: "text.secondary",
                  "&:hover": {
                    borderColor: "text.primary",
                    backgroundColor: "action.hover",
                  },
                }}
              >
                <Typography variant="body2" color="text.secondary">
                  ✕ Clear Mood Filter
                </Typography>
              </Box>
            )}
            
            <Box
              onClick={() => setOpen(false)}
              sx={{
                cursor: "pointer",
                p: 1.5,
                borderRadius: "8px",
                "&:hover": {
                  backgroundColor: "action.hover",
                },
              }}
            >
              <Typography variant="body2" color="text.secondary">
                Skip — Show Regular Feed
              </Typography>
            </Box>
          </Box>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default MoodFab;
