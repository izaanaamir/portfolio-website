// All site content lives here. Edit this file to update the site.

export const person = {
  name: 'Izaan Aamir',
  role: 'Software Engineer',
  location: 'Munich, Germany',
  email: 'izaanleon@gmail.com',
  url: 'https://izaanaamir.com',
  github: 'https://github.com/izaanaamir',
  linkedin: 'https://www.linkedin.com/in/izaanaamir/',
  cv: '/izaan-aamir-cv.pdf',
  intro: 'I design distributed backends that keep working at scale: event-driven services, data pipelines and the cloud underneath them.',
  description:
    'Izaan Aamir is a software engineer in Munich building event-driven backends, data pipelines and cloud infrastructure with Python, GCP, AWS and Kubernetes.',
};

export const metrics = [
  { value: '10M+', label: 'transactions a week through pipelines I lead' },
  { value: '60%+', label: 'fewer database queries after my redesign' },
  { value: '4+ yrs', label: 'building production backends' },
  { value: 'AWS + GCP', label: 'both clouds, in production' },
];

// Colours used for each organisation across the whole site.
export const orgs = {
  dexter: { name: 'Dexter Health', color: 'var(--dexter)' },
  spike: { name: 'Spike Technologies', color: 'var(--spike)' },
  spiky: { name: 'Spiky.ai', color: 'var(--spiky)' },
  side: { name: 'Side projects', color: 'var(--side)' },
  edu: { name: 'Education', color: 'var(--edu)' },
} as const;
export type OrgKey = keyof typeof orgs;

export type Step = { label: string; detail?: string };

export type Span = {
  id: string;
  op: string;            // span name, shown like a trace operation
  org: OrgKey;
  title: string;
  where: string;
  start: string;         // YYYY-MM
  end: string | null;    // null = ongoing
  place: string;
  summary: string;
  impact?: string[];
  problem?: string;
  approach?: string;
  outcome?: string;
  flow?: Step[];
  stack: string[];
};

