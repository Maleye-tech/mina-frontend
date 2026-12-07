import { useEffect, useState } from "react";
import type { DataRouter } from "react-router";
import { useScreenPrivacy } from "../../hooks/useScreenPrivacy";
import { isSensitivePath } from "../../lib/privacy/sensitiveRoutes";
import { useHasPrivacySource } from "../../store/privacyStore";
import { PrivacyShield } from "./PrivacyShield";

export function PrivacyManager({ router }: { router: DataRouter }) {
  const [pathname, setPathname] = useState(() => router.state.location.pathname);

  useEffect(() => {
    setPathname(router.state.location.pathname);
    return router.subscribe((state) => setPathname(state.location.pathname));
  }, [router]);

  const componentSensitive = useHasPrivacySource();

  useScreenPrivacy(isSensitivePath(pathname) || componentSensitive);

  return <PrivacyShield />;
}
