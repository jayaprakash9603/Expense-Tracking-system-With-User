import React from "react";
import {
  Box,
  Typography,
  Divider,
  IconButton,
  useMediaQuery,
} from "@mui/material";
import {
  FilterList as FilterListIcon,
  MoreVert as MoreVertIcon,
} from "@mui/icons-material";
import HistoryTable from "../../expenses/components/HistoryTable";
import { useNavigate, useParams } from "react-router";

const TransactionsContent = () => {

  const isSmallScreen = useMediaQuery("(max-width: 768px)");
  const { friendId } = useParams();
  const navigate = useNavigate();

  return (
    <>

      <Box
        sx={{
          bgcolor: "#0b0b0b",
          width: isSmallScreen ? "100vw" : "calc(100vw - 370px)",
          height: "calc(100vh - 100px)",
          borderRadius: "8px",
          border: "1px solid #000",
          p: 2,
          mr: isSmallScreen ? 0 : "20px",
          display: "flex",
          flexDirection: "column",
        }}
      >
        <Box
          sx={{
            display: "flex",
            justifyContent: isSmallScreen ? "center" : "space-between",
            alignItems: "center",
            mb: 1,
            flexDirection: isSmallScreen ? "column" : "row",
            gap: isSmallScreen ? 2 : 0,
          }}
        >
          <IconButton
            sx={{
              color: "#00DAC6",
              backgroundColor: "#1b1b1b",
              "&:hover": {
                backgroundColor: "#28282a",
              },
              zIndex: 10,
            }}
            onClick={() =>
              friendId && friendId !== "undefined"
                ? navigate(`/friends/expenses/${friendId}`)
                : navigate("/expenses")
            }
            aria-label="Back"
          >
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M15 18L9 12L15 6"
                stroke="#00DAC6"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </IconButton>
          <Typography
            variant={isSmallScreen ? "h5" : "h3"}
            sx={{ color: "#ffffff", fontWeight: "bold" }}
          >
            History
          </Typography>
          {!isSmallScreen && (
            <Box sx={{ display: "flex", gap: 1, alignItems: "center" }}>
              <IconButton sx={{ color: "#00dac6", bgcolor: "#1b1b1b" }}>
                <FilterListIcon />
              </IconButton>
              <IconButton sx={{ color: "#00dac6", bgcolor: "#1b1b1b" }}>
                <FilterListIcon />
              </IconButton>
              <IconButton sx={{ color: "#00dac6", bgcolor: "#1b1b1b" }}>
                <MoreVertIcon />
              </IconButton>
            </Box>
          )}
        </Box>
        <Divider sx={{ borderColor: "#28282a", my: 1 }} />
        <Box sx={{ flex: 1, bgcolor: "#0b0b0b" }}>
          <HistoryTable friendId={friendId} />
        </Box>
      </Box>
    </>
  );
};

export default TransactionsContent;
