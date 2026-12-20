// Everyone who can book. Names appear in the "Who is booking?" list.
// Admins can change or cancel anyone's stay.
export const FAMILY: { name: string; admin?: boolean }[] = [
  { name: 'Andy', admin: true },
  { name: 'Kristin', admin: true },
  { name: 'Patty & Dan' },
  { name: 'Gail' },
  { name: 'Lee' },
  { name: 'Dei' },
  { name: 'Claire' },
  { name: 'Allie & Sam' },
  { name: 'Joanne & Bruno' },
  { name: 'Tim & Sydney' },
  { name: 'Chris & Kevin' },
  { name: 'Leesa & Dave' },
  { name: 'Sara' },
  { name: 'Lizzy' },
  { name: 'Emily' },
  { name: 'Sam & Rory' },
  { name: 'Larry & Val' },
  // Add more people here, one per line: { name: 'Grandma' },
];

export const isFamily = (name: string) => FAMILY.some((p) => p.name === name);
export const isAdmin = (name: string) => FAMILY.some((p) => p.name === name && p.admin);
