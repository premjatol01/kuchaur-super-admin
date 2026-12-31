import { create } from "zustand";
import { modulesAPI } from "../api/modules";

/** The module list, shared by every screen that shows module names. */
export const useModulesStore = create((set) => ({
  modules: null,
  error: "",

  fetchModules: async () => {
    try {
      const res = await modulesAPI.list();
      set({ modules: res.data, error: "" });
    } catch (err) {
      set({ error: err.message || "Couldn't load modules" });
    }
  },
}));

/** [["Ordering and tables", [module, ...]], ...] in display order */
export const groupModules = (modules) => {
  const groups = new Map();
  modules.forEach((m) => groups.set(m.group, [...(groups.get(m.group) || []), m]));
  return [...groups];
};
