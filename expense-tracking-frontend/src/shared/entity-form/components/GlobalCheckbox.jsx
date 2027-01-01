import React from "react";
import { Box, Typography, FormControl } from "@mui/material";
import { AppCheckbox } from "../../../components/ui";

export default function GlobalCheckbox({
  checked,
  onChange,
  label = "Make this global (available to all users)",
  accentColor,
  colors,
  name = "isGlobal",
}) {
  return (
    <FormControl>
      <Box sx={{ display: "flex", alignItems: "center" }}>
        <AppCheckbox
          id={name}
          name={name}
          checked={checked}
          onChange={onChange}
          color={accentColor}
          sx={{ color: accentColor, p: 0.5 }}
        />
        <Typography
          sx={{ color: colors.primary_text, ml: 0.5, fontSize: "0.875rem" }}
        >
          {label}
        </Typography>
      </Box>
    </FormControl>
  );
}
