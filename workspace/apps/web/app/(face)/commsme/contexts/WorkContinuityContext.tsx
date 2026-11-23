"use client";

import { createContext, useContext, useEffect, useState } from "react";

interface WorkState {
  demandIntakeId: string | null;
  providerId: string | null;
  offerId: string | null;
  pipelineId: string | null;
  proposalId: string | null;
}

interface WorkContinuityContextType {
  workState: WorkState;
  setWorkState: (newState: Partial<WorkState>) => void;
  clearWorkState: () => void;
}

const WorkContinuityContext = createContext<WorkContinuityContextType | null>(null);

export function WorkContinuityProvider({ children }: { children: React.ReactNode }) {
  const [workState, setWorkStateInternal] = useState<WorkState>(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("workContinuityState");
      return saved ? JSON.parse(saved) : {
        demandIntakeId: null,
        providerId: null,
        offerId: null,
        pipelineId: null,
        proposalId: null,
      };
    }
    return {
      demandIntakeId: null,
      providerId: null,
      offerId: null,
      pipelineId: null,
      proposalId: null,
    };
  });

  useEffect(() => {
    localStorage.setItem("workContinuityState", JSON.stringify(workState));
  }, [workState]);

  const setWorkState = (newState: Partial<WorkState>) => {
    setWorkStateInternal(prev => ({ ...prev, ...newState }));
  };

  const clearWorkState = () => {
    setWorkStateInternal({
      demandIntakeId: null,
      providerId: null,
      offerId: null,
      pipelineId: null,
      proposalId: null,
    });
  };

  return (
    <WorkContinuityContext.Provider value={{ workState, setWorkState, clearWorkState }}>
      {children}
    </WorkContinuityContext.Provider>
  );
}

export function useWorkContinuity() {
  const context = useContext(WorkContinuityContext);
  if (!context) throw new Error("useWorkContinuity must be used within WorkContinuityProvider");
  return context;
}