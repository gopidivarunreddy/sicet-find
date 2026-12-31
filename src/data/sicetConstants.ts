import { CampusZone, ItemCategory } from '../types';

export const SICET_CAMPUS_INFO = {
  name: 'Sri Indu College of Engineering & Technology (SICET)',
  shortName: 'SICET Find',
  campusType: 'Autonomous Campus',
  address: 'Sheriguda, Ibrahimpatnam, Ranga Reddy, Hyderabad - 501510',
  hostingUrl: 'https://sicet-find.web.app',
  collegeCode: 'E4 / X3'
};

export const ITEM_CATEGORIES: ItemCategory[] = [
  'ID Cards',
  'Lab Records & Notes',
  'Calculators',
  'Chargers & Electronics',
  'Bags & Bottles',
  'Other'
];

export const CAMPUS_ZONES: CampusZone[] = [
  'Main Block',
  'Admin Block',
  'CSE / IT Block',
  'Central Library',
  'Canteen & Food Court',
  'Auditorium / Seminar Hall',
  'Sports Ground',
  'Bus Bay / Main Gate',
  'Hostels'
];

export const SICET_DEPARTMENTS: string[] = [
  'CSE',
  'CSE (AI & ML)',
  'CSE (Data Science)',
  'CSE (Cyber Security)',
  'IT',
  'ECE',
  'EEE',
  'MECH',
  'CIVIL',
  'MBA / Administration'
];

export const CATEGORY_ILLUSTRATION_MAP: Record<ItemCategory, string> = {
  'ID Cards': '/assets/illustrations/cat-id-card.svg',
  'Lab Records & Notes': '/assets/illustrations/cat-lab-record.svg',
  Calculators: '/assets/illustrations/cat-calculator.svg',
  'Chargers & Electronics': '/assets/illustrations/cat-electronics.svg',
  'Bags & Bottles': '/assets/illustrations/cat-backpack.svg',
  Other: '/assets/illustrations/cat-other.svg'
};

// Adjacent SICET campus zones for weighted proximity matching
export const ADJACENT_ZONES: Record<CampusZone, CampusZone[]> = {
  'Main Block': ['Admin Block', 'Central Library', 'CSE / IT Block'],
  'Admin Block': ['Main Block', 'Bus Bay / Main Gate', 'Central Library'],
  'CSE / IT Block': ['Main Block', 'Central Library', 'Auditorium / Seminar Hall'],
  'Central Library': ['Main Block', 'CSE / IT Block', 'Canteen & Food Court'],
  'Canteen & Food Court': ['Central Library', 'Sports Ground', 'Hostels'],
  'Auditorium / Seminar Hall': ['CSE / IT Block', 'Main Block', 'Canteen & Food Court'],
  'Sports Ground': ['Canteen & Food Court', 'Hostels', 'Bus Bay / Main Gate'],
  'Bus Bay / Main Gate': ['Admin Block', 'Main Block', 'Sports Ground'],
  Hostels: ['Canteen & Food Court', 'Sports Ground']
};
