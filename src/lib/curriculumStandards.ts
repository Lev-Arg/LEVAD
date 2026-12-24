// Standard Education Levels and Curriculum Presets

export interface ClassStageOption {
  code: string;
  name: string;
  category: 'Early Childhood' | 'Primary' | 'Junior High';
  gradeLevel: number;
}

export const STANDARD_CLASS_STAGES: ClassStageOption[] = [
  // Early Childhood / Pre-School
  { code: 'DAYCARE', name: 'Daycare', category: 'Early Childhood', gradeLevel: -2 },
  { code: 'NURSERY_1', name: 'Nursery 1', category: 'Early Childhood', gradeLevel: -1 },
  { code: 'NURSERY_2', name: 'Nursery 2', category: 'Early Childhood', gradeLevel: 0 },
  { code: 'KG_1', name: 'Kindergarten 1 (KG 1)', category: 'Early Childhood', gradeLevel: 1 },
  { code: 'KG_2', name: 'Kindergarten 2 (KG 2)', category: 'Early Childhood', gradeLevel: 2 },

  // Primary School (Primary 1 - 6)
  { code: 'BS_1', name: 'Primary 1 (Basic 1)', category: 'Primary', gradeLevel: 3 },
  { code: 'BS_2', name: 'Primary 2 (Basic 2)', category: 'Primary', gradeLevel: 4 },
  { code: 'BS_3', name: 'Primary 3 (Basic 3)', category: 'Primary', gradeLevel: 5 },
  { code: 'BS_4', name: 'Primary 4 (Basic 4)', category: 'Primary', gradeLevel: 6 },
  { code: 'BS_5', name: 'Primary 5 (Basic 5)', category: 'Primary', gradeLevel: 7 },
  { code: 'BS_6', name: 'Primary 6 (Basic 6)', category: 'Primary', gradeLevel: 8 },

  // Junior High School (JHS 1 - 3)
  { code: 'JHS_1', name: 'JHS 1 (Basic 7)', category: 'Junior High', gradeLevel: 9 },
  { code: 'JHS_2', name: 'JHS 2 (Basic 8)', category: 'Junior High', gradeLevel: 10 },
  { code: 'JHS_3', name: 'JHS 3 (Basic 9)', category: 'Junior High', gradeLevel: 11 },
];

export interface StandardSubjectPreset {
  name: string;
  code: string;
  levelApplicability: string; // e.g. "Primary & JHS", "JHS", "All Levels"
}

export const STANDARD_CURRICULUM_SUBJECTS: StandardSubjectPreset[] = [
  { name: 'Mathematics', code: 'MATH', levelApplicability: 'All Levels' },
  { name: 'English Language', code: 'ENG', levelApplicability: 'All Levels' },
  { name: 'Integrated Science', code: 'SCI', levelApplicability: 'Primary & JHS' },
  { name: 'Religious and Moral Education (RME)', code: 'RME', levelApplicability: 'Primary & JHS' },
  { name: 'Basic Design and Technology (BDT)', code: 'BDT', levelApplicability: 'JHS' },
  { name: 'Home Economics', code: 'HECON', levelApplicability: 'Primary & JHS' },
  { name: 'Social Studies', code: 'SOC', levelApplicability: 'Primary & JHS' },
  { name: 'Information and Communications Technology (ICT)', code: 'ICT', levelApplicability: 'Primary & JHS' },
  { name: 'Ghanaian Language and Culture', code: 'GHLANG', levelApplicability: 'Primary & JHS' },
  { name: 'French Language', code: 'FRN', levelApplicability: 'Primary & JHS' },
];
