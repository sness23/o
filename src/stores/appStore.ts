import { create } from 'zustand'

interface AppState {
  selectedFile: string | null
  setSelectedFile: (path: string | null) => void
  expandedDirs: Set<string>
  toggleDir: (path: string) => void
}

export const useAppStore = create<AppState>((set) => ({
  selectedFile: null,
  setSelectedFile: (path) => set({ selectedFile: path }),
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
