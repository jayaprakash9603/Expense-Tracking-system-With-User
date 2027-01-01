import React from "react";
import { useNavigate } from "react-router-dom";
import {
  Box,
  Typography,
  Button,
  IconButton,
  Stepper,
  Step,
  StepLabel,
  CircularProgress,
  useMediaQuery,
} from "@mui/material";
import {
  QrCode2 as QrCodeIcon,
  ArrowBack as ArrowBackIcon,
  ArrowForward as ArrowForwardIcon,
  Check as CheckIcon,
} from "@mui/icons-material";
import { useTheme } from "../../../hooks/useTheme";
import BackButton from "../../../components/common/BackButton";
import useShareData, {
  STEPS,
  DATA_TYPE_OPTIONS,
  EXPIRY_OPTIONS,
  VISIBILITY_OPTIONS,
} from "../hooks/useShareData";
import ShareDataSelector from "../../../components/sharing/ShareDataSelector";
import ShareConfigStep from "../../../components/sharing/ShareConfigStep";
import ShareReviewStep from "../../../components/sharing/ShareReviewStep";
import QrDisplayScreen from "../../../components/sharing/QrDisplayScreen";

const CreateSharePage = () => {
  const { colors, isDark } = useTheme();
  const navigate = useNavigate();
  const isSmallScreen = useMediaQuery("(max-width: 768px)");

  const {

    activeStep,

    activeTab,
    resourceType,

    availableItems,
    filteredItems,

    selectedItems,
    searchTerm,

    shareName,
    permission,
    expiryOption,
    customExpiry,
    visibility,
    selectedFriends,

    friends,
    loadingFriends,

    showQrModal,
    createdShare,
    createShareLoading,

    error,
    createShareError,

    returnRoute,
    returnRouteState,
    navigateToReturnRoute,

    setSearchTerm,
    setShareName,
    setPermission,
    setExpiryOption,
    setCustomExpiry,
    setVisibility,
    setSelectedFriends,

    handleTabChange,
    handleToggleItem,
    handleSelectAll,
    handleNext,
    handleBack,
    handleCreateShare,
    handleQrModalClose,

    hasPreSelectedItems,
    preSelectedType,

    loadMoreExpenses,
    isLoadingMore,
    hasMoreExpenses,
    totalExpenses,
  } = useShareData();

  const isNextDisabled = () => {
    if (activeStep === 0) {
      return selectedItems.length === 0;
    }
    if (activeStep === 1) {

      if (!permission || !expiryOption) return true;

      if (visibility === "SPECIFIC_USERS" && selectedFriends.length === 0) {
        return true;
      }
      return false;
    }
    return false;
  };

  const renderStepContent = () => {
    switch (activeStep) {
      case 0:
        return (
          <ShareDataSelector
            activeTab={activeTab}
            resourceType={resourceType}
            filterOptions={resourceType === "EXPENSE"}
            selectedItems={selectedItems}
            searchTerm={searchTerm}
            filteredItems={filteredItems}
            dataTypeOptions={DATA_TYPE_OPTIONS}
            onTabChange={handleTabChange}
            onSearchChange={setSearchTerm}
            onToggleItem={handleToggleItem}
            onSelectAll={handleSelectAll}
            isSmallScreen={isSmallScreen}
            hasPreSelectedItems={hasPreSelectedItems}
            preSelectedType={preSelectedType}

            onLoadMore={loadMoreExpenses}
            isLoadingMore={isLoadingMore}
            hasMore={hasMoreExpenses}
            totalItems={totalExpenses}
          />
        );
      case 1:
        return (
          <ShareConfigStep
            shareName={shareName}
            permission={permission}
            expiryOption={expiryOption}
            customExpiry={customExpiry}
            expiryOptions={EXPIRY_OPTIONS}
            visibility={visibility}
            visibilityOptions={VISIBILITY_OPTIONS}
            selectedFriends={selectedFriends}
            friends={friends}
            loadingFriends={loadingFriends}
            onShareNameChange={setShareName}
            onPermissionChange={setPermission}
            onExpiryOptionChange={setExpiryOption}
            onCustomExpiryChange={setCustomExpiry}
            onVisibilityChange={setVisibility}
            onSelectedFriendsChange={setSelectedFriends}
          />
        );
      case 2:
        return (
          <ShareReviewStep
            shareName={shareName}
            resourceType={resourceType}
            selectedItems={selectedItems}
            permission={permission}
            expiryOption={expiryOption}
            customExpiry={customExpiry}
            dataTypeOptions={DATA_TYPE_OPTIONS}
            expiryOptions={EXPIRY_OPTIONS}
            visibility={visibility}
            visibilityOptions={VISIBILITY_OPTIONS}
            selectedFriends={selectedFriends}
            error={error}
            createShareError={createShareError}
          />
        );
      default:
        return null;
    }
  };

  return (
    <>

      <Box
        sx={{
          backgroundColor: "var(--color-secondary-bg)",
          width: isSmallScreen ? "100vw" : "calc(100vw - 370px)",
          height: "calc(100vh - 100px)",
          borderRadius: isSmallScreen ? 0 : "16px",
          border: "1px solid var(--color-border-color)",
          p: isSmallScreen ? 1.5 : 2.5,
          mr: isSmallScreen ? 0 : "20px",
          display: "flex",
          flexDirection: "column",
          overflow: "hidden",
          boxShadow: isDark
            ? "0 18px 50px rgba(0,0,0,0.32)"
            : "0 12px 36px rgba(15,23,42,0.08)",
        }}
      >

        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            mb: 2,
            flexShrink: 0,
            gap: 2,
            px: { xs: 0, sm: 0.5 },
          }}
        >

          <BackButton
            onClick={navigateToReturnRoute}
            sx={{
              width: 40,
              height: 40,
              flexShrink: 0,
              border: "1px solid var(--color-border-color)",
              backgroundColor: "var(--color-primary-bg)",
              "&:hover": {
                borderColor: colors.primary_accent,
              },
            }}
          />

          <Box
            sx={{
              flex: 1,
              display: "flex",
              justifyContent: "center",
            }}
          >
            <Stepper
              activeStep={activeStep}
              alternativeLabel
              sx={{
                width: "100%",
                "& .MuiStep-root": {
                  flex: 1,
                  padding: 0,
                },
                "& .MuiStepLabel-root": {
                  padding: 0,
                },
                "& .MuiStepLabel-label": {
                  color: "var(--color-secondary-text)",
                  fontSize: isSmallScreen ? "0.7rem" : "0.8rem",
                  fontWeight: 500,
                  marginTop: "8px !important",
                  "&.Mui-active": {
                    color: "var(--color-primary-accent)",
                    fontWeight: 600,
                  },
                  "&.Mui-completed": {
                    color: "var(--color-primary-accent)",
                  },
                },
                "& .MuiStepIcon-root": {
                  color: colors.border_color,
                  width: isSmallScreen ? 24 : 28,
                  height: isSmallScreen ? 24 : 28,
                  "&.Mui-active": {
                    color: "var(--color-primary-accent)",
                  },
                  "&.Mui-completed": {
                    color: "var(--color-primary-accent)",
                  },
                },
                "& .MuiStepConnector-line": {
                  borderTopWidth: 2,
                  borderColor: "var(--color-border-color)",
                },
                "& .MuiStepConnector-root.Mui-active .MuiStepConnector-line": {
                  borderColor: colors.primary_accent,
                },
                "& .MuiStepConnector-root.Mui-completed .MuiStepConnector-line":
                  {
                    borderColor: colors.primary_accent,
                  },
                "& .MuiStepConnector-root": {
                  top: isSmallScreen ? 12 : 14,
                  left: "calc(-50% + 14px)",
                  right: "calc(50% + 14px)",
                },
              }}
            >
              {STEPS.map((label) => (
                <Step key={label}>
                  <StepLabel>{label}</StepLabel>
                </Step>
              ))}
            </Stepper>
          </Box>

          {selectedItems.length > 0 && (
            <Box
              sx={{
                backgroundColor: colors.primary_accent,
                color: "#fff",
                px: 1.5,
                py: 0.25,
                borderRadius: "12px",
                fontSize: "0.7rem",
                fontWeight: 600,
                whiteSpace: "nowrap",
                flexShrink: 0,
              }}
            >
              {selectedItems.length} selected
            </Box>
          )}
        </Box>

        <Box
          sx={{
            flex: 1,
            overflow: "auto",
            backgroundColor: "var(--color-primary-bg)",
            borderRadius: "14px",
            border: "1px solid var(--color-border-color)",
            p: isSmallScreen ? 1.5 : 2,
            mb: 2,
            boxShadow: isDark
              ? "inset 0 1px 0 rgba(255,255,255,0.025)"
              : "inset 0 1px 0 rgba(255,255,255,0.8)",
          }}
        >
          {renderStepContent()}
        </Box>

        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            pt: 2,
            borderTop: `1px solid ${colors.border_color}`,
            flexShrink: 0,
          }}
        >
          <Button
            variant="outlined"
            startIcon={<ArrowBackIcon />}
            onClick={activeStep === 0 ? navigateToReturnRoute : handleBack}
            sx={{
              textTransform: "none",
              color: "var(--color-primary-text)",
              borderColor: "var(--color-border-color)",
              minHeight: 44,
              px: 2,
              borderRadius: "10px",
              "&:hover": {
                borderColor: colors.primary_accent,
                color: "var(--color-primary-accent)",
              },
            }}
          >
            {activeStep === 0 ? "Cancel" : "Back"}
          </Button>

          <Button
            variant="contained"
            endIcon={
              activeStep === STEPS.length - 1 ? (
                createShareLoading ? (
                  <CircularProgress size={18} color="inherit" />
                ) : (
                  <CheckIcon />
                )
              ) : (
                <ArrowForwardIcon />
              )
            }
            onClick={
              activeStep === STEPS.length - 1 ? handleCreateShare : handleNext
            }
            disabled={isNextDisabled() || createShareLoading}
            sx={{
              textTransform: "none",
              bgcolor: "var(--color-primary-accent)",
              color: "#fff",
              fontWeight: 600,
              px: 3,
              minHeight: 44,
              borderRadius: "10px",
              "&:hover": {
                bgcolor: colors.secondary_accent || colors.primary_accent,
              },
              "&:disabled": {
                bgcolor: colors.disabled_bg,
                color: colors.disabled_text,
              },
            }}
          >
            {activeStep === STEPS.length - 1
              ? createShareLoading
                ? "Generating..."
                : "Generate QR Code"
              : "Next"}
          </Button>
        </Box>
      </Box>

      {showQrModal && createdShare && (
        <QrDisplayScreen
          open={showQrModal}
          onClose={handleQrModalClose}
          share={createdShare}
        />
      )}
    </>
  );
};

export default CreateSharePage;
