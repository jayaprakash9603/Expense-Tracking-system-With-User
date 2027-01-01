import React from "react";
import { Box, Grid, Skeleton, Card, CardContent } from "@mui/material";
import { useTheme } from "../../hooks/useTheme";

export const StatCardSkeleton = ({ count = 4 }) => {
  const { colors } = useTheme();

  return (
    <Grid container spacing={2}>
      {Array.from({ length: count }).map((_, index) => (
        <Grid item xs={6} sm={3} key={index}>
          <Card
            sx={{
              backgroundColor: colors.cardBackground,
              border: "1px solid var(--color-border-color)",
              borderRadius: 2,
            }}
          >
            <CardContent sx={{ textAlign: "center", py: 2 }}>
              <Skeleton
                variant="text"
                width="60%"
                height={40}
                sx={{ mx: "auto", bgcolor: colors.skeleton }}
              />
              <Skeleton
                variant="text"
                width="80%"
                height={20}
                sx={{ mx: "auto", bgcolor: colors.skeleton }}
              />
            </CardContent>
          </Card>
        </Grid>
      ))}
    </Grid>
  );
};

export const ShareCardSkeleton = ({ variant = "default" }) => {
  const { colors } = useTheme();

  return (
    <Card
      sx={{
        height: "100%",
        backgroundColor: colors.cardBackground,
        border: "1px solid var(--color-border-color)",
        borderRadius: 3,
      }}
    >
      <CardContent>

        <Box sx={{ display: "flex", justifyContent: "space-between", mb: 2 }}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
            <Skeleton
              variant="circular"
              width={48}
              height={48}
              sx={{ bgcolor: colors.skeleton }}
            />
            <Box>
              <Skeleton
                variant="text"
                width={120}
                height={24}
                sx={{ bgcolor: colors.skeleton }}
              />
              <Skeleton
                variant="text"
                width={80}
                height={18}
                sx={{ bgcolor: colors.skeleton }}
              />
            </Box>
          </Box>
          <Skeleton
            variant="rounded"
            width={70}
            height={24}
            sx={{ bgcolor: colors.skeleton }}
          />
        </Box>

        <Box
          sx={{
            p: 2,
            borderRadius: 2,
            backgroundColor: colors.backgroundSecondary,
            mb: 2,
          }}
        >
          <Skeleton
            variant="text"
            width="90%"
            height={20}
            sx={{ bgcolor: colors.skeleton }}
          />
          <Skeleton
            variant="text"
            width="60%"
            height={20}
            sx={{ bgcolor: colors.skeleton }}
          />
        </Box>

        {variant === "with-actions" && (
          <Box sx={{ display: "flex", gap: 1, mt: 2 }}>
            <Skeleton
              variant="rounded"
              width="100%"
              height={36}
              sx={{ bgcolor: colors.skeleton }}
            />
          </Box>
        )}
      </CardContent>
    </Card>
  );
};

export const ToolbarSkeleton = () => {
  const { colors } = useTheme();

  return (
    <Box
      sx={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        mb: 3,
        flexWrap: "wrap",
        gap: 2,
      }}
    >

      <Box sx={{ display: "flex", gap: 1 }}>
        {[1, 2, 3].map((i) => (
          <Skeleton
            key={i}
            variant="rounded"
            width={80}
            height={32}
            sx={{ bgcolor: colors.skeleton }}
          />
        ))}
      </Box>

      <Box sx={{ display: "flex", gap: 1, alignItems: "center" }}>
        <Skeleton
          variant="rounded"
          width={200}
          height={40}
          sx={{ bgcolor: colors.skeleton }}
        />
        <Skeleton
          variant="circular"
          width={40}
          height={40}
          sx={{ bgcolor: colors.skeleton }}
        />
        <Skeleton
          variant="circular"
          width={40}
          height={40}
          sx={{ bgcolor: colors.skeleton }}
        />
      </Box>
    </Box>
  );
};

export const HeaderSkeleton = () => {
  const { colors } = useTheme();

  return (
    <Box sx={{ mb: 4 }}>
      <Skeleton
        variant="text"
        width={200}
        height={40}
        sx={{ bgcolor: colors.skeleton }}
      />
      <Skeleton
        variant="text"
        width={350}
        height={24}
        sx={{ bgcolor: colors.skeleton }}
      />
    </Box>
  );
};

const SharesPageSkeleton = ({
  cardCount = 8,
  statCount = 4,
  cardVariant = "default",
  showHeader = true,
  showStats = true,
  showToolbar = true,
  viewMode = "grid",
}) => {
  const { colors } = useTheme();

  return (
    <Box
      sx={{
        minHeight: "100vh",
        backgroundColor: colors.background,
        p: 3,
      }}
    >

      {showHeader && <HeaderSkeleton />}

      {showStats && (
        <Box sx={{ mb: 4 }}>
          <StatCardSkeleton count={statCount} />
        </Box>
      )}

      {showToolbar && <ToolbarSkeleton />}

      <Grid container spacing={3}>
        {Array.from({ length: cardCount }).map((_, index) => (
          <Grid
            item
            xs={12}
            sm={viewMode === "list" ? 12 : 6}
            md={viewMode === "list" ? 12 : 4}
            lg={viewMode === "list" ? 12 : 3}
            key={index}
          >
            <ShareCardSkeleton variant={cardVariant} />
          </Grid>
        ))}
      </Grid>
    </Box>
  );
};

export default SharesPageSkeleton;
