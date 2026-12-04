// Certifications (données mock). Level : FUNDAMENTALS | ASSOCIATE | PROFESSIONAL | EXPERT
export const certifications = [
  // Microsoft
  { id: 'azure-fundamentals', vendorId: 'microsoft', name: 'Azure Fundamentals', level: 'FUNDAMENTALS', examCodes: ['AZ-900'], description: 'Concepts cloud, services Azure, sécurité, gouvernance et tarification.' },
  { id: 'azure-ai-fundamentals', vendorId: 'microsoft', name: 'Azure AI Fundamentals', level: 'FUNDAMENTALS', examCodes: ['AI-900'], description: 'Notions de machine learning, vision, langage naturel et IA générative sur Azure.' },
  { id: 'azure-administrator', vendorId: 'microsoft', name: 'Azure Administrator Associate', level: 'ASSOCIATE', examCodes: ['AZ-104'], description: 'Gestion des identités, du stockage, du calcul et des réseaux virtuels Azure.' },
  { id: 'azure-developer', vendorId: 'microsoft', name: 'Azure Developer Associate', level: 'ASSOCIATE', examCodes: ['AZ-204'], description: 'Conception et déploiement de solutions cloud sur Azure.' },
  { id: 'azure-architect', vendorId: 'microsoft', name: 'Azure Solutions Architect Expert', level: 'EXPERT', examCodes: ['AZ-104', 'AZ-305'], description: "Conception d'infrastructures, de données et de solutions de continuité sur Azure." },
  { id: 'power-bi-analyst', vendorId: 'microsoft', name: 'Power BI Data Analyst Associate', level: 'ASSOCIATE', examCodes: ['PL-300'], description: 'Préparation, modélisation et visualisation des données avec Power BI.' },
  { id: 'm365-fundamentals', vendorId: 'microsoft', name: 'Microsoft 365 Fundamentals', level: 'FUNDAMENTALS', examCodes: ['MS-900'], description: 'Services Microsoft 365, sécurité, conformité et licences.' },

  // AWS
  { id: 'aws-cloud-practitioner', vendorId: 'amazon', name: 'AWS Certified Cloud Practitioner', level: 'FUNDAMENTALS', examCodes: ['CLF-C02'], description: 'Valeur du cloud AWS, services principaux, sécurité et facturation.' },
  { id: 'aws-solutions-architect', vendorId: 'amazon', name: 'AWS Solutions Architect – Associate', level: 'ASSOCIATE', examCodes: ['SAA-C03'], description: "Conception d'architectures résilientes, performantes, sécurisées et économiques." },
  { id: 'aws-developer', vendorId: 'amazon', name: 'AWS Developer – Associate', level: 'ASSOCIATE', examCodes: ['DVA-C02'], description: 'Développement, déploiement et débogage d’applications sur AWS.' },

  // Cisco
  { id: 'ccna', vendorId: 'cisco', name: 'CCNA', level: 'ASSOCIATE', examCodes: ['200-301'], description: 'Fondamentaux réseau, accès, connectivité IP, services IP, sécurité et automatisation.' },
  { id: 'ccnp-enterprise', vendorId: 'cisco', name: 'CCNP Enterprise', level: 'PROFESSIONAL', examCodes: ['350-401'], description: 'Technologies réseau d’entreprise : architecture, virtualisation, assurance et sécurité.' },

  // CompTIA
  { id: 'comptia-a-plus', vendorId: 'comptia', name: 'CompTIA A+', level: 'FUNDAMENTALS', examCodes: ['220-1101', '220-1102'], description: 'Matériel, systèmes d’exploitation, dépannage et support utilisateur.' },
  { id: 'comptia-network-plus', vendorId: 'comptia', name: 'CompTIA Network+', level: 'ASSOCIATE', examCodes: ['N10-009'], description: 'Conception, configuration et dépannage des réseaux filaires et sans fil.' },
  { id: 'comptia-security-plus', vendorId: 'comptia', name: 'CompTIA Security+', level: 'ASSOCIATE', examCodes: ['SY0-701'], description: 'Menaces, architecture de sécurité, opérations et gestion des risques.' },

  // Google
  { id: 'gcp-digital-leader', vendorId: 'google', name: 'Cloud Digital Leader', level: 'FUNDAMENTALS', examCodes: ['CDL'], description: 'Transformation numérique avec Google Cloud, données, IA et sécurité.' },
  { id: 'gcp-ace', vendorId: 'google', name: 'Associate Cloud Engineer', level: 'ASSOCIATE', examCodes: ['ACE'], description: 'Déploiement, supervision et gestion de solutions Google Cloud.' },
  { id: 'gcp-pca', vendorId: 'google', name: 'Professional Cloud Architect', level: 'PROFESSIONAL', examCodes: ['PCA'], description: 'Conception d’architectures cloud sécurisées et évolutives.' },

  // Oracle
  { id: 'java-se-17', vendorId: 'oracle', name: 'Java SE 17 Developer (OCP)', level: 'PROFESSIONAL', examCodes: ['1Z0-829'], description: 'Langage Java 17 : POO, collections, streams, concurrence, modules.' },
  { id: 'oci-ai-foundations', vendorId: 'oracle', name: 'OCI AI Foundations Associate', level: 'FUNDAMENTALS', examCodes: ['1Z0-1122'], description: 'IA, machine learning, deep learning et IA générative sur Oracle Cloud.' },
  { id: 'oci-foundations', vendorId: 'oracle', name: 'OCI Foundations Associate', level: 'FUNDAMENTALS', examCodes: ['1Z0-1085'], description: 'Concepts de base d’Oracle Cloud Infrastructure.' },
]

export const levelLabels = {
  FUNDAMENTALS: 'Fondamental',
  ASSOCIATE: 'Associé',
  PROFESSIONAL: 'Professionnel',
  EXPERT: 'Expert',
}
