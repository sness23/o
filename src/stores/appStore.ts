import { create } from 'zustand'

interface AppState {
  selectedPath: string | null
  isDirectory: boolean
  setSelectedPath: (path: string | null, isDirectory: boolean) => void
  expandedDirs: Set<string>
  toggleDir: (path: string) => void
}

export const useAppStore = create<AppState>((set) => ({
  selectedPath: null,
  isDirectory: false,
  setSelectedPath: (path, isDirectory) => set({ selectedPath: path, isDirectory }),
  expandedDirs: new Set<string>(),
  toggleDir: (path) => set((state) => {
    const newExpanded = new Set(state.expandedDirs)
    if (newExpanded.has(path)) {
      newExpanded.delete(path)
    } else {
      newExpanded.add(path)
    }
    return { expandedDirs: newExpanded }
  }),
}))
