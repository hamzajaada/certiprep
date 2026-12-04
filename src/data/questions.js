// Banque de questions (données mock).
// q(texte, [choix], 'b' ou 'a,c' pour les bonnes réponses, explication)
// Le type SINGLE / MULTIPLE est déduit du nombre de bonnes réponses.

const letters = ['a', 'b', 'c', 'd', 'e', 'f']

// Petit hash stable du texte : sert à décaler l'ordre des choix pour que
// la bonne réponse ne soit pas toujours « A » (mélange déterministe).
function hash(str) {
  let h = 0
  for (const ch of str) h = (h * 31 + ch.charCodeAt(0)) >>> 0
  return h
}

function q(text, labels, correct, explanation) {
  const good = correct.split(',').map((s) => s.trim())
  const raw = labels.map((label, i) => ({ label, correct: good.includes(letters[i]) }))
  const shift = hash(text) % raw.length
  const rotated = [...raw.slice(shift), ...raw.slice(0, shift)]
  return {
    text,
    type: good.length > 1 ? 'MULTIPLE' : 'SINGLE',
    choices: rotated.map((c, i) => ({ id: letters[i], ...c })),
    explanation,
  }
}

function bank(code, list) {
  return list.map((item, i) => ({ id: `${code}-${i + 1}`, examCode: code, ...item }))
}

