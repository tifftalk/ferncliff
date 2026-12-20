// Everyone who can book. Names appear in the "Who is booking?" list.
// Admins can change or cancel anyone's stay.
export const FAMILY: { name: string; admin?: boolean }[] = [
  { name: 'Andy', admin: true },
  { name: 'Kristin', admin: true },
  // Add the rest of the family here, one per line: { name: 'Grandma' },
];

export const isFamily = (name: string) => FAMILY.some((p) => p.name === name);
export const isAdmin = (name: string) => FAMILY.some((p) => p.name === name && p.admin);
