import { useEffect } from "react";
import { RouterProvider } from "react-router";
import { router } from "./routes";
import { setUnauthorizedHandler } from "../lib/api";
import { studentEntryPath } from "../lib/spaceStore";
import { useAuthStore } from "../store/authStore";
import { useFeaturesStore } from "../store/featuresStore";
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
    void (async () => {
      await useAuthStore.getState().initialize();
      void useFeaturesStore.getState().load();
      const user = useAuthStore.getState().user;
      const path = router.state.location.pathname;
      if (user?.role === "student" && (path === "/" || path === "/login")) {
        void router.navigate(studentEntryPath(user), { replace: true });
      }
    })();
  }, []);

  return (
    <>
      <RouterProvider router={router} />
      <PrivacyManager router={router} />
      <Toaster />
    </>
  );
}