export const spans: Span[] = [
  {
    id: 'dexter-health',
    op: 'dexter_health.backend',
    org: 'dexter',
    title: 'Backend Engineer',
    where: 'Dexter Health',
    start: '2024-08',
    end: null,
    place: 'Germany, hybrid',
    summary: 'I lead backend development for the data pipelines that connect our mobile apps, machine-learning systems and external providers.',
    impact: [
      'Lead backend for pipelines processing **10M+ transactions a week** between mobile apps, ML systems and external providers.',
      'Cut database query volume by **more than 60%** with caching, async I/O and GraphQL, lowering operating costs.',
      'Re-architected a database-trigger workflow into an **event-driven system on GCP Pub/Sub**, isolating failures and improving reliability.',
    ],
    problem: 'Processing was kicked off by database triggers, so business logic was tied to the data layer. A slow or failing step could hold up everything behind it, and retrying safely was hard.',
    approach: 'I redesigned the workflow around GCP Pub/Sub. Writes now publish events, and independent subscribers validate, enrich and store them with retries. I added caching, async requests and GraphQL to cut redundant reads, Pydantic validation at every boundary, and consistent logging across five log formats.',
    outcome: 'Processing is decoupled from storage, failures stay contained to one subscriber, and query volume dropped by more than 60%, which lowered running costs.',
    flow: [
      { label: 'Mobile clients' },
      { label: 'Python API', detail: 'Pydantic validation' },
      { label: 'Pub/Sub', detail: 'events topic' },
      { label: 'Subscribers', detail: 'validate, enrich, store' },
      { label: 'Firebase + ML', detail: 'and external providers' },
    ],
    stack: ['Python', 'GCP', 'Pub/Sub', 'Firebase', 'GraphQL', 'Pydantic'],
  },
  {
    id: 'tum',
    op: 'tum.msc',
    org: 'edu',
    title: 'MSc Computer Engineering',
    where: 'Technical University of Munich',
    start: '2025-10',
    end: null,
    place: 'Munich',
    summary: 'Master’s degree in Computer Engineering, alongside full-time work.',
    stack: ['Computer Engineering'],
  },
  {
    id: 'spike',
    op: 'spike.backend',
    org: 'spike',
    title: 'Backend Engineer',
    where: 'Spike Technologies',
    start: '2023-02',
    end: '2024-08',
    place: 'California, remote',
    summary: 'Spike gives health apps one API for wearable data. I built the services that talk to the wearable providers.',
    impact: [
      'Built **FastAPI microservices on Kubernetes (AWS EKS)** that integrate wearable data providers through REST APIs and webhooks.',
      'Developed **ETL pipelines** with Pydantic schema validation, orchestrated by AWS Glue.',
      'Automated delivery of services and Lambda functions with **GitLab CI/CD and Terraform** infrastructure as code.',
    ],
    problem: 'Every wearable provider has its own API, auth flow and webhook format, and data arrives in bursts. The platform needed to take all of it in reliably and turn it into one clean schema.',
    approach: 'I built FastAPI microservices on EKS to handle provider APIs and webhooks, and ETL pipelines that validate with Pydantic and are orchestrated by AWS Glue. Services and Lambda functions ship through GitLab CI/CD, with infrastructure defined in Terraform.',
    outcome: 'New providers plug into a shared ingestion path, and every service and its infrastructure is deployed the same reviewable, repeatable way.',
    flow: [
      { label: 'Wearable providers' },
      { label: 'Webhooks + REST' },
      { label: 'FastAPI services', detail: 'on EKS' },
      { label: 'ETL', detail: 'Pydantic + AWS Glue' },
      { label: 'Unified data' },
    ],
    stack: ['FastAPI', 'Kubernetes', 'AWS EKS', 'Lambda', 'Glue', 'Terraform', 'GitLab CI'],
  },
  {
    id: 'spiky',
    op: 'spiky_ai.backend',
    org: 'spiky',
    title: 'Junior Backend Engineer',
    where: 'Spiky.ai',
    start: '2022-02',
    end: '2023-02',
    place: 'Boston, remote',
    summary: 'Spiky analyses sales and meeting calls with AI. I worked on the serverless backend that processes the recordings.',
    impact: [
      'Engineered a **serverless AWS architecture** (Amplify, Lambda) to process large volumes of audio and video.',
      'Built **engineering-metrics dashboards** from Jira and GitHub APIs to show where team time was going.',
      'Ran **CI/CD for serverless applications**, keeping releases fast with minimal downtime.',
    ],
    problem: 'Audio and video files are large and arrive unpredictably, so fixed servers were either idle or overloaded.',
    approach: 'I built a serverless architecture on AWS Amplify and Lambda that scales with incoming media, kept it shipping through CI/CD, and built internal dashboards from Jira and GitHub APIs.',
    outcome: 'Media processing scales with demand without servers to manage, and releases go out quickly with minimal downtime.',
    flow: [
      { label: 'Recording upload' },
      { label: 'AWS Amplify' },
      { label: 'Lambda', detail: 'audio + video processing' },
      { label: 'Analysis results' },
    ],
    stack: ['AWS Lambda', 'Amplify', 'Python', 'CI/CD', 'REST APIs'],
  },
  {
    id: 'bilkent',
    op: 'bilkent.bsc',
    org: 'edu',
    title: 'BSc Computer Engineering',
    where: 'Bilkent University',
    start: '2020-08',
    end: '2024-06',
    place: 'Ankara',
    summary: 'Bachelor’s degree in Computer Engineering. I started working as a backend engineer in my second year.',
    stack: ['Computer Engineering'],
  },
];

