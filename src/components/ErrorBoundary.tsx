import { Component, type ReactNode } from "react";
import { Alert, Box, Button, Paper, Stack, Typography } from "@mui/material";

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  public state: ErrorBoundaryState = {
    hasError: false,
    errorMessage: "",
  };

  public static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: (import.meta.env.DEV && error.message) || "Unexpected rendering error.",
    };
  }

  public componentDidCatch(): void {
    console.error("DualConnect view failed to render.");
  }

  private handleReset = (): void => {
    if (import.meta.env.PROD) {
      window.location.reload();
      return;
    }
    this.setState({ hasError: false, errorMessage: "" });
  };

  public render(): ReactNode {
    if (this.state.hasError) {
      return (
        <Box
          sx={{
            minHeight: "100vh",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            p: 3,
          }}
        >
          <Paper sx={{ maxWidth: 520, width: "100%", p: 3 }}>
            <Stack spacing={2}>
              <Typography variant="h6">Application Error</Typography>
              <Alert severity="error">{this.state.errorMessage}</Alert>
              <Button variant="contained" onClick={this.handleReset}>
                Reload View
              </Button>
            </Stack>
          </Paper>
        </Box>
      );
    }

    return this.props.children;
  }
}
