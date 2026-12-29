import { create } from 'zustand';

type TutorStore = {
  search: string;
  selectedSubject: string;
  setSearch: (search: string) => void;
  setSelectedSubject: (subject: string) => void;
  resetFilters: () => void;
};

export const useTutorStore = create<TutorStore>((set) => ({
  search: '',
  selectedSubject: 'All',

  setSearch: (search) => set({ search }),

  setSelectedSubject: (selectedSubject) =>
    set({ selectedSubject }),

  resetFilters: () =>
    set({
      search: '',
      selectedSubject: 'All',
    }),
}));