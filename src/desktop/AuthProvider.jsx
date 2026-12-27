import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { ToastContext } from "../context/ToastContext";
import { finishLogin, hasSession, logout, startLogin } from "../services/authService";
import { useDesktop } from "./DesktopProvider";

const AuthContext = createContext(null);

// Knows whether Duy is signed in. This only picks what to show; the Worker checks every request.
export function AuthProvider({ children }) {
  const { handleShowingToast } = useContext(ToastContext);
  const { openApp } = useDesktop();
  const [signedIn, setSignedIn] = useState(hasSession);

  useEffect(() => {
    finishLogin().then((result) => {
      if (result === "signed_in") {
        setSignedIn(true);
        openApp("studio");
      }
      if (result === "failed")
        handleShowingToast("Sign-in didn't work. Only Duy's GitHub account can sign in here.", "Agent Studio");
    });
    // Runs once, for the page load that comes back from GitHub.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const signOut = useCallback(() => {
    logout();
    setSignedIn(false);
  }, []);

  const value = useMemo(() => ({ signedIn, signIn: startLogin, signOut }), [signedIn, signOut]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
