import React, { useState, useCallback, useMemo } from "react";
import {
  Box,
  Typography,
  Tooltip,
  Badge,
  IconButton,
  Pagination,
  Select,
  MenuItem,
  FormControl,
  useMediaQuery,
} from "@mui/material";
import {
  ArrowBack as BackIcon,
  MarkEmailRead as MarkAllReadIcon,
  Refresh as RefreshIcon,
} from "@mui/icons-material";
import { useNavigate } from "react-router-dom";
import { useTheme } from "../../../hooks/useTheme";
import { useFriendActivityData, useFriendActivityFilters } from "./hooks";
import { usePagination } from "./hooks/usePagination";
import {
  ActivityFilters,
  ActivityAccordion,
  ActivityCard,
  ActivityStats,
  ActivityEmptyState,
  ActivitySkeleton,
  ActivityDetailModal,
} from "./components";
import {
  groupActivitiesByDate,
  groupActivitiesByService,
  groupActivitiesByFriend,
} from "./utils/utils";
import { PAGINATION } from "./constants/constants";
import ToastNotification from "../../../shared/ui/feedback/ToastNotification";
import "./styles/FriendActivityPage.css";

const GROUP_VIEWS = {
  DATE: "date",
  SERVICE: "service",
  FRIEND: "friend",
  LIST: "list",
};

