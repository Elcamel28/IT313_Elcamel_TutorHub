import { useTutorStore } from '../store/tutorStore';

describe('TutorHub Search and Filters', () => {
  beforeEach(() => {
    useTutorStore.getState().resetFilters();
  });

  test('should start with empty search', () => {
    expect(useTutorStore.getState().search).toBe('');
  });

  test('should start with All subjects', () => {
    expect(useTutorStore.getState().selectedSubject).toBe('All');
  });

  test('should update the search text', () => {
    useTutorStore.getState().setSearch('Mathematics');

    expect(useTutorStore.getState().search).toBe('Mathematics');
  });

  test('should update the selected subject', () => {
    useTutorStore.getState().setSelectedSubject('English');

    expect(useTutorStore.getState().selectedSubject).toBe('English');
  });

  test('should reset all filters', () => {
    useTutorStore.getState().setSearch('Science');
    useTutorStore.getState().setSelectedSubject('Science');

    useTutorStore.getState().resetFilters();

    expect(useTutorStore.getState().search).toBe('');
    expect(useTutorStore.getState().selectedSubject).toBe('All');
  });
});