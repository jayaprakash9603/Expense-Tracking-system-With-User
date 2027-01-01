import React from "react";
import {
  Card as MuiCard,
  CardContent,
  CardHeader,
  CardActions,
} from "@mui/material";
import PropTypes from "prop-types";
import { useTheme } from "../../../hooks/useTheme";

const AppCard = React.forwardRef(
  (
    {
      children,
      title,
      subheader,
      avatar,
      action,
      footer,
      variant = "elevation",
      elevation = 0,
      padding = "default",
      onClick,
      sx = {},
      headerSx = {},
      contentSx = {},
      footerSx = {},
      ...restProps
    },
    ref,
  ) => {
    const { colors } = useTheme();

    const paddingConfig = {
      none: 0,
      small: "12px",
      default: "16px",
      large: "24px",
    };

    const currentPadding = paddingConfig[padding] || paddingConfig.default;

    const cardStyles = {
      backgroundColor: "var(--color-primary-bg)" || colors.secondary_bg || "#1f1f23",
      borderRadius: "12px",
      border: `1px solid ${colors.border_color || "rgba(255, 255, 255, 0.1)"}`,
      transition: "all 0.2s ease-in-out",
      ...(onClick && {
        cursor: "pointer",
        "&:hover": {
          borderColor: colors.primary_accent || "#00DAC6",
          boxShadow: "0 4px 20px rgba(0, 0, 0, 0.2)",
        },
      }),
      ...sx,
    };

    const headerStyles = {
      padding: currentPadding,
      paddingBottom: children ? "8px" : currentPadding,
      "& .MuiCardHeader-title": {
        color: "var(--color-primary-text)" || "#fff",
        fontSize: "1rem",
        fontWeight: 600,
      },
      "& .MuiCardHeader-subheader": {
        color: "var(--color-secondary-text)" || "#9ca3af",
        fontSize: "0.875rem",
      },
      ...headerSx,
    };

    const contentStyles = {
      padding: currentPadding,
      paddingTop: title ? "8px" : currentPadding,
      color: "var(--color-primary-text)" || "#fff",
      "&:last-child": {
        paddingBottom: currentPadding,
      },
      ...contentSx,
    };

    const actionsStyles = {
      padding: currentPadding,
      paddingTop: "8px",
      borderTop: `1px solid ${colors.border_color || "rgba(255, 255, 255, 0.1)"}`,
      ...footerSx,
    };

    return (
      <MuiCard
        ref={ref}
        variant={variant}
        elevation={elevation}
        onClick={onClick}
        sx={cardStyles}
        {...restProps}
      >
        {(title || subheader || avatar || action) && (
          <CardHeader
            title={title}
            subheader={subheader}
            avatar={avatar}
            action={action}
            sx={headerStyles}
          />
        )}

        {children && <CardContent sx={contentStyles}>{children}</CardContent>}

        {footer && <CardActions sx={actionsStyles}>{footer}</CardActions>}
      </MuiCard>
    );
  },
);

AppCard.displayName = "AppCard";

AppCard.propTypes = {

  children: PropTypes.node,

  title: PropTypes.node,

  subheader: PropTypes.node,

  avatar: PropTypes.node,

  action: PropTypes.node,

  footer: PropTypes.node,

  variant: PropTypes.oneOf(["elevation", "outlined"]),

  elevation: PropTypes.number,

  padding: PropTypes.oneOf(["none", "small", "default", "large"]),

  onClick: PropTypes.func,

  sx: PropTypes.object,

  headerSx: PropTypes.object,

  contentSx: PropTypes.object,

  footerSx: PropTypes.object,
};

export default AppCard;
