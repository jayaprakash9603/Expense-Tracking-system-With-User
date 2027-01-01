import React, { forwardRef } from "react";
import PropTypes from "prop-types";
import {
  Box,
  Typography,
  IconButton,
  Tooltip,
  Skeleton,
  Divider,
} from "@mui/material";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import FileDownloadIcon from "@mui/icons-material/FileDownload";
import AppDrawer from "./AppDrawer";
import { useTheme } from "../../../hooks/useTheme";

const DetailDrawer = forwardRef(function DetailDrawer(
  {

    open = false,
    onClose,
    children,

    title,
    subtitle,
    icon,

    onCopy,
    onExport,
    copyTooltip = "Copy to clipboard",
    exportTooltip = "Export data",
    customActions,

    loading = false,
    loadingRows = 5,
    empty = false,
    emptyTitle = "No data available",
    emptyMessage = "There's nothing to display here.",

    width = 440,

    ...rest
  },
  ref,
) {
  const { colors } = useTheme();

  const headerActions = (
    <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
      {onCopy && (
        <Tooltip title={copyTooltip} arrow>
          <IconButton
            onClick={onCopy}
            size="small"
            sx={{
              color: "var(--color-secondary-text)",
              "&:hover": {
                color: "var(--color-primary-text)",
                backgroundColor: "var(--color-secondary-bg)",
              },
            }}
          >
            <ContentCopyIcon fontSize="small" />
          </IconButton>
        </Tooltip>
      )}
      {onExport && (
        <Tooltip title={exportTooltip} arrow>
          <IconButton
            onClick={onExport}
            size="small"
            sx={{
              color: "var(--color-secondary-text)",
              "&:hover": {
                color: "var(--color-primary-text)",
                backgroundColor: "var(--color-secondary-bg)",
              },
            }}
          >
            <FileDownloadIcon fontSize="small" />
          </IconButton>
        </Tooltip>
      )}
      {customActions}
    </Box>
  );

  const headerContent = icon ? (
    <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, flex: 1 }}>
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          width: 36,
          height: 36,
          borderRadius: 1,
          backgroundColor: "var(--color-secondary-bg)",
          color: "var(--color-primary-accent)",
        }}
      >
        {icon}
      </Box>
      <Box sx={{ minWidth: 0 }}>
        <Typography
          variant="h6"
          sx={{
            fontWeight: 600,
            fontSize: "0.95rem",
            color: "var(--color-primary-text)",
          }}
        >
          {title}
        </Typography>
        {subtitle && (
          <Typography
            variant="body2"
            sx={{
              opacity: 0.75,
              fontSize: "0.75rem",
              color: "var(--color-secondary-text)",
            }}
          >
            {subtitle}
          </Typography>
        )}
      </Box>
    </Box>
  ) : undefined;

  if (loading) {
    return (
      <AppDrawer
        ref={ref}
        open={open}
        onClose={onClose}
        anchor="right"
        width={width}
        title={title}
        subtitle={subtitle}
        headerContent={headerContent}
        headerActions={headerActions}
        {...rest}
      >
        <Box sx={{ p: 2 }}>
          <Skeleton variant="rounded" height={100} sx={{ mb: 2 }} />
          {Array.from({ length: loadingRows }).map((_, i) => (
            <Skeleton
              key={i}
              variant="rounded"
              height={60}
              sx={{ mb: 1, bgcolor: colors.secondary_bg }}
            />
          ))}
        </Box>
      </AppDrawer>
    );
  }

  if (empty) {
    return (
      <AppDrawer
        ref={ref}
        open={open}
        onClose={onClose}
        anchor="right"
        width={width}
        title={title}
        subtitle={subtitle}
        headerContent={headerContent}
        headerActions={headerActions}
        {...rest}
      >
        <Box
          sx={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            textAlign: "center",
            p: 4,
            minHeight: 300,
          }}
        >
          <Typography
            variant="h6"
            sx={{
              fontWeight: 600,
              color: "var(--color-primary-text)",
              mb: 1,
            }}
          >
            {emptyTitle}
          </Typography>
          <Typography
            variant="body2"
            sx={{
              color: "var(--color-secondary-text)",
              maxWidth: 280,
            }}
          >
            {emptyMessage}
          </Typography>
        </Box>
      </AppDrawer>
    );
  }

  return (
    <AppDrawer
      ref={ref}
      open={open}
      onClose={onClose}
      anchor="right"
      width={width}
      title={title}
      subtitle={subtitle}
      headerContent={headerContent}
      headerActions={headerActions}
      {...rest}
    >
      {children}
    </AppDrawer>
  );
});

export const DetailSection = ({
  title,
  children,
  padding = true,
  divider = true,
}) => {
  const { colors } = useTheme();

  return (
    <Box>
      {title && (
        <Typography
          variant="subtitle2"
          sx={{
            fontWeight: 700,
            fontSize: "0.75rem",
            color: "var(--color-secondary-text)",
            textTransform: "uppercase",
            letterSpacing: "0.5px",
            px: padding ? 2 : 0,
            pt: 2,
            pb: 1,
          }}
        >
          {title}
        </Typography>
      )}
      <Box sx={{ px: padding ? 2 : 0, pb: padding ? 2 : 0 }}>{children}</Box>
      {divider && <Divider sx={{ borderColor: "var(--color-border-color)" }} />}
    </Box>
  );
};

DetailSection.propTypes = {

  title: PropTypes.string,

  children: PropTypes.node,

  padding: PropTypes.bool,

  divider: PropTypes.bool,
};

export const DetailItem = ({ label, value, valueColor, bold = false }) => {
  const { colors } = useTheme();

  return (
    <Box
      sx={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        py: 0.75,
      }}
    >
      <Typography
        variant="body2"
        sx={{
          color: "var(--color-secondary-text)",
          fontSize: "0.8rem",
        }}
      >
        {label}
      </Typography>
      <Typography
        variant="body2"
        sx={{
          color: valueColor || colors.primary_text,
          fontWeight: bold ? 600 : 400,
          fontSize: "0.8rem",
        }}
      >
        {value}
      </Typography>
    </Box>
  );
};

DetailItem.propTypes = {

  label: PropTypes.string.isRequired,

  value: PropTypes.node.isRequired,

  valueColor: PropTypes.string,

  bold: PropTypes.bool,
};

DetailDrawer.propTypes = {

  open: PropTypes.bool.isRequired,

  onClose: PropTypes.func.isRequired,

  children: PropTypes.node,

  title: PropTypes.node,

  subtitle: PropTypes.node,

  icon: PropTypes.node,

  onCopy: PropTypes.func,

  onExport: PropTypes.func,

  copyTooltip: PropTypes.string,

  exportTooltip: PropTypes.string,

  customActions: PropTypes.node,

  loading: PropTypes.bool,

  loadingRows: PropTypes.number,

  empty: PropTypes.bool,

  emptyTitle: PropTypes.string,

  emptyMessage: PropTypes.string,

  width: PropTypes.oneOfType([PropTypes.number, PropTypes.string]),
};

export default DetailDrawer;
