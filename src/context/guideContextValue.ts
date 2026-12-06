import { createContext } from "react";
import type { GuideStatus, GuideStep } from "@utils/guide";

export interface GuideContextType {
  status: GuideStatus;
  /** Current step while the guide is active, null otherwise */
  step: GuideStep | null;
  /** 1-based position of the current step among all steps */
  stepNumber: number;
  totalSteps: number;
  isFirst: boolean;
  isLast: boolean;
  accept: () => void;
  decline: () => void;
  next: () => void;
  back: () => void;
  finish: () => void;
  restart: () => void;
}

export const GuideContext = createContext<GuideContextType | null>(null);
