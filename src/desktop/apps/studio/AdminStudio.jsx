import { useCallback, useContext, useState } from "react";
import { ToastContext } from "../../../context/ToastContext";
import { useAuth } from "../../AuthProvider";
import Questions from "./Questions";
import StudioFrame from "./StudioFrame";
import { Button, TextButton } from "./ui";
import { useAdminStudio } from "./useAdminStudio";

export default function AdminStudio() {
  const { signOut } = useAuth();
  const { handleShowingToast } = useContext(ToastContext);
  const [nav, setNavState] = useState({});

  const notify = useCallback((text) => handleShowingToast(text, "Agent Studio"), [handleShowingToast]);
  const studio = useAdminStudio({ notify, signOut });

  return (
    <StudioFrame
      tone="--success"
      badge="Private"
      notice={
        <>
          <strong className="font-semibold text-text">Real questions from visitors.</strong> Only you can see this.
        </>
      }
      actions={
        <>
          <TextButton onClick={studio.load} disabled={studio.loading}>
            {studio.loading ? "Loading…" : "Refresh"}
          </TextButton>
          <TextButton onClick={signOut}>Sign out</TextButton>
        </>
      }
    >
      {(narrow) => {
        if (studio.questions)
          return (
            <Questions
              studio={studio}
              narrow={narrow}
              nav={nav}
              setNav={(patch) => setNavState((n) => ({ ...n, ...patch }))}
            />
          );
        return (
          <div className="p-6 text-sm text-text-body" aria-live="polite">
            {studio.loading ? (
              "Loading questions…"
            ) : (
              <>
                <p className="mb-3">Couldn't load the questions. Check the connection and try again.</p>
                <Button onClick={studio.load}>Try again</Button>
              </>
            )}
          </div>
        );
      }}
    </StudioFrame>
  );
}
