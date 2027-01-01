import React from "react";
import { Box, Skeleton, keyframes } from "@mui/material";
import { useTheme } from "../../../../hooks/useTheme";

const shimmer = keyframes`
  0% {
    background-position: -200% 0;
  }
  100% {
    background-position: 200% 0;
  }
`;

const ActivityCardSkeleton = ({ compact = false, showAvatar = true }) => {
  const { colors } = useTheme();

  const skeletonStyle = {
    bgcolor: colors.tertiary_bg,
    "&::after": {
      background: `linear-gradient(90deg, transparent, ${colors.border_color}40, transparent)`,
      animation: `${shimmer} 1.5s infinite`,
    },
  };

  return (
    <Box
      sx={{
        display: "flex",
        alignItems: "flex-start",
        gap: 2,
        p: compact ? 1.5 : 2,
        backgroundColor: "var(--color-secondary-bg)",
        borderRadius: "8px",
        border: "1px solid var(--color-border-color)",
      }}
    >

      {showAvatar && (
        <Skeleton
          variant="circular"
          width={compact ? 36 : 44}
          height={compact ? 36 : 44}
          sx={skeletonStyle}
          animation="wave"
        />
      )}

      <Box sx={{ flex: 1, minWidth: 0 }}>

        <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 1 }}>
          <Skeleton
            variant="rounded"
            width={75}
            height={22}
            sx={{ ...skeletonStyle, borderRadius: "4px" }}
            animation="wave"
          />
          <Skeleton
            variant="rounded"
            width={60}
            height={22}
            sx={{ ...skeletonStyle, borderRadius: "4px" }}
            animation="wave"
          />
          <Box sx={{ flex: 1 }} />
          <Skeleton
            variant="text"
            width={70}
            height={18}
            sx={skeletonStyle}
            animation="wave"
          />
        </Box>

        <Skeleton
          variant="text"
          width="95%"
          height={20}
          sx={{ ...skeletonStyle, mb: 0.5 }}
          animation="wave"
        />
        <Skeleton
          variant="text"
          width="70%"
          height={20}
          sx={skeletonStyle}
          animation="wave"
        />

        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            mt: 1.5,
          }}
        >
          <Skeleton
            variant="rounded"
            width={90}
            height={24}
            sx={{ ...skeletonStyle, borderRadius: "4px" }}
            animation="wave"
          />
          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <Skeleton
              variant="text"
              width={80}
              height={16}
              sx={skeletonStyle}
              animation="wave"
            />
            <Skeleton
              variant="circular"
              width={28}
              height={28}
              sx={skeletonStyle}
              animation="wave"
            />
          </Box>
        </Box>
      </Box>
    </Box>
  );
};

const AccordionSkeleton = ({ variant = "default" }) => {
  const { colors } = useTheme();

  const skeletonStyle = {
    bgcolor: colors.tertiary_bg,
    "&::after": {
      background: `linear-gradient(90deg, transparent, ${colors.border_color}40, transparent)`,
      animation: `${shimmer} 1.5s infinite`,
    },
  };

  return (
    <Box
      sx={{
        backgroundColor: "var(--color-secondary-bg)",
        borderRadius: "8px",
        border: "1px solid var(--color-border-color)",
        overflow: "hidden",
      }}
    >

      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          p: 2,
        }}
      >
        <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>

          <Skeleton
            variant="text"
            width={130}
            height={26}
            sx={skeletonStyle}
            animation="wave"
          />

          <Skeleton
            variant="rounded"
            width={65}
            height={22}
            sx={{ ...skeletonStyle, borderRadius: "12px" }}
            animation="wave"
          />

          <Skeleton
            variant="rounded"
            width={55}
            height={20}
            sx={{ ...skeletonStyle, borderRadius: "10px" }}
            animation="wave"
          />
        </Box>
        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>

          <Skeleton
            variant="text"
            width={90}
            height={22}
            sx={skeletonStyle}
            animation="wave"
          />

          <Skeleton
            variant="circular"
            width={28}
            height={28}
            sx={skeletonStyle}
            animation="wave"
          />
        </Box>
      </Box>
    </Box>
  );
};

