import React, { useEffect } from "react";
import { Box, CircularProgress, Typography } from "@mui/material";

const OAuthCallback = () => {
  useEffect(() => {

    const hash = window.location.hash.substring(1);
    const params = new URLSearchParams(hash);

    const accessToken = params.get("access_token");
    const error = params.get("error");
    const errorDescription = params.get("error_description");

    if (accessToken) {

      if (window.opener) {
        window.opener.postMessage(
          {
            type: "GOOGLE_OAUTH_SUCCESS",
            accessToken: accessToken,
          },
          window.location.origin,
        );

        setTimeout(() => {
          window.close();
        }, 500);
      } else {

        sessionStorage.setItem("google_oauth_token", accessToken);
        window.location.href = "/login?oauth=google";
      }
    } else if (error) {

      const errorMsg = errorDescription || error || "Authentication failed";

      if (window.opener) {
        window.opener.postMessage(
          {
            type: "GOOGLE_OAUTH_ERROR",
            error: errorMsg,
          },
          window.location.origin,
        );

        setTimeout(() => {
          window.close();
        }, 500);
      } else {
        window.location.href = `/login?error=${encodeURIComponent(errorMsg)}`;
      }
    }
  }, []);

  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        minHeight: "100vh",
        backgroundColor: "#121212",
        gap: 2,
      }}
    >
      <CircularProgress size={48} sx={{ color: "#14b8a6" }} />
      <Typography variant="h6" sx={{ color: "#f5f5f5" }}>
        Completing sign in...
      </Typography>
      <Typography variant="body2" sx={{ color: "#a0a0a0" }}>
        Please wait while we complete your Google sign-in.
      </Typography>
    </Box>
  );
};

export default OAuthCallback;
