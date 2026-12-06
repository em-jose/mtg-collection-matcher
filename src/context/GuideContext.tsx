import { useCallback, useEffect, useState, type ReactNode } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useApp } from "@hooks/useApp";
import { GuideContext } from "@context/guideContextValue";
import {
  GUIDE_STEPS,
  GUIDE_STORAGE_KEY,
  firstStepOn,
  getVisibleSteps,
  parseGuideState,
  resolveStep,
  type GuideState,
  type GuideStep,
} from "@utils/guide";

function loadGuideState(): GuideState {
  try {
    return parseGuideState(localStorage.getItem(GUIDE_STORAGE_KEY));
  } catch {
    return parseGuideState(null);
  }
}

/**
 * Onboarding guide state. The user's choice (declined / finished / current
 * step) is persisted so the welcome prompt is only ever asked once.
 *
 * The step on screen is derived from the stored step plus the route and the
 * results: reaching /results with a comparison moves a home-page step on to
 * the first results step, and a results step without results falls back to
 * "compare".
 */
export function GuideProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<GuideState>(loadGuideState);
  const { results, sharedCards } = useApp();
  const { pathname } = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    try {
      localStorage.setItem(GUIDE_STORAGE_KEY, JSON.stringify(state));
    } catch {
      /* storage unavailable: the guide simply won't be remembered */
    }
  }, [state]);

  const visible = getVisibleSteps(sharedCards.length > 0);
  const hasResults = !!results && results.length > 0;

  let current: GuideStep = resolveStep(state.stepId, visible);
  if (current.route === "/results" && !hasResults) {
    current = GUIDE_STEPS.find((s) => s.id === "compare")!;
  } else if (current.route === "/" && pathname === "/results" && hasResults) {
    current = firstStepOn("/results", visible);
  }

  const index = visible.findIndex((s) => s.id === current.id);
  const active = state.status === "active";

  const goTo = useCallback(
    (step: GuideStep | undefined) => {
      if (step) setState({ status: "active", stepId: step.id });
    },
    [],
  );

  const finish = useCallback(
    () => setState((s) => ({ ...s, status: "finished" })),
    [],
  );

  const start = useCallback(() => {
    setState({ status: "active", stepId: GUIDE_STEPS[0].id });
    navigate("/");
  }, [navigate]);

  return (
    <GuideContext.Provider
      value={{
        status: state.status,
        step: active ? current : null,
        // Fixed numbering: the count must not change when the results page
        // learns there are no shared cards; that step is just skipped
        stepNumber: GUIDE_STEPS.findIndex((s) => s.id === current.id) + 1,
        totalSteps: GUIDE_STEPS.length,
        // Going back across pages would bounce straight forward again
        isFirst: index === 0 || visible[index - 1]?.route !== current.route,
        isLast: index === visible.length - 1,
        accept: start,
        decline: () => setState((s) => ({ ...s, status: "declined" })),
        next: () => goTo(visible[index + 1]),
        back: () => goTo(visible[index - 1]),
        finish,
        restart: start,
      }}
    >
      {children}
    </GuideContext.Provider>
  );
}
