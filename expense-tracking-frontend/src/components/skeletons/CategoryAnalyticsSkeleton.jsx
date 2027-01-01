import React from "react";
import { Box, Grid, Skeleton, useMediaQuery } from "@mui/material";
import { useTheme } from "../../hooks/useTheme";
import PageHeader from "../PageHeader";

const CategoryAnalyticsSkeleton = ({ onClose, containerStyle }) => {
  const { colors } = useTheme();
  const isCompact = useMediaQuery("(max-width:900px)");

  const cardStyle = {
    backgroundColor: "var(--color-primary-bg)",
    borderRadius: "12px",
    border: "1px solid var(--color-border-color)",
    padding: "12px",
  };

  return (
    <div className="flex flex-col relative" style={containerStyle}>

      <PageHeader
        title={
          <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
            <Skeleton
              variant="rounded"
              width={36}
              height={36}
              sx={{ bgcolor: colors.border_color, borderRadius: "8px" }}
            />
            <Skeleton
              variant="text"
              width={140}
              height={28}
              sx={{ bgcolor: colors.border_color }}
            />
          </Box>
        }
        onClose={onClose}
        rightContent={
          <Box
            sx={{
              display: "flex",
              gap: 1,
              alignItems: "center",
              flexWrap: "wrap",
              justifyContent: "flex-end",
            }}
          >
            <Skeleton
              variant="rounded"
              width={isCompact ? 80 : 100}
              height={36}
              sx={{ bgcolor: colors.border_color }}
            />
            <Skeleton
              variant="rounded"
              width={isCompact ? 80 : 100}
              height={36}
              sx={{ bgcolor: colors.border_color }}
            />
            <Skeleton
              variant="rounded"
              width={36}
              height={36}
              sx={{ bgcolor: colors.border_color }}
            />
            <Skeleton
              variant="rounded"
              width={36}
              height={36}
              sx={{ bgcolor: colors.border_color }}
            />
          </Box>
        }
      />

      <Box
        sx={{
          flex: 1,
          display: "flex",
          flexDirection: isCompact ? "column" : "row",
          gap: 1.5,
          overflow: isCompact ? "visible" : "hidden",
          minWidth: 0,
          width: "100%",
        }}
      >

        <Box
          sx={{
            width: isCompact ? "100%" : "280px",
            minWidth: isCompact ? 0 : "280px",
            maxWidth: isCompact ? "100%" : "280px",
            display: "flex",
            flexDirection: "column",
            gap: 1.5,
            boxSizing: "border-box",
          }}
        >

          <Box
            sx={{
              ...cardStyle,
              padding: "14px 16px",
              border: `2px solid ${colors.border_color}`,
              position: "relative",
              overflow: "hidden",
            }}
          >

            <Box
              sx={{
                position: "absolute",
                top: 0,
                left: 0,
                right: 0,
                height: "4px",
                bgcolor: colors.border_color,
              }}
            />

            <Box
              sx={{ display: "flex", alignItems: "center", gap: 1.5, mb: 1.5 }}
            >
              <Skeleton
                variant="text"
                width={120}
                height={36}
                sx={{ bgcolor: colors.border_color }}
              />
              <Skeleton
                variant="rounded"
                width={50}
                height={22}
                sx={{ bgcolor: colors.border_color }}
              />
            </Box>

            <Box sx={{ mb: 1.5 }}>
              <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
                <Skeleton
                  variant="rounded"
                  width="100%"
                  height={8}
                  sx={{ bgcolor: colors.border_color, borderRadius: "4px" }}
                />
                <Skeleton
                  variant="text"
                  width={45}
                  height={20}
                  sx={{ bgcolor: colors.border_color }}
                />
              </Box>
              <Skeleton
                variant="text"
                width={80}
                height={14}
                sx={{ bgcolor: colors.border_color, mt: 0.5 }}
              />
            </Box>

            <Box
              sx={{
                backgroundColor: "var(--color-secondary-bg)",
                padding: "8px 10px",
                borderRadius: "8px",
                border: "1px solid var(--color-border-color)",
                borderLeft: `3px solid ${colors.border_color}`,
              }}
            >
              <Skeleton
                variant="text"
                width="80%"
                height={18}
                sx={{ bgcolor: colors.border_color }}
              />
            </Box>
          </Box>

          <Box sx={{ ...cardStyle, minHeight: "200px" }}>
            <Box
              sx={{
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                height: 160,
              }}
            >
              <Skeleton
                variant="circular"
                width={140}
                height={140}
                sx={{ bgcolor: colors.border_color }}
              />
            </Box>

            <Box sx={{ mt: 1 }}>
              {[1, 2, 3].map((item) => (
                <Box
                  key={item}
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    gap: 1,
                    mb: 0.5,
                  }}
                >
                  <Skeleton
                    variant="circular"
                    width={10}
                    height={10}
                    sx={{ bgcolor: colors.border_color }}
                  />
                  <Skeleton
                    variant="text"
                    width={60}
                    height={14}
                    sx={{ bgcolor: colors.border_color }}
                  />
                  <Skeleton
                    variant="text"
                    width={30}
                    height={14}
                    sx={{ bgcolor: colors.border_color, ml: "auto" }}
                  />
                </Box>
              ))}
            </Box>
          </Box>

          <Box
            sx={{
              ...cardStyle,
              flex: 1,
              display: "flex",
              flexDirection: "column",
              minHeight: 0,
            }}
          >
            <Skeleton
              variant="text"
              width={140}
              height={20}
              sx={{ bgcolor: colors.border_color, mb: 1 }}
            />
            <Box sx={{ flex: 1, overflow: "hidden" }}>
              {[1, 2, 3, 4, 5, 6].map((item) => (
                <Box
                  key={item}
                  sx={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    padding: "6px 8px",
                    mb: 0.5,
                    backgroundColor: `${colors.secondary_bg}80`,
                    borderRadius: "6px",
                    borderLeft: `3px solid ${colors.border_color}`,
                  }}
                >
                  <Box sx={{ flex: 1 }}>
                    <Skeleton
                      variant="text"
                      width="70%"
                      height={16}
                      sx={{ bgcolor: colors.border_color }}
                    />
                    <Skeleton
                      variant="text"
                      width="40%"
                      height={12}
                      sx={{ bgcolor: colors.border_color }}
                    />
                  </Box>
                  <Skeleton
                    variant="text"
                    width={50}
                    height={18}
                    sx={{ bgcolor: colors.border_color }}
                  />
                </Box>
              ))}
            </Box>
          </Box>
        </Box>

        <Box
          sx={{
            flex: 1,
            width: isCompact ? "100%" : "auto",
            display: "flex",
            flexDirection: "column",
            gap: 1.5,
            minWidth: 0,
            boxSizing: "border-box",
          }}
        >

          <Grid container spacing={1.5}>

            {[1, 2, 3, 4].map((item) => (
              <Grid item xs={3} key={`row1-${item}`}>
                <Box
                  sx={{
                    ...cardStyle,
                    height: "100%",
                  }}
                >
                  <Box
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      gap: 0.5,
                      mb: 0.5,
                    }}
                  >
                    <Skeleton
                      variant="text"
                      width={16}
                      height={16}
                      sx={{ bgcolor: colors.border_color }}
                    />
                    <Skeleton
                      variant="text"
                      width={60}
                      height={14}
                      sx={{ bgcolor: colors.border_color }}
                    />
                  </Box>
                  <Skeleton
                    variant="text"
                    width={80}
                    height={28}
                    sx={{ bgcolor: colors.border_color }}
                  />
                </Box>
              </Grid>
            ))}

            {[1, 2, 3, 4].map((item) => (
              <Grid item xs={3} key={`row2-${item}`}>
                <Box
                  sx={{
                    ...cardStyle,
                    height: "100%",
                  }}
                >
                  <Box
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      gap: 0.5,
                      mb: 0.5,
                    }}
                  >
                    <Skeleton
                      variant="text"
                      width={16}
                      height={16}
                      sx={{ bgcolor: colors.border_color }}
                    />
                    <Skeleton
                      variant="text"
                      width={60}
                      height={14}
                      sx={{ bgcolor: colors.border_color }}
                    />
                  </Box>
                  <Skeleton
                    variant="text"
                    width={80}
                    height={28}
                    sx={{ bgcolor: colors.border_color }}
                  />
                </Box>
              </Grid>
            ))}
          </Grid>

          <Box sx={{ ...cardStyle, flex: 1, minHeight: "200px" }}>
            <Skeleton
              variant="text"
              width={180}
              height={20}
              sx={{ bgcolor: colors.border_color, mb: 1 }}
            />
            <Skeleton
              variant="rectangular"
              width="100%"
              height={160}
              sx={{ bgcolor: colors.border_color, borderRadius: "8px" }}
            />
          </Box>

          <Grid container spacing={1.5} sx={{ flex: 1, minHeight: 0 }}>

            <Grid item xs={12} md={5}>
              <Box
                sx={{
                  ...cardStyle,
                  height: "100%",
                  display: "flex",
                  flexDirection: "column",
                }}
              >
                <Box
                  sx={{
                    display: "flex",
                    justifyContent: "space-between",
                    mb: 1,
                  }}
                >
                  <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                    <Skeleton
                      variant="text"
                      width={16}
                      height={16}
                      sx={{ bgcolor: colors.border_color }}
                    />
                    <Skeleton
                      variant="text"
                      width={100}
                      height={18}
                      sx={{ bgcolor: colors.border_color }}
                    />
                  </Box>
                  <Skeleton
                    variant="text"
                    width={40}
                    height={14}
                    sx={{ bgcolor: colors.border_color }}
                  />
                </Box>

                <Box
                  sx={{ display: "flex", flexDirection: "column", gap: 0.5 }}
                >
                  {[1, 2, 3].map((item) => (
                    <Box
                      key={item}
                      sx={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        padding: "6px 8px",
                        backgroundColor: "var(--color-secondary-bg)",
                        borderRadius: "6px",
                      }}
                    >
                      <Box
                        sx={{ display: "flex", alignItems: "center", gap: 1 }}
                      >
                        <Skeleton
                          variant="circular"
                          width={24}
                          height={24}
                          sx={{ bgcolor: colors.border_color }}
                        />
                        <Skeleton
                          variant="text"
                          width={80}
                          height={16}
                          sx={{ bgcolor: colors.border_color }}
                        />
                      </Box>
                      <Skeleton
                        variant="text"
                        width={50}
                        height={16}
                        sx={{ bgcolor: colors.border_color }}
                      />
                    </Box>
                  ))}
                </Box>
              </Box>
            </Grid>

            <Grid item xs={12} md={3.5}>
              <Box
                sx={{
                  ...cardStyle,
                  height: "100%",
                  display: "flex",
                  flexDirection: "column",
                }}
              >
                <Box
                  sx={{ display: "flex", alignItems: "center", gap: 1, mb: 1 }}
                >
                  <Skeleton
                    variant="text"
                    width={16}
                    height={16}
                    sx={{ bgcolor: colors.border_color }}
                  />
                  <Skeleton
                    variant="text"
                    width={60}
                    height={18}
                    sx={{ bgcolor: colors.border_color }}
                  />
                </Box>

                {[1, 2, 3].map((item) => (
                  <Box
                    key={item}
                    sx={{
                      display: "flex",
                      alignItems: "flex-start",
                      gap: 1,
                      mb: 0.5,
                      p: 0.5,
                      borderRadius: "6px",
                      backgroundColor: "var(--color-secondary-bg)",
                    }}
                  >
                    <Skeleton
                      variant="circular"
                      width={20}
                      height={20}
                      sx={{ bgcolor: colors.border_color }}
                    />
                    <Box sx={{ flex: 1 }}>
                      <Skeleton
                        variant="text"
                        width="90%"
                        height={14}
                        sx={{ bgcolor: colors.border_color }}
                      />
                      <Skeleton
                        variant="text"
                        width="60%"
                        height={12}
                        sx={{ bgcolor: colors.border_color }}
                      />
                    </Box>
                  </Box>
                ))}
              </Box>
            </Grid>

            <Grid item xs={12} md={3.5}>
              <Box
                sx={{
                  ...cardStyle,
                  height: "100%",
                  display: "flex",
                  flexDirection: "column",
                }}
              >
                <Box
                  sx={{ display: "flex", alignItems: "center", gap: 1, mb: 1 }}
                >
                  <Skeleton
                    variant="text"
                    width={16}
                    height={16}
                    sx={{ bgcolor: colors.border_color }}
                  />
                  <Skeleton
                    variant="text"
                    width={80}
                    height={18}
                    sx={{ bgcolor: colors.border_color }}
                  />
                </Box>

                {[1, 2, 3].map((item) => (
                  <Box
                    key={item}
                    sx={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      mb: 0.5,
                      p: 0.5,
                      borderRadius: "6px",
                      backgroundColor: "var(--color-secondary-bg)",
                    }}
                  >
                    <Skeleton
                      variant="text"
                      width={80}
                      height={14}
                      sx={{ bgcolor: colors.border_color }}
                    />
                    <Skeleton
                      variant="text"
                      width={40}
                      height={16}
                      sx={{ bgcolor: colors.border_color }}
                    />
                  </Box>
                ))}
              </Box>
            </Grid>
          </Grid>
        </Box>
      </Box>
    </div>
  );
};

export default CategoryAnalyticsSkeleton;
