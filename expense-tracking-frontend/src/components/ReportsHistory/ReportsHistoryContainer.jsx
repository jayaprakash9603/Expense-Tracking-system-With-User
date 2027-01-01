import React, { useState, useMemo } from "react";
import { Box, Pagination, Stack, CircularProgress, Fade } from "@mui/material";
import { useTheme } from "../../hooks/useTheme";
import ReportsHistoryHeader from "./ReportsHistoryHeader";
import ReportAccordionItem from "./ReportAccordionItem";
import EmptyReportsState from "./EmptyReportsState";
import PropTypes from "prop-types";

const ReportsHistoryContainer = ({
  reports = [],
  loading = false,
  onView,
  onDownload,
  onDelete,
  onRefresh,
  itemsPerPage = 5,
}) => {
  const { colors } = useTheme();
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

  const filteredReports = useMemo(() => {
    if (!searchQuery.trim()) return reports;

    const query = searchQuery.toLowerCase();
    return reports.filter(
      (report) =>
        report.reportName?.toLowerCase().includes(query) ||
        report.reportType?.toLowerCase().includes(query) ||
        report.description?.toLowerCase().includes(query) ||
        report.date?.includes(query) ||
        report.createdAt?.includes(query)
    );
  }, [reports, searchQuery]);

  const totalPages = Math.ceil(filteredReports.length / itemsPerPage);
  const paginatedReports = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    return filteredReports.slice(startIndex, endIndex);
  }, [filteredReports, currentPage, itemsPerPage]);

  const shouldEnableScroll = filteredReports.length > itemsPerPage;

  const handlePageChange = (event, value) => {
    setCurrentPage(value);

    const container = document.getElementById("reports-scroll-container");
    if (container) {
      container.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const handleSearchChange = (value) => {
    setSearchQuery(value);
    setCurrentPage(1);
  };

  const handleRefresh = () => {
    setSearchQuery("");
    setCurrentPage(1);
    onRefresh?.();
  };

  return (
    <Box
      sx={{
        height: "100%",
        display: "flex",
        flexDirection: "column",
        position: "relative",
      }}
    >

      <Box
        sx={{
          position: "sticky",
          top: 0,
          zIndex: 10,
          backgroundColor: "var(--color-primary-bg)",
          pb: 1,
        }}
      >
        <ReportsHistoryHeader
          totalCount={filteredReports.length}
          searchQuery={searchQuery}
          onSearchChange={handleSearchChange}
          onFilter={() => console.log("Filter clicked")}
          onSort={() => console.log("Sort clicked")}
          onRefresh={handleRefresh}
        />
      </Box>

      <Box
        id="reports-scroll-container"
        sx={{
          flex: 1,
          minHeight: 0,
          overflowY: shouldEnableScroll ? "auto" : "hidden",
          overflowX: "hidden",
          pr: shouldEnableScroll ? 1 : 0,
          ...(shouldEnableScroll && {
            "&::-webkit-scrollbar": {
              width: "8px",
            },
            "&::-webkit-scrollbar-track": {
              bgcolor: colors.secondary_bg,
              borderRadius: "10px",
            },
            "&::-webkit-scrollbar-thumb": {
              bgcolor: "var(--color-primary-accent)",
              borderRadius: "10px",
              "&:hover": {
                bgcolor: "var(--color-primary-accent)",
                opacity: 0.85,
              },
            },
            scrollbarWidth: "thin",
            scrollbarColor: `${colors.primary_accent} ${colors.secondary_bg}`,
          }),
        }}
      >
        {loading ? (

          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              py: 12,
            }}
          >
            <Stack spacing={2} alignItems="center">
              <CircularProgress
                size={48}
                sx={{ color: "var(--color-primary-accent)" }}
              />
              <Box
                sx={{
                  color: "var(--color-secondary-text)",
                  fontSize: 14,
                }}
              >
                Loading reports...
              </Box>
            </Stack>
          </Box>
        ) : filteredReports.length === 0 ? (

          <Fade in timeout={400}>
            <Box>
              <EmptyReportsState />
            </Box>
          </Fade>
        ) : (

          <Fade in timeout={400}>
            <Box sx={{ pb: 0 }}>
              {paginatedReports.map((report, index) => (
                <Box
                  key={report.id || index}
                  sx={{
                    animation: `fadeInUp 0.4s ease-out ${index * 0.05}s both`,
                    "@keyframes fadeInUp": {
                      from: {
                        opacity: 0,
                        transform: "translateY(10px)",
                      },
                      to: {
                        opacity: 1,
                        transform: "translateY(0)",
                      },
                    },
                  }}
                >
                  <ReportAccordionItem
                    report={report}
                    onView={onView}
                    onDownload={onDownload}
                    onDelete={onDelete}
                  />
                </Box>
              ))}
            </Box>
          </Fade>
        )}
      </Box>

      {totalPages > 1 && (
        <Box
          sx={{
            display: "flex",
            justifyContent: "center",

            pt: shouldEnableScroll ? 0.5 : 0,
            pb: 0,
          }}
        >
          <Pagination
            count={totalPages}
            page={currentPage}
            onChange={handlePageChange}
            color="primary"
            size="large"
            sx={{
              "& .MuiPaginationItem-root": {
                color: "var(--color-primary-text)",
                borderColor: "var(--color-border-color)",
                bgcolor: colors.secondary_bg,
                "&:hover": {
                  bgcolor: colors.hover_bg,
                },
                "&.Mui-selected": {
                  bgcolor: "var(--color-primary-accent)",
                  color: "#000",
                  fontWeight: 600,
                  "&:hover": {
                    bgcolor: "var(--color-primary-accent)",
                    opacity: 0.9,
                  },
                },
              },
            }}
          />
        </Box>
      )}
    </Box>
  );
};

ReportsHistoryContainer.propTypes = {
  reports: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
      reportName: PropTypes.string.isRequired,
      date: PropTypes.string,
      createdAt: PropTypes.string,
      reportType: PropTypes.string,
      status: PropTypes.string,
      description: PropTypes.string,
    })
  ),
  loading: PropTypes.bool,
  onView: PropTypes.func,
  onDownload: PropTypes.func,
  onDelete: PropTypes.func,
  onRefresh: PropTypes.func,
  itemsPerPage: PropTypes.number,
};

export default ReportsHistoryContainer;
