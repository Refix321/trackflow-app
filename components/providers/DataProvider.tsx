"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { supabase } from "@/integrations/supabase/client";
import { useProfile } from "./ProfileProvider";
import type { Project, RevenueLog, Task, Template } from "@/lib/types";

interface AppDataValue {
  projects: Project[];
  tasks: Task[];
  revenue: RevenueLog[];
  templates: Template[];
  loading: boolean;
  reload: () => Promise<void>;
  unlockedTemplateIds: string[];
  unlockTemplate: (id: string) => void;
}

const DataContext = createContext<AppDataValue | null>(null);

const UNLOCKED_KEY = "trackflow.unlockedTemplates";

function readUnlocked(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(UNLOCKED_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((v) => typeof v === "string") : [];
  } catch {
    return [];
  }
}

export function DataProvider({ children }: { children: React.ReactNode }) {
  const { session, loading: authLoading } = useProfile();
  const [projects, setProjects] = useState<Project[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [revenue, setRevenue] = useState<RevenueLog[]>([]);
  const [templates, setTemplates] = useState<Template[]>([]);
  const [loading, setLoading] = useState(true);
  const [unlockedTemplateIds, setUnlockedTemplateIds] = useState<string[]>([]);

  useEffect(() => {
    setUnlockedTemplateIds(readUnlocked());
  }, []);

  const unlockTemplate = useCallback((id: string) => {
    setUnlockedTemplateIds((current) => {
      if (current.includes(id)) return current;
      const next = [...current, id];
      window.localStorage.setItem(UNLOCKED_KEY, JSON.stringify(next));
      return next;
    });
  }, []);

  const reload = useCallback(async () => {
    if (!session?.user) {
      setProjects([]);
      setTasks([]);
      setRevenue([]);
      setLoading(false);
      return;
    }

    const [projectsRes, tasksRes, revenueRes, templatesRes] = await Promise.all([
      supabase
        .from("projects")
        .select("id,user_id,title,category,status,monthly_target,created_at")
        .order("created_at", { ascending: false }),
      supabase
        .from("tasks")
        .select("id,project_id,user_id,title,priority,due_date,is_completed,created_at")
        .order("created_at", { ascending: false }),
      supabase
        .from("revenue_logs")
        .select("id,project_id,user_id,amount_usd,month_label,notes,created_at")
        .order("created_at", { ascending: false }),
      supabase
        .from("templates")
        .select("id,title,description,category,content,is_pro_only,created_at")
        .order("created_at", { ascending: true }),
    ]);

    setProjects((projectsRes.data ?? []) as Project[]);
    setTasks((tasksRes.data ?? []) as Task[]);
    setRevenue((revenueRes.data ?? []) as RevenueLog[]);
    setTemplates((templatesRes.data ?? []) as Template[]);
    setLoading(false);
  }, [session]);

  useEffect(() => {
    if (authLoading) return;
    setLoading(true);
    void reload();
  }, [authLoading, reload]);

  const value = useMemo<AppDataValue>(
    () => ({
      projects,
      tasks,
      revenue,
      templates,
      loading,
      reload,
      unlockedTemplateIds,
      unlockTemplate,
    }),
    [
      projects,
      tasks,
      revenue,
      templates,
      loading,
      reload,
      unlockedTemplateIds,
      unlockTemplate,
    ]
  );

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
}

export function useAppData() {
  const context = useContext(DataContext);
  if (!context) {
    throw new Error("useAppData must be used within DataProvider");
  }
  return context;
}
