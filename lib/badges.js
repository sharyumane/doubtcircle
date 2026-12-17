export function badge(points) {
  if (points >= 500) return '🏆 Mentor';
  if (points >= 200) return '🥇 Expert';
  if (points >= 50) return '🥈 Helper';
  if (points >= 10) return '🥉 First Help';
  return '🌱 Newcomer';
}
export const SUBJECTS = ['Maths', 'Physics', 'Chemistry', 'Biology', 'Computer Science', 'English', 'Other'];
