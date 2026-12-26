import { Category, TutorSession } from '@/types/tutoring';

export function filterSessions(
  sessions: TutorSession[],
  query: string,
  category: Category | 'All'
): TutorSession[] {
  const normalizedQuery = query.trim().toLowerCase();

  return sessions.filter((session) => {
    const matchesCategory = category === 'All' || session.category === category;
    const matchesQuery =
      normalizedQuery === '' ||
      session.subject.toLowerCase().includes(normalizedQuery) ||
      session.tutor.toLowerCase().includes(normalizedQuery);

    return matchesCategory && matchesQuery;
  });
}