export const questionBank = {
  'AZ-900': bank('AZ-900', [
    q('Quel modèle de service cloud vous laisse gérer le système d’exploitation des machines virtuelles ?', ['IaaS', 'PaaS', 'SaaS', 'FaaS'], 'a', "En IaaS, le fournisseur gère le matériel physique ; le client reste responsable du système d'exploitation, des correctifs et des applications."),
    q('Quel service Azure permet de définir des règles imposant, par exemple, les régions autorisées pour les ressources ?', ['Azure Policy', 'Azure Monitor', 'Microsoft Defender for Cloud', 'Azure Advisor'], 'a', 'Azure Policy évalue et applique des règles de conformité sur les ressources, comme la restriction des emplacements.'),
    q('Quels avantages sont propres au cloud public ? (2 réponses)', ['Aucune dépense d’investissement initiale', 'Contrôle total du matériel physique', 'Élasticité selon la demande', 'Données toujours hébergées dans vos locaux'], 'a,c', "Le cloud public remplace les dépenses d'investissement (CapEx) par des dépenses d'exploitation (OpEx) et permet d'ajuster les ressources à la demande."),
    q('Qu’est-ce qu’une zone de disponibilité Azure ?', ['Un ou plusieurs centres de données physiquement séparés au sein d’une région', 'Une paire de régions dans le même pays', 'Un groupe de ressources partagé', 'Un réseau virtuel isolé'], 'a', 'Une zone de disponibilité regroupe un ou plusieurs datacenters avec alimentation, refroidissement et réseau indépendants dans une même région.'),
    q('Quel outil estime le coût mensuel de services Azure avant leur déploiement ?', ['Calculatrice de prix Azure', 'Azure Cost Management', 'Calculatrice TCO', 'Azure Advisor'], 'a', 'La calculatrice de prix estime le coût de services précis. La calculatrice TCO compare un hébergement local avec Azure.'),
    q('Quel service fournit l’authentification unique (SSO) et l’authentification multifacteur ?', ['Microsoft Entra ID', 'Azure Key Vault', 'Azure Firewall', 'Azure DNS'], 'a', 'Microsoft Entra ID (ex-Azure AD) est le service d’identité qui gère SSO, MFA et accès conditionnel.'),
    q('Un verrou « ReadOnly » est appliqué à un groupe de ressources. Que se passe-t-il ?', ['Les ressources peuvent être lues mais ni modifiées ni supprimées', 'Les ressources sont supprimées après 30 jours', 'Seuls les propriétaires peuvent lire les ressources', 'Les ressources sont copiées dans une autre région'], 'a', 'Un verrou ReadOnly autorise la lecture et bloque toute modification ou suppression, même pour un propriétaire.'),
    q('Dans le modèle de responsabilité partagée, qui est toujours responsable des données et des comptes ?', ['Le client', 'Microsoft', 'Le fournisseur réseau', 'Les deux à parts égales'], 'a', 'Quel que soit le modèle (IaaS, PaaS, SaaS), le client reste responsable de ses données, de ses appareils et de ses identités.'),
  ]),

  'AI-900': bank('AI-900', [
    q('Prédire le prix d’une maison à partir de sa surface est un problème de…', ['Régression', 'Classification', 'Clustering', 'Détection d’anomalies'], 'a', 'La régression prédit une valeur numérique continue, comme un prix.'),
    q('Regrouper des clients selon leurs habitudes d’achat sans étiquettes préalables relève…', ['Du clustering', 'De la régression', 'De la classification', 'De la traduction'], 'a', 'Le clustering est un apprentissage non supervisé qui forme des groupes à partir de données non étiquetées.'),
    q('Quel service Azure extrait du texte d’une image ou d’un document scanné ?', ['Azure AI Vision (OCR)', 'Azure AI Translator', 'Azure Bot Service', 'Azure Machine Learning designer'], 'a', 'La fonction OCR d’Azure AI Vision lit le texte imprimé ou manuscrit dans les images.'),
    q('Quels principes font partie de l’IA responsable selon Microsoft ? (2 réponses)', ['Équité', 'Rentabilité', 'Transparence', 'Rapidité'], 'a,c', 'Les six principes sont : équité, fiabilité et sécurité, confidentialité, inclusion, transparence et responsabilité.'),
    q('Quel service permet d’utiliser des modèles GPT dans une application d’entreprise ?', ['Azure OpenAI Service', 'Azure AI Search', 'Azure Functions', 'Azure Data Factory'], 'a', 'Azure OpenAI Service donne accès aux modèles GPT avec la sécurité et la conformité d’Azure.'),
    q('Identifier la langue d’un texte est une tâche de…', ['Traitement du langage naturel', 'Vision par ordinateur', 'Régression', 'Reconnaissance vocale'], 'a', 'La détection de langue est une capacité d’analyse de texte, donc du traitement du langage naturel (NLP).'),
  ]),

  'AZ-104': bank('AZ-104', [
    q('Vous devez donner à un utilisateur le droit de gérer les machines virtuelles sans gérer leur accès. Quel rôle intégré attribuer ?', ['Virtual Machine Contributor', 'Owner', 'User Access Administrator', 'Reader'], 'a', 'Virtual Machine Contributor permet de gérer les VM mais pas les attributions de rôles.'),
    q('Quel niveau d’accès de stockage Blob convient à des données rarement lues et conservées au moins 180 jours ?', ['Archive', 'Hot', 'Cool', 'Premium'], 'a', 'Le niveau Archive a le coût de stockage le plus faible, avec une latence de réhydratation de plusieurs heures.'),
    q('Deux réseaux virtuels doivent communiquer via le réseau backbone Microsoft. Que configurez-vous ?', ['Peering de réseaux virtuels', 'VPN point à site', 'Azure Front Door', 'Un groupe de sécurité d’application'], 'a', 'Le VNet peering relie deux réseaux virtuels avec une faible latence sur le backbone Microsoft.'),
    q('Quel élément filtre le trafic entrant et sortant au niveau d’un sous-réseau ou d’une carte réseau ?', ['Groupe de sécurité réseau (NSG)', 'Table de routage', 'Azure DNS', 'Load Balancer'], 'a', 'Un NSG contient des règles de sécurité qui autorisent ou refusent le trafic selon l’adresse, le port et le protocole.'),
    q('Pour protéger des VM contre la panne d’un datacenter, vous les déployez… (2 réponses possibles)', ['Dans des zones de disponibilité différentes', 'Dans un groupe à haute disponibilité (availability set)', 'Dans le même domaine d’erreur', 'Sur un seul disque managé'], 'a,b', 'Les zones de disponibilité protègent contre la perte d’un datacenter ; les availability sets répartissent les VM sur plusieurs domaines d’erreur et de mise à jour.'),
    q('Quel outil collecte et interroge les journaux avec le langage KQL ?', ['Log Analytics workspace', 'Azure Blueprints', 'Azure Migrate', 'Storage Explorer'], 'a', 'Un espace de travail Log Analytics stocke les journaux, interrogés avec Kusto Query Language (KQL).'),
  ]),

  'PL-300': bank('PL-300', [
    q('Quel langage sert à créer des mesures calculées dans Power BI ?', ['DAX', 'M', 'SQL', 'Python'], 'a', 'DAX (Data Analysis Expressions) crée les mesures et colonnes calculées. M est utilisé dans Power Query.'),
    q('Dans quel outil nettoyez-vous et transformez-vous les données avant le chargement ?', ['Power Query', 'Vue Rapport', 'Power BI Service', 'Vue Modèle'], 'a', 'Power Query applique les étapes de transformation avant le chargement dans le modèle.'),
    q('Quel schéma de modélisation est recommandé pour les performances ?', ['Schéma en étoile', 'Table unique dénormalisée', 'Schéma en flocon systématique', 'Relations plusieurs-à-plusieurs partout'], 'a', 'Le schéma en étoile (une table de faits, des tables de dimensions) simplifie DAX et accélère les requêtes.'),
    q('Quelle fonctionnalité limite les lignes visibles selon l’utilisateur connecté ?', ['Sécurité au niveau des lignes (RLS)', 'Signets', 'Paramètres What-if', 'Info-bulles'], 'a', 'La RLS filtre les données selon des rôles définis avec des expressions DAX.'),
    q('Quel visuel montre la contribution de chaque étape entre une valeur de départ et une valeur finale ?', ['Graphique en cascade', 'Nuage de points', 'Carte', 'Jauge'], 'a', 'Le graphique en cascade montre les hausses et baisses successives qui expliquent un total.'),
  ]),

  'CLF-C02': bank('CLF-C02', [
    q('Quel service AWS fournit un stockage objet hautement durable ?', ['Amazon S3', 'Amazon EBS', 'Amazon EFS', 'AWS Storage Gateway'], 'a', 'Amazon S3 stocke des objets avec une durabilité de onze 9 (99,999999999 %).'),
    q('Selon le modèle de responsabilité partagée, qui gère la sécurité physique des datacenters ?', ['AWS', 'Le client', 'Le partenaire APN', 'Le fournisseur Internet'], 'a', 'AWS est responsable de la sécurité « du » cloud : installations physiques, matériel, réseau.'),
    q('Quel service permet de payer moins cher en s’engageant sur une consommation sur 1 ou 3 ans ?', ['Savings Plans', 'Instances Spot', 'AWS Free Tier', 'AWS Budgets'], 'a', 'Les Savings Plans et les instances réservées offrent une remise contre un engagement de 1 ou 3 ans.'),
    q('Quels services aident à surveiller et auditer un compte AWS ? (2 réponses)', ['AWS CloudTrail', 'Amazon CloudWatch', 'Amazon Route 53', 'AWS Snowball'], 'a,b', 'CloudTrail enregistre les appels API (audit) et CloudWatch collecte métriques, journaux et alarmes.'),
    q('Quel service permet de lancer du code sans gérer de serveurs ?', ['AWS Lambda', 'Amazon EC2', 'Amazon Lightsail', 'AWS Outposts'], 'a', 'Lambda exécute du code en réponse à des événements, facturé à l’exécution, sans serveur à gérer.'),
    q('Quel est le meilleur moyen de sécuriser le compte root ?', ['Activer la MFA et ne pas l’utiliser au quotidien', 'Partager ses identifiants avec l’équipe', 'Créer des clés d’accès pour lui', 'Désactiver CloudTrail'], 'a', 'Bonne pratique : MFA sur le root, pas de clés d’accès, et utilisation d’utilisateurs IAM ou IAM Identity Center au quotidien.'),
    q('Quel service AWS est un réseau de diffusion de contenu (CDN) ?', ['Amazon CloudFront', 'AWS Direct Connect', 'Elastic Load Balancing', 'Amazon VPC'], 'a', 'CloudFront met en cache le contenu dans des emplacements périphériques proches des utilisateurs.'),
    q('Quel outil donne des recommandations sur les coûts, la sécurité et la performance ?', ['AWS Trusted Advisor', 'AWS Artifact', 'AWS Config', 'Amazon Inspector'], 'a', 'Trusted Advisor analyse le compte et recommande des améliorations selon les bonnes pratiques AWS.'),
  ]),

  'SAA-C03': bank('SAA-C03', [
    q('Une base de données doit rester disponible si une zone de disponibilité tombe. Que choisir ?', ['Amazon RDS Multi-AZ', 'RDS avec réplica en lecture dans la même AZ', 'Instance EC2 avec base locale', 'Amazon S3'], 'a', 'RDS Multi-AZ maintient une instance de secours synchrone dans une autre AZ, avec basculement automatique.'),
    q('Des instances dans un sous-réseau privé doivent télécharger des mises à jour sur Internet. Quelle solution ?', ['Une passerelle NAT dans un sous-réseau public', 'Une Internet Gateway attachée au sous-réseau privé', 'Un VPC endpoint S3', 'Un peering VPC'], 'a', 'La passerelle NAT permet le trafic sortant vers Internet tout en bloquant les connexions entrantes.'),
    q('Quel service découple deux composants avec une file de messages ?', ['Amazon SQS', 'Amazon SNS', 'Amazon Kinesis Video', 'AWS Step Functions'], 'a', 'SQS est une file de messages managée qui découple producteurs et consommateurs.'),
    q('Quelles options réduisent la latence de lecture d’une base relationnelle très sollicitée ? (2 réponses)', ['Réplicas en lecture', 'Amazon ElastiCache', 'Réduire la taille de l’instance', 'Désactiver les sauvegardes'], 'a,b', 'Les réplicas en lecture répartissent les lectures ; ElastiCache met en cache les résultats fréquents.'),
    q('Quelle classe S3 convient à des données d’accès imprévisible ?', ['S3 Intelligent-Tiering', 'S3 Glacier Deep Archive', 'S3 One Zone-IA', 'S3 Standard uniquement'], 'a', 'Intelligent-Tiering déplace automatiquement les objets entre niveaux selon leur fréquence d’accès.'),
    q('Quel service répartit le trafic HTTP/HTTPS selon le chemin de l’URL ?', ['Application Load Balancer', 'Network Load Balancer', 'Gateway Load Balancer', 'Classic DNS'], 'a', 'L’ALB fonctionne en couche 7 et route selon l’hôte, le chemin ou les en-têtes.'),
  ]),

  '200-301': bank('200-301', [
    q('À quelle couche OSI fonctionne un commutateur (switch) classique ?', ['Couche 2 – Liaison de données', 'Couche 1 – Physique', 'Couche 3 – Réseau', 'Couche 4 – Transport'], 'a', 'Un switch de couche 2 commute les trames selon les adresses MAC.'),
    q('Combien d’adresses hôtes utilisables offre un réseau /26 ?', ['62', '64', '30', '126'], 'a', 'Un /26 laisse 6 bits hôtes : 2^6 = 64 adresses, moins réseau et broadcast = 62.'),
    q('Quel protocole de routage utilise l’algorithme de Dijkstra (SPF) ?', ['OSPF', 'RIP', 'EIGRP', 'BGP'], 'a', 'OSPF est un protocole à état de liens qui calcule les meilleurs chemins avec SPF.'),
    q('Quelle est la distance administrative par défaut d’OSPF ?', ['110', '90', '120', '1'], 'a', 'OSPF = 110, EIGRP interne = 90, RIP = 120, route statique = 1.'),
    q('Quel protocole empêche les boucles de couche 2 ?', ['Spanning Tree Protocol (STP)', 'HSRP', 'CDP', 'DHCP'], 'a', 'STP bloque des ports redondants pour obtenir une topologie sans boucle.'),
    q('Quelles affirmations décrivent un lien trunk 802.1Q ? (2 réponses)', ['Il transporte plusieurs VLAN', 'Il ajoute une étiquette (tag) aux trames', 'Il ne transporte qu’un seul VLAN', 'Il chiffre les trames'], 'a,b', 'Un trunk transporte plusieurs VLAN en ajoutant une étiquette 802.1Q, sauf pour le VLAN natif.'),
    q('Quelle commande affiche le résumé des interfaces et de leurs adresses IP sur un routeur Cisco ?', ['show ip interface brief', 'show running-config vlan', 'show mac address-table', 'show cdp neighbors'], 'a', '« show ip interface brief » liste interfaces, adresses IP et états.'),
    q('Quel type de NAT associe plusieurs adresses privées à une seule adresse publique grâce aux ports ?', ['PAT (NAT overload)', 'NAT statique', 'NAT dynamique sans surcharge', 'NAT64'], 'a', 'Le PAT différencie les sessions par numéro de port source.'),
  ]),

  'SY0-701': bank('SY0-701', [
    q('Un email imitant la banque d’un employé pour voler ses identifiants est une attaque de…', ['Phishing', 'DDoS', 'Injection SQL', 'Attaque par force brute'], 'a', 'Le phishing utilise l’ingénierie sociale pour obtenir des informations sensibles.'),
    q('Quel principe consiste à n’accorder que les droits strictement nécessaires ?', ['Moindre privilège', 'Défense en profondeur', 'Séparation des tâches', 'Non-répudiation'], 'a', 'Le moindre privilège limite les droits au strict nécessaire pour réduire la surface d’attaque.'),
    q('Quel algorithme est un chiffrement symétrique ?', ['AES', 'RSA', 'ECC', 'Diffie-Hellman'], 'a', 'AES utilise la même clé pour chiffrer et déchiffrer. RSA et ECC sont asymétriques.'),
    q('Quels éléments sont des facteurs d’authentification distincts ? (2 réponses)', ['Un mot de passe (ce que je sais)', 'Une empreinte digitale (ce que je suis)', 'Un deuxième mot de passe', 'Un code PIN et un mot de passe'], 'a,b', 'La MFA combine des catégories différentes : connaissance, possession, inhérence.'),
    q('Quel outil centralise et corrèle les journaux de sécurité pour détecter des incidents ?', ['SIEM', 'VPN', 'WAF', 'DLP'], 'a', 'Un SIEM agrège les journaux, les corrèle et déclenche des alertes.'),
    q('Quelle mesure garantit l’intégrité d’un fichier téléchargé ?', ['Comparer son empreinte (hash) SHA-256', 'Le compresser', 'Le chiffrer avec AES', 'Le renommer'], 'a', 'Une empreinte identique prouve que le fichier n’a pas été modifié.'),
    q('Quelle attaque insère du code malveillant dans une requête de base de données ?', ['Injection SQL', 'Cross-site request forgery', 'Usurpation ARP', 'Rainbow table'], 'a', 'L’injection SQL exploite des entrées non validées pour modifier une requête.'),
    q('Quel plan décrit comment reprendre les systèmes IT après un sinistre ?', ['Plan de reprise d’activité (DRP)', 'Politique d’usage acceptable', 'Accord de non-divulgation', 'Plan de formation'], 'a', 'Le DRP définit les procédures de restauration des systèmes, avec objectifs RTO et RPO.'),
  ]),

  'N10-009': bank('N10-009', [
    q('Quel port utilise HTTPS par défaut ?', ['443', '80', '22', '3389'], 'a', 'HTTPS utilise TCP 443 ; HTTP 80, SSH 22, RDP 3389.'),
    q('Quel protocole attribue automatiquement des adresses IP ?', ['DHCP', 'DNS', 'ARP', 'SNMP'], 'a', 'DHCP distribue adresse IP, masque, passerelle et serveurs DNS.'),
    q('Quel enregistrement DNS associe un nom à une adresse IPv6 ?', ['AAAA', 'A', 'MX', 'CNAME'], 'a', 'A = IPv4, AAAA = IPv6, MX = messagerie, CNAME = alias.'),
    q('Quelle topologie relie chaque appareil à un point central ?', ['Étoile', 'Bus', 'Anneau', 'Maillée'], 'a', 'En étoile, chaque appareil est relié à un switch ou hub central.'),
    q('Quelle norme Wi-Fi est appelée Wi-Fi 6 ?', ['802.11ax', '802.11ac', '802.11n', '802.11g'], 'a', '802.11ax = Wi-Fi 6 ; 802.11ac = Wi-Fi 5 ; 802.11n = Wi-Fi 4.'),
  ]),

  'CDL': bank('CDL', [
    q('Quel service Google Cloud est un entrepôt de données serverless pour l’analyse ?', ['BigQuery', 'Cloud SQL', 'Firestore', 'Cloud Storage'], 'a', 'BigQuery analyse des pétaoctets de données en SQL sans infrastructure à gérer.'),
    q('Quel service exécute des conteneurs sans gérer de cluster ?', ['Cloud Run', 'Compute Engine', 'Google Kubernetes Engine Standard', 'Bare Metal Solution'], 'a', 'Cloud Run exécute des conteneurs serverless avec mise à l’échelle automatique.'),
    q('Quel est le premier niveau de la hiérarchie des ressources Google Cloud ?', ['Organisation', 'Projet', 'Dossier', 'Ressource'], 'a', 'Hiérarchie : Organisation > Dossiers > Projets > Ressources.'),
    q('Quels sont des avantages de la modernisation vers le cloud ? (2 réponses)', ['Mise à l’échelle à la demande', 'Innovation plus rapide', 'Achat de serveurs plus fréquent', 'Plus de maintenance matérielle'], 'a,b', 'Le cloud apporte élasticité et rapidité de mise sur le marché, sans gestion de matériel.'),
    q('Quel service gère les identités et les autorisations sur Google Cloud ?', ['IAM', 'Cloud Armor', 'Cloud CDN', 'Pub/Sub'], 'a', 'Cloud IAM définit qui (identité) a quel rôle sur quelle ressource.'),
    q('Quel produit permet de créer des modèles de ML sans écrire de code avancé ?', ['Vertex AI AutoML', 'Cloud Functions', 'Dataflow', 'Cloud Spanner'], 'a', 'Vertex AI AutoML entraîne des modèles à partir de données étiquetées avec peu de code.'),
  ]),

  '1Z0-829': bank('1Z0-829', [
    q('Quel mot-clé Java 17 permet de restreindre les classes pouvant hériter d’une classe ?', ['sealed', 'final', 'static', 'record'], 'a', 'Une classe sealed liste ses sous-classes autorisées avec permits.'),
    q('Que produit ce code : var list = List.of(1, 2, 3); list.add(4); ?', ['UnsupportedOperationException à l’exécution', 'Erreur de compilation', 'La liste [1, 2, 3, 4]', 'NullPointerException'], 'a', 'List.of() crée une liste immuable ; add() lève UnsupportedOperationException.'),
    q('Quelles affirmations sur un record sont vraies ? (2 réponses)', ['Ses champs sont implicitement final', 'equals() et hashCode() sont générés', 'Il peut étendre une autre classe', 'Il ne peut pas avoir de méthode'], 'a,b', 'Un record est implicitement final, ses composants sont final, et il génère accesseurs, equals, hashCode et toString. Il ne peut pas étendre de classe.'),
    q('Quelle opération de Stream est terminale ?', ['collect()', 'map()', 'filter()', 'sorted()'], 'a', 'collect, forEach, reduce, count sont terminales ; map, filter, sorted sont intermédiaires.'),
    q('Quelle interface fonctionnelle prend un T et renvoie un boolean ?', ['Predicate<T>', 'Supplier<T>', 'Consumer<T>', 'Function<T, R>'], 'a', 'Predicate<T>.test(T) renvoie un boolean.'),
    q('Quel est le résultat de : String s = "java"; s.toUpperCase(); System.out.println(s); ?', ['java', 'JAVA', 'Erreur de compilation', 'null'], 'a', 'String est immuable ; le résultat de toUpperCase() n’est pas réaffecté.'),
  ]),

  '220-1101': bank('220-1101', [
    q('Quel type de mémoire est volatile ?', ['RAM', 'SSD', 'ROM', 'HDD'], 'a', 'La RAM perd son contenu à la coupure de courant.'),
    q('Quel connecteur transmet à la fois vidéo et audio numériques ?', ['HDMI', 'VGA', 'DVI-A', 'RJ-11'], 'a', 'HDMI transporte vidéo et audio numériques ; VGA est analogique et vidéo seule.'),
    q('Quel niveau RAID offre la mise en miroir sans parité ?', ['RAID 1', 'RAID 0', 'RAID 5', 'RAID 6'], 'a', 'RAID 1 duplique les données sur deux disques.'),
    q('Une imprimante laser produit des pages qui bavent. Quel composant est en cause ?', ['L’unité de fusion (fuser)', 'Le tambour', 'Le bac papier', 'Le câble USB'], 'a', 'Le fuser chauffe et fixe le toner ; s’il est défaillant, le toner n’adhère pas.'),
    q('Quel port utilise RDP ?', ['3389', '443', '25', '110'], 'a', 'Remote Desktop Protocol utilise TCP 3389.'),
  ]),
}

export function getQuestionsByExam(code) {
  return questionBank[code] ?? []
}