const FriendActivityPage = () => {
  const { colors, mode } = useTheme();
  const navigate = useNavigate();

  const {
    activities,
    unreadCount,
    loading,
    error,
    markAsRead,
    markAllAsRead,
    refreshAll,
  } = useFriendActivityData({});

  const {
    filters,
    filteredActivities,
    filterStats,
    uniqueFriends,
    hasActiveFilters,
    updateFilter,
    resetFilters,
  } = useFriendActivityFilters(activities);

  const [groupView, setGroupView] = useState(GROUP_VIEWS.DATE);
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: "",
    severity: "success",
  });
  const [selectedActivity, setSelectedActivity] = useState(null);
  const [detailModalOpen, setDetailModalOpen] = useState(false);

  const {
    paginatedData,
    currentPage,
    totalPages,
    pageSize,
    setCurrentPage,
    changePageSize,
  } = usePagination(filteredActivities, PAGINATION.DEFAULT_PAGE_SIZE);

  const groupedActivities = useMemo(() => {
    switch (groupView) {
      case GROUP_VIEWS.DATE:
        return groupActivitiesByDate(filteredActivities);
      case GROUP_VIEWS.SERVICE:
        return groupActivitiesByService(filteredActivities);
      case GROUP_VIEWS.FRIEND:
        return groupActivitiesByFriend(filteredActivities);
      default:
        return [];
    }
  }, [filteredActivities, groupView]);

  const {
    paginatedData: paginatedGroups,
    currentPage: groupPage,
    totalPages: groupTotalPages,
    pageSize: groupPageSize,
    setCurrentPage: setGroupPage,
    changePageSize: changeGroupPageSize,
  } = usePagination(groupedActivities, PAGINATION.DEFAULT_PAGE_SIZE);

  const handleMarkAsRead = useCallback(
    async (activityId) => {
      const result = await markAsRead(activityId);
      if (result.success) {
        setSnackbar({
          open: true,
          message: "Activity marked as read",
          severity: "success",
        });
      }
    },
    [markAsRead],
  );

  const handleMarkAllAsRead = useCallback(async () => {
    const result = await markAllAsRead();
    if (result.success) {
      setSnackbar({
        open: true,
        message: `${result.count || "All"} activities marked as read`,
        severity: "success",
      });
    }
  }, [markAllAsRead]);

  const handleViewDetails = useCallback((activity) => {
    setSelectedActivity(activity);
    setDetailModalOpen(true);
  }, []);

  const handleCloseDetailModal = useCallback(() => {
    setDetailModalOpen(false);
    setSelectedActivity(null);
  }, []);

  const handleSnackbarClose = useCallback(() => {
    setSnackbar((prev) => ({ ...prev, open: false }));
  }, []);

  const handleBack = useCallback(() => {
    navigate("/friends");
  }, [navigate]);

  const isMobile = useMediaQuery("(max-width: 768px)");
  const isTablet = useMediaQuery("(max-width: 1200px)");

  return (
    <div
      className={`friend-activity-page ${mode === "dark" ? "dark" : "light"}`}
      style={{
        backgroundColor: "var(--color-secondary-bg)",
        borderColor: "var(--color-border-color)",
      }}
    >

      <div
        className="activity-page-header"
        style={{
          borderBottomColor: colors.border_color,
          backgroundColor: "var(--color-secondary-bg)",
        }}
      >
        <div className="header-left">
          <IconButton
            onClick={handleBack}
            className="back-button"
            sx={{
              color: "var(--color-primary-text)",
              "&:hover": {
                backgroundColor: `${colors.primary_accent}20`,
              },
            }}
          >
            <BackIcon />
          </IconButton>
          <div className="header-title-section">
            <Typography
              variant="h5"
              className="page-title"
              sx={{ fontWeight: 600, color: "var(--color-primary-text)" }}
            >
              Friend Activities
            </Typography>
            <Typography
              variant="body2"
              className="page-subtitle"
              sx={{ color: "var(--color-secondary-text)" }}
            >
              Track all activities from your friends
            </Typography>
          </div>
          {unreadCount > 0 && (
            <Badge
              badgeContent={unreadCount}
              color="error"
              max={99}
              className="unread-badge"
              sx={{
                "& .MuiBadge-badge": {
                  fontSize: "0.75rem",
                },
              }}
            >
              <Typography
                variant="body2"
                sx={{ color: colors.tertiary_text, ml: 1 }}
              >
                unread
              </Typography>
            </Badge>
          )}
        </div>

        <div className="header-right">
          {unreadCount > 0 && (
            <Tooltip title="Mark all as read">
              <IconButton
                onClick={handleMarkAllAsRead}
                sx={{
                  color: "var(--color-primary-accent)",
                  "&:hover": {
                    backgroundColor: `${colors.primary_accent}20`,
                  },
                }}
              >
                <MarkAllReadIcon />
              </IconButton>
            </Tooltip>
          )}
          <Tooltip title="Refresh">
            <IconButton
              onClick={refreshAll}
              sx={{
                color: "var(--color-primary-accent)",
                "&:hover": {
                  backgroundColor: `${colors.primary_accent}20`,
                },
              }}
            >
              <RefreshIcon />
            </IconButton>
          </Tooltip>
        </div>
      </div>

      <div className="activity-page-content">

        <div className="stats-section">
          {loading ? (
            <ActivitySkeleton variant="stats" />
          ) : (
            <ActivityStats activities={filteredActivities} />
          )}
        </div>

        <div className="filters-section">
          <ActivityFilters
            filters={filters}
            filterStats={filterStats}
            uniqueFriends={uniqueFriends}
            onFilterChange={updateFilter}
            onResetFilters={resetFilters}
            hasActiveFilters={hasActiveFilters}
            onRefresh={refreshAll}
            onMarkAllRead={handleMarkAllAsRead}
            unreadCount={unreadCount}
            loading={loading}
            groupView={groupView}
            onViewChange={setGroupView}
          />
        </div>

        {loading && (
          <>
            <ActivitySkeleton
              variant={
                groupView === GROUP_VIEWS.LIST
                  ? "list"
                  : groupView === GROUP_VIEWS.FRIEND
                    ? "accordion-friend"
                    : "accordion"
              }
              count={5}
            />

            <ActivitySkeleton variant="pagination" />
          </>
        )}

        {!loading && filteredActivities.length === 0 && (
          <ActivityEmptyState
            hasFilters={hasActiveFilters}
            onResetFilters={resetFilters}
            onRefresh={refreshAll}
          />
        )}

        {!loading && filteredActivities.length > 0 && (
          <div
            className="activities-container"
            style={{
              backgroundColor: "var(--color-secondary-bg)",
              borderColor: "var(--color-border-color)",
            }}
          >
            {groupView === GROUP_VIEWS.LIST ? (

              <>

                <Box
                  sx={{
                    flex: 1,
                    overflowY: "auto",
                    pr: 1,
                    mb: 1,
                    "&::-webkit-scrollbar": {
                      width: "8px",
                    },
                    "&::-webkit-scrollbar-track": {
                      backgroundColor: "var(--color-primary-bg)",
                      borderRadius: "4px",
                    },
                    "&::-webkit-scrollbar-thumb": {
                      backgroundColor: colors.primary_accent,
                      borderRadius: "4px",
                      "&:hover": {
                        backgroundColor: colors.secondary_accent,
                      },
                    },
                  }}
                >
                  <Box
                    sx={{ display: "flex", flexDirection: "column", gap: 1.5 }}
                  >
                    {paginatedData.map((activity) => (
                      <ActivityCard
                        key={activity.id}
                        activity={activity}
                        onMarkAsRead={handleMarkAsRead}
                        onViewDetails={handleViewDetails}
                      />
                    ))}
                  </Box>
                </Box>

                {totalPages > 1 && (
                  <Box
                    sx={{
                      display: "flex",
                      justifyContent: "center",
                      py: 1,
                      borderTop: `1px solid ${colors.border_color}`,
                    }}
                  >
                    <Pagination
                      count={totalPages}
                      page={currentPage}
                      onChange={(e, page) => setCurrentPage(page)}
                      color="primary"
                      sx={{
                        "& .MuiPaginationItem-root": {
                          color: "var(--color-secondary-text)",
                          "&.Mui-selected": {
                            backgroundColor: colors.primary_accent,
                            color: colors.button_text,
                          },
                          "&:hover": {
                            backgroundColor: colors.primary_accent,
                            opacity: 0.7,
                          },
                        },
                      }}
                    />
                  </Box>
                )}
              </>
            ) : (

              <>

                <Box
                  sx={{
                    flex: 1,
                    overflowY: "auto",
                    pr: 1,
                    mb: 1,
                    "&::-webkit-scrollbar": {
                      width: "8px",
                    },
                    "&::-webkit-scrollbar-track": {
                      backgroundColor: "var(--color-primary-bg)",
                      borderRadius: "4px",
                    },
                    "&::-webkit-scrollbar-thumb": {
                      backgroundColor: colors.primary_accent,
                      borderRadius: "4px",
                      "&:hover": {
                        backgroundColor: colors.secondary_accent,
                      },
                    },
                  }}
                >
                  <ActivityAccordion
                    groups={paginatedGroups}
                    onMarkAsRead={handleMarkAsRead}
                    onViewDetails={handleViewDetails}
                    groupType={groupView}
                  />
                </Box>

                {groupTotalPages > 1 && (
                  <Box
                    sx={{
                      display: "flex",
                      justifyContent: "center",
                      py: 1,
                      borderTop: `1px solid ${colors.border_color}`,
                    }}
                  >
                    <Pagination
                      count={groupTotalPages}
                      page={groupPage}
                      onChange={(e, page) => setGroupPage(page)}
                      color="primary"
                      sx={{
                        "& .MuiPaginationItem-root": {
                          color: "var(--color-secondary-text)",
                          "&.Mui-selected": {
                            backgroundColor: colors.primary_accent,
                            color: colors.button_text,
                          },
                          "&:hover": {
                            backgroundColor: colors.primary_accent,
                            opacity: 0.7,
                          },
                        },
                      }}
                    />
                  </Box>
                )}
              </>
            )}
          </div>
        )}
      </div>

      <ToastNotification
        open={snackbar.open}
        message={snackbar.message}
        severity={snackbar.severity}
        onClose={handleSnackbarClose}
        anchorOrigin={{ vertical: "top", horizontal: "center" }}
      />

      <ActivityDetailModal
        open={detailModalOpen}
        onClose={handleCloseDetailModal}
        activity={selectedActivity}
      />
    </div>
  );
};

export default FriendActivityPage;