// Skills. `match` lists the words that count as this skill when a job description is pasted.
// `proof` says where it was used; leave it out when there is nothing specific to point to.
export type Skill = { name: string; word?: string; org?: OrgKey; proof?: string; match: string[] };
export const skillGroups: { group: string; skills: Skill[] }[] = [
  {
    group: 'Languages',
    skills: [
      { name: 'Python', org: 'dexter', proof: 'My main language. Production backends at Dexter Health, Spike and Spiky.ai.', match: ['python'] },
      { name: 'SQL', match: ['sql'] },
      { name: 'Java', match: ['java'] },
      { name: 'JavaScript', org: 'side', proof: 'Frontends for side projects, including the Next.js app in WePrep.', match: ['javascript', 'js'] },
    ],
  },
  {
    group: 'Backend',
    skills: [
      { name: 'FastAPI', org: 'spike', proof: 'Microservices on AWS EKS at Spike, and the Blaze Chat backend.', match: ['fastapi'] },
      { name: 'Django', match: ['django'] },
      { name: 'Pydantic', org: 'dexter', proof: 'Schema validation at every pipeline boundary at Dexter Health and Spike.', match: ['pydantic'] },
      { name: 'GraphQL', org: 'dexter', proof: 'Introduced at Dexter Health to cut redundant reads, part of a 60%+ query reduction.', match: ['graphql'] },
      { name: 'REST APIs', word: 'REST', org: 'spike', proof: 'Provider integrations and webhooks at Spike, service APIs at every company.', match: ['restful', 'rest apis?', 'api design', 'apis?'] },
      { name: 'WebSockets', org: 'side', proof: 'Real-time messaging in Blaze Chat.', match: ['websockets?', 'real-time', 'realtime'] },
    ],
  },
  {
    group: 'Architecture',
    skills: [
      { name: 'Event-driven systems', word: 'EVENTS', org: 'dexter', proof: 'Re-architected a trigger-based workflow into events on Pub/Sub at Dexter Health.', match: ['event-driven', 'event driven', 'event streaming', 'messaging', 'message queues?', 'message brokers?', 'asynchronous'] },
      { name: 'Microservices', org: 'spike', proof: 'FastAPI services on Kubernetes for wearable integrations at Spike.', match: ['microservices?', 'service-oriented', 'soa'] },
      { name: 'Distributed systems', word: 'DISTRIBUTED', org: 'dexter', proof: 'Pipelines moving 10M+ transactions a week across services, queues and providers.', match: ['distributed systems?', 'distributed', 'scalab\\w*', 'high availability', 'reliability'] },
      { name: 'Serverless', org: 'spiky', proof: 'Lambda and Amplify media processing at Spiky.ai; the WePrep backend.', match: ['serverless', 'faas'] },
      { name: 'Caching', org: 'dexter', proof: 'Caching and async requests at Dexter Health cut query volume by 60%+.', match: ['caching', 'cache', 'performance optimi[sz]ation'] },
    ],
  },
  {
    group: 'Cloud',
    skills: [
      { name: 'AWS', org: 'spike', proof: 'EKS, Lambda, Glue, Amplify, S3 and DynamoDB at Spike, Spiky.ai and in WePrep.', match: ['aws', 'amazon web services', 'lambda', 's3', 'ec2', 'eks', 'dynamodb'] },
      { name: 'GCP', org: 'dexter', proof: 'Pub/Sub and Firebase in production at Dexter Health.', match: ['gcp', 'google cloud'] },
      { name: 'Pub/Sub', word: 'PUB/SUB', org: 'dexter', proof: 'The backbone of the event-driven redesign at Dexter Health.', match: ['pub/?sub', 'publish/subscribe'] },
      { name: 'Firebase', org: 'dexter', proof: 'Firebase and Firestore in production at Dexter Health.', match: ['firebase', 'firestore'] },
    ],
  },
  {
    group: 'Infrastructure and delivery',
    skills: [
      { name: 'Kubernetes', org: 'spike', proof: 'Ran FastAPI microservices on AWS EKS at Spike Technologies.', match: ['kubernetes', 'k8s', 'eks', 'gke'] },
      { name: 'Docker', org: 'spike', proof: 'Containerised services for the Kubernetes deployments at Spike.', match: ['docker', 'containers?', 'containeri[sz]\\w*'] },
      { name: 'Terraform', org: 'spike', proof: 'Infrastructure as code for services and Lambda functions at Spike.', match: ['terraform', 'infrastructure as code', 'iac'] },
      { name: 'CI/CD', org: 'spike', proof: 'GitLab CI/CD at Spike; serverless release pipelines at Spiky.ai.', match: ['ci/?cd', 'continuous integration', 'continuous delivery', 'continuous deployment', 'gitlab', 'github actions'] },
      { name: 'Observability', word: 'LOGGING', org: 'dexter', proof: 'Unified logging across five log formats at Dexter Health.', match: ['observability', 'logging', 'monitoring'] },
    ],
  },
  {
    group: 'Data',
    skills: [
      { name: 'Data pipelines', word: 'PIPELINES', org: 'dexter', proof: '10M+ transactions a week at Dexter Health; Pydantic and Glue ETL at Spike.', match: ['data pipelines?', 'etl', 'elt', 'data engineering'] },
      { name: 'PostgreSQL', word: 'POSTGRES', match: ['postgres(ql)?'] },
      { name: 'MongoDB', match: ['mongo(db)?', 'nosql'] },
      { name: 'DynamoDB', org: 'side', proof: 'Storage for the serverless WePrep backend.', match: ['dynamodb'] },
    ],
  },
  {
    group: 'Frontend',
    skills: [
      { name: 'React', match: ['react(\\.?js)?'] },
      { name: 'Next.js', word: 'NEXT.JS', org: 'side', proof: 'The WePrep frontend.', match: ['next\\.?js'] },
    ],
  },
];

