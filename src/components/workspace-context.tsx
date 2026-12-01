import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";

export const ACTION_STATUSES = [
  { value: "planned", label: "Planned" },
  { value: "in-progress", label: "In progress" },
  { value: "completed", label: "Completed" },
] as const;

export const ACTION_PRIORITIES = [
  { value: "low", label: "Low" },
  { value: "medium", label: "Medium" },
  { value: "high", label: "High" },
] as const;

export type ActionStatus = (typeof ACTION_STATUSES)[number]["value"];
export type ActionPriority = (typeof ACTION_PRIORITIES)[number]["value"];

export interface PreventiveAction {
  id: string;
  title: string;
  relatedCause: string;
  department: string;
  district: string;
  assignedOfficer: string;
  targetDate: string;
  priority: ActionPriority;
  status: ActionStatus;
}

export type PreventiveActionDraft = Omit<PreventiveAction, "id" | "status">;

interface WorkspaceContextValue {
  actions: PreventiveAction[];
  createAction: (action: PreventiveActionDraft) => void;
  updateActionStatus: (id: string, status: ActionStatus) => void;
}

const WorkspaceContext = createContext<WorkspaceContextValue | null>(null);

export function WorkspaceProvider({ children }: { children: ReactNode }) {
  const [actions, setActions] = useState<PreventiveAction[]>([]);

  const createAction = useCallback((action: PreventiveActionDraft) => {
    setActions((current) => [
      ...current,
      { ...action, id: crypto.randomUUID(), status: "planned" },
    ]);
  }, []);

  const updateActionStatus = useCallback((id: string, status: ActionStatus) => {
    setActions((current) =>
      current.map((action) => (action.id === id ? { ...action, status } : action)),
    );
  }, []);

  const value = useMemo(
    () => ({ actions, createAction, updateActionStatus }),
    [actions, createAction, updateActionStatus],
  );

  return <WorkspaceContext.Provider value={value}>{children}</WorkspaceContext.Provider>;
}

export function useWorkspace() {
  const context = useContext(WorkspaceContext);
  if (!context) {
    throw new Error("useWorkspace must be used inside WorkspaceProvider");
  }
  return context;
}