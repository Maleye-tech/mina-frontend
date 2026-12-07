import { useEffect } from "react";
import { RouterProvider } from "react-router";
import { router } from "./routes";
import { setUnauthorizedHandler } from "../lib/api";
import { useAuthStore } from "../store/authStore";
import { Toaster } from "../components/ui/Toaster";
import { PrivacyManager } from "../components/privacy/PrivacyManager";

export default function App() {
  useEffect(() => {
    setUnauthorizedHandler(() => {
      const { user, clearSession } = useAuthStore.getState();
      if (!user) return;
      clearSession();
      const path = router.state.location.pathname;
      if (/^\/(app|pro|espace)(?:\/|$)/.test(path)) {
        void router.navigate(`/login?redirect=${encodeURIComponent(path)}`);
      }
    });
    void useAuthStore.getState().initialize();
  }, []);

  return (
    <>
      <RouterProvider router={router} />
      <PrivacyManager router={router} />
      <Toaster />
    </>
  );
}