// Common technologies that are not on the CV, so a pasted job description can say so honestly.
export const notYet: { name: string; match: string[] }[] = [
  { name: 'Go', match: ['golang', 'Go(?= |,|/|\\))'] }, { name: 'Rust', match: ['rust'] }, { name: 'Kafka', match: ['kafka'] },
  { name: 'Scala', match: ['scala'] }, { name: 'C++', match: ['c\\+\\+'] }, { name: 'C#/.NET', match: ['c#', '\\.net'] },
  { name: 'Ruby', match: ['ruby', 'rails'] }, { name: 'Spark', match: ['spark'] }, { name: 'Airflow', match: ['airflow'] },
  { name: 'Snowflake', match: ['snowflake'] }, { name: 'Azure', match: ['azure'] }, { name: 'Node.js', match: ['node\\.?js'] },
  { name: 'TypeScript', match: ['typescript'] }, { name: 'Redis', match: ['redis'] }, { name: 'Elasticsearch', match: ['elasticsearch', 'opensearch'] },
  { name: 'gRPC', match: ['grpc'] }, { name: 'Kotlin', match: ['kotlin'] }, { name: 'BigQuery', match: ['bigquery'] },
  { name: 'Helm', match: ['helm'] }, { name: 'Prometheus', match: ['prometheus'] }, { name: 'Grafana', match: ['grafana'] },
  { name: 'Datadog', match: ['datadog'] }, { name: 'Angular', match: ['angular'] }, { name: 'Vue', match: ['vue'] },
];

export const projects = [
  {
    name: 'Blaze Chat',
    text: 'Real-time messaging with accounts, conversations and live updates over WebSockets.',
    stack: ['FastAPI', 'SQLAlchemy', 'WebSockets'],
    url: 'https://github.com/izaanaamir/blaze-chat',
  },
  {
    name: 'CollabDoc',
    text: 'Collaborative document editing in real time, with authentication, sharing and notifications.',
    stack: ['Real-time sync', 'Auth', 'Notifications'],
    url: 'https://github.com/izaanaamir/collabdoc',
  },
  {
    name: 'WePrep',
    text: 'A video analysis platform with a Next.js frontend and a serverless AWS backend.',
    stack: ['Next.js', 'Lambda', 'DynamoDB', 'S3'],
    url: 'https://github.com/izaanaamir/weprep',
  },
  {
    name: 'Datavista',
    text: 'A real-time analytics dashboard that turns live data into charts and insights.',
    stack: ['Analytics', 'Dashboards', 'Real-time'],
    url: 'https://github.com/izaanaamir/datavista',
  },
];
