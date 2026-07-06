import { Box, Stack, Typography } from '@mui/material';
import React from 'react';

const Container = ({ header, children, action }) => {
  return (
    <Box sx={{
      marginTop: "5rem",
      marginX: "auto",
      color: "text.primary"
    }}>
      <Stack spacing={4}>
        {header && (
          <Box sx={{
            paddingX: { xs: "20px", md: 0 },
            maxWidth: "1366px",
            marginX: "auto",
            width: "100%",
          }}>
            <Stack direction="row" alignItems="center" justifyContent="space-between">
              <Box sx={{
                position: "relative",
                "&::before": {
                  content: '""',
                  position: "absolute",
                  left: 0,
                  top: "100%",
                  height: "5px",
                  width: "100px",
                  backgroundColor: "primary.main"
                }
              }}>
                <Typography variant="h5" fontWeight="700" textTransform="uppercase">
                  {header}
                </Typography>
              </Box>
              {action && (
                <Box>
                  {action}
                </Box>
              )}
            </Stack>
          </Box>
        )}
        {children}
      </Stack>
    </Box>
  );
};

export default Container;