const FriendAccordionSkeleton = () => {
  const { colors } = useTheme();

  const skeletonStyle = {
    bgcolor: colors.tertiary_bg,
    "&::after": {
      background: `linear-gradient(90deg, transparent, ${colors.border_color}40, transparent)`,
      animation: `${shimmer} 1.5s infinite`,
    },
  };

  return (
    <Box
      sx={{
        backgroundColor: "var(--color-secondary-bg)",
        borderRadius: "8px",
        border: "1px solid var(--color-border-color)",
        overflow: "hidden",
      }}
    >

      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          p: 2,
        }}
      >
        <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>

          <Skeleton
            variant="circular"
            width={40}
            height={40}
            sx={skeletonStyle}
            animation="wave"
          />

          <Box sx={{ display: "flex", flexDirection: "column", gap: 0.25 }}>

            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>

              <Skeleton
                variant="text"
                width={110}
                height={24}
                sx={skeletonStyle}
                animation="wave"
              />

              <Skeleton
                variant="rounded"
                width={55}
                height={22}
                sx={{ ...skeletonStyle, borderRadius: "11px" }}
                animation="wave"
              />

              <Skeleton
                variant="rounded"
                width={50}
                height={18}
                sx={{ ...skeletonStyle, borderRadius: "9px" }}
                animation="wave"
              />
            </Box>

            <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>

              <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
                <Skeleton
                  variant="circular"
                  width={14}
                  height={14}
                  sx={skeletonStyle}
                  animation="wave"
                />
                <Skeleton
                  variant="text"
                  width={130}
                  height={16}
                  sx={skeletonStyle}
                  animation="wave"
                />
              </Box>

              <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
                <Skeleton
                  variant="circular"
                  width={14}
                  height={14}
                  sx={skeletonStyle}
                  animation="wave"
                />
                <Skeleton
                  variant="text"
                  width={75}
                  height={16}
                  sx={skeletonStyle}
                  animation="wave"
                />
              </Box>

              <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
                <Skeleton
                  variant="circular"
                  width={14}
                  height={14}
                  sx={skeletonStyle}
                  animation="wave"
                />
                <Skeleton
                  variant="text"
                  width={60}
                  height={16}
                  sx={skeletonStyle}
                  animation="wave"
                />
              </Box>
            </Box>
          </Box>
        </Box>

        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>

          <Skeleton
            variant="text"
            width={100}
            height={26}
            sx={skeletonStyle}
            animation="wave"
          />

          <Skeleton
            variant="rounded"
            width={24}
            height={24}
            sx={{ ...skeletonStyle, borderRadius: "4px" }}
            animation="wave"
          />
        </Box>
      </Box>
    </Box>
  );
};

const StatsSkeleton = () => {
  const { colors } = useTheme();

  const skeletonStyle = {
    bgcolor: colors.tertiary_bg,
    "&::after": {
      background: `linear-gradient(90deg, transparent, ${colors.border_color}40, transparent)`,
      animation: `${shimmer} 1.5s infinite`,
    },
  };

  const services = [1, 2, 3, 4, 5];

  return (
    <Box
      sx={{
        p: 1.5,
        backgroundColor: "var(--color-primary-bg)",
        borderRadius: "10px",
        border: "1px solid var(--color-border-color)",
        width: "100%",
      }}
    >

      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          mb: 1,
        }}
      >
        <Skeleton
          variant="text"
          width={130}
          height={26}
          sx={skeletonStyle}
          animation="wave"
        />
        <Skeleton
          variant="text"
          width={100}
          height={28}
          sx={skeletonStyle}
          animation="wave"
        />
      </Box>

      <Box
        sx={{
          display: "flex",
          gap: 1,
          flexWrap: "wrap",
        }}
      >
        {services.map((_, index) => (
          <Box
            key={index}
            sx={{
              flex: "1 1 auto",
              minWidth: 100,
              p: 0.75,
              borderRadius: "6px",
              backgroundColor: "var(--color-secondary-bg)",
            }}
          >

            <Box
              sx={{ display: "flex", alignItems: "center", gap: 0.5, mb: 0.5 }}
            >
              <Skeleton
                variant="circular"
                width={16}
                height={16}
                sx={skeletonStyle}
                animation="wave"
              />
              <Skeleton
                variant="text"
                width={50}
                height={16}
                sx={skeletonStyle}
                animation="wave"
              />
            </Box>

            <Skeleton
              variant="rounded"
              height={4}
              sx={{ ...skeletonStyle, borderRadius: "2px", mb: 0.25 }}
              animation="wave"
            />

            <Box sx={{ display: "flex", justifyContent: "flex-end" }}>
              <Skeleton
                variant="text"
                width={20}
                height={14}
                sx={skeletonStyle}
                animation="wave"
              />
            </Box>
          </Box>
        ))}
      </Box>
    </Box>
  );
};

const FiltersSkeleton = () => {
  const { colors } = useTheme();

  const skeletonStyle = {
    bgcolor: colors.tertiary_bg,
    "&::after": {
      background: `linear-gradient(90deg, transparent, ${colors.border_color}40, transparent)`,
      animation: `${shimmer} 1.5s infinite`,
    },
  };

  return (
    <Box
      sx={{
        display: "flex",
        alignItems: "center",
        flexWrap: "wrap",
        gap: 1.5,
        p: 1.5,
        backgroundColor: "var(--color-secondary-bg)",
        borderRadius: "8px",
        border: "1px solid var(--color-border-color)",
      }}
    >

      <Skeleton
        variant="rounded"
        width={280}
        height={40}
        sx={{ ...skeletonStyle, flex: "1 1 200px", maxWidth: 400 }}
        animation="wave"
      />

      <Skeleton
        variant="rounded"
        width={130}
        height={40}
        sx={skeletonStyle}
        animation="wave"
      />
      <Skeleton
        variant="rounded"
        width={110}
        height={40}
        sx={skeletonStyle}
        animation="wave"
      />
      <Skeleton
        variant="rounded"
        width={100}
        height={40}
        sx={skeletonStyle}
        animation="wave"
      />

      <Box sx={{ display: "flex", gap: 0.5, ml: "auto" }}>
        <Skeleton
          variant="circular"
          width={36}
          height={36}
          sx={skeletonStyle}
          animation="wave"
        />
        <Skeleton
          variant="circular"
          width={36}
          height={36}
          sx={skeletonStyle}
          animation="wave"
        />
        <Skeleton
          variant="rounded"
          width={36}
          height={36}
          sx={{ ...skeletonStyle, borderRadius: "8px" }}
          animation="wave"
        />
      </Box>
    </Box>
  );
};

const PaginationSkeleton = () => {
  const { colors } = useTheme();

  const skeletonStyle = {
    bgcolor: colors.tertiary_bg,
    "&::after": {
      background: `linear-gradient(90deg, transparent, ${colors.border_color}40, transparent)`,
      animation: `${shimmer} 1.5s infinite`,
    },
  };

  return (
    <Box
      sx={{
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        gap: 0.5,
        py: 1,
        borderTop: `1px solid ${colors.border_color}`,
      }}
    >

      <Skeleton
        variant="circular"
        width={32}
        height={32}
        sx={skeletonStyle}
        animation="wave"
      />

      {[1, 2, 3].map((_, index) => (
        <Skeleton
          key={index}
          variant="circular"
          width={32}
          height={32}
          sx={skeletonStyle}
          animation="wave"
        />
      ))}

      <Skeleton
        variant="circular"
        width={32}
        height={32}
        sx={skeletonStyle}
        animation="wave"
      />
    </Box>
  );
};

const PageSkeleton = ({ groupView = "LIST" }) => {
  const skeletonType =
    groupView === "FRIEND"
      ? "accordion-friend"
      : groupView === "LIST"
        ? "list"
        : "accordion";

  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>

      <StatsSkeleton />

      <FiltersSkeleton />

      <ActivitySkeleton variant={skeletonType} count={5} />

      <PaginationSkeleton />
    </Box>
  );
};

const ActivitySkeleton = ({
  variant = "list",
  count = 5,
  compact = false,
  showAvatar = true,
  groupView = "LIST",
}) => {
  switch (variant) {
    case "card":
      return <ActivityCardSkeleton compact={compact} showAvatar={showAvatar} />;

    case "accordion":
      return (
        <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
          {Array.from({ length: count }).map((_, index) => (
            <AccordionSkeleton key={index} />
          ))}
        </Box>
      );

    case "accordion-friend":
      return (
        <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
          {Array.from({ length: count }).map((_, index) => (
            <FriendAccordionSkeleton key={index} />
          ))}
        </Box>
      );

    case "filters":
      return <FiltersSkeleton />;

    case "stats":
      return <StatsSkeleton />;

    case "pagination":
      return <PaginationSkeleton />;

    case "page":
      return <PageSkeleton groupView={groupView} />;

    case "list":
    default:
      return (
        <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
          {Array.from({ length: count }).map((_, index) => (
            <ActivityCardSkeleton
              key={index}
              compact={compact}
              showAvatar={showAvatar}
            />
          ))}
        </Box>
      );
  }
};

export {
  ActivityCardSkeleton,
  AccordionSkeleton,
  FriendAccordionSkeleton,
  StatsSkeleton,
  FiltersSkeleton,
  PaginationSkeleton,
  PageSkeleton,
};

export default React.memo(ActivitySkeleton);
