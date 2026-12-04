// Examens (données mock). passingScore en % ; durationMinutes = durée de l'examen officiel.
export const exams = [
  // Microsoft
  { code: 'AZ-900', vendorId: 'microsoft', family: 'Azure', title: 'Microsoft Azure Fundamentals', durationMinutes: 45, passingScore: 70, updatedAt: '2026-11-28', popular: true },
  { code: 'AI-900', vendorId: 'microsoft', family: 'Azure', title: 'Microsoft Azure AI Fundamentals', durationMinutes: 45, passingScore: 70, updatedAt: '2026-11-20', popular: true },
  { code: 'AZ-104', vendorId: 'microsoft', family: 'Azure', title: 'Microsoft Azure Administrator', durationMinutes: 100, passingScore: 70, updatedAt: '2026-11-25', popular: true },
  { code: 'AZ-204', vendorId: 'microsoft', family: 'Azure', title: 'Developing Solutions for Microsoft Azure', durationMinutes: 100, passingScore: 70, updatedAt: '2026-10-30' },
  { code: 'AZ-305', vendorId: 'microsoft', family: 'Azure', title: 'Designing Microsoft Azure Infrastructure Solutions', durationMinutes: 100, passingScore: 70, updatedAt: '2026-10-12' },
  { code: 'PL-300', vendorId: 'microsoft', family: 'Power Platform', title: 'Microsoft Power BI Data Analyst', durationMinutes: 100, passingScore: 70, updatedAt: '2026-11-18', popular: true },
  { code: 'MS-900', vendorId: 'microsoft', family: 'Microsoft 365', title: 'Microsoft 365 Fundamentals', durationMinutes: 45, passingScore: 70, updatedAt: '2026-09-22' },

  // AWS
  { code: 'CLF-C02', vendorId: 'amazon', family: 'Foundational', title: 'AWS Certified Cloud Practitioner', durationMinutes: 90, passingScore: 70, updatedAt: '2026-11-27', popular: true },
  { code: 'SAA-C03', vendorId: 'amazon', family: 'Associate', title: 'AWS Certified Solutions Architect – Associate', durationMinutes: 130, passingScore: 72, updatedAt: '2026-11-21', popular: true },
  { code: 'DVA-C02', vendorId: 'amazon', family: 'Associate', title: 'AWS Certified Developer – Associate', durationMinutes: 130, passingScore: 72, updatedAt: '2026-10-05' },

  // Cisco
  { code: '200-301', vendorId: 'cisco', family: 'CCNA', title: 'Implementing and Administering Cisco Solutions (CCNA)', durationMinutes: 120, passingScore: 75, updatedAt: '2026-11-26', popular: true },
  { code: '350-401', vendorId: 'cisco', family: 'CCNP Enterprise', title: 'Implementing Cisco Enterprise Network Core Technologies (ENCOR)', durationMinutes: 120, passingScore: 75, updatedAt: '2026-10-19' },

  // CompTIA
  { code: '220-1101', vendorId: 'comptia', family: 'A+', title: 'CompTIA A+ Core 1', durationMinutes: 90, passingScore: 75, updatedAt: '2026-11-15' },
  { code: '220-1102', vendorId: 'comptia', family: 'A+', title: 'CompTIA A+ Core 2', durationMinutes: 90, passingScore: 78, updatedAt: '2026-10-08' },
  { code: 'N10-009', vendorId: 'comptia', family: 'Network+', title: 'CompTIA Network+', durationMinutes: 90, passingScore: 80, updatedAt: '2026-11-10' },
  { code: 'SY0-701', vendorId: 'comptia', family: 'Security+', title: 'CompTIA Security+', durationMinutes: 90, passingScore: 83, updatedAt: '2026-11-29', popular: true },

  // Google
  { code: 'CDL', vendorId: 'google', family: 'Foundational', title: 'Google Cloud Digital Leader', durationMinutes: 90, passingScore: 70, updatedAt: '2026-11-12' },
  { code: 'ACE', vendorId: 'google', family: 'Associate', title: 'Google Associate Cloud Engineer', durationMinutes: 120, passingScore: 70, updatedAt: '2026-10-25' },
  { code: 'PCA', vendorId: 'google', family: 'Professional', title: 'Google Professional Cloud Architect', durationMinutes: 120, passingScore: 70, updatedAt: '2026-09-30' },

  // Oracle
  { code: '1Z0-829', vendorId: 'oracle', family: 'Java', title: 'Java SE 17 Developer', durationMinutes: 90, passingScore: 68, updatedAt: '2026-11-22', popular: true },
  { code: '1Z0-1122', vendorId: 'oracle', family: 'Oracle Cloud', title: 'OCI AI Foundations Associate', durationMinutes: 60, passingScore: 65, updatedAt: '2026-11-19' },
  { code: '1Z0-1085', vendorId: 'oracle', family: 'Oracle Cloud', title: 'OCI Foundations Associate', durationMinutes: 60, passingScore: 65, updatedAt: '2026-09-14' },
]
