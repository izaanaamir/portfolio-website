// Particle architectures, one per role. Coordinates are scene units (about 5.5 wide, 4.5 tall).
// kind: sphere = a service, ring = a message bus, pods = a Kubernetes cluster, dot = a small worker.

export type ArchNode = { id: string; label?: string; at?: 'above' | 'below'; x: number; y: number; z?: number; r: number; kind: 'sphere' | 'ring' | 'pods' | 'dot' };
export type Arch = { id: string; nodes: ArchNode[]; edges: [string, string][] };

export const archs: Arch[] = [
  {
    id: 'dexter-health',
    nodes: [
      { id: 'app', label: 'Mobile apps', x: -2.6, y: 1.1, r: 0.26, kind: 'sphere' },
      { id: 'prov', label: 'External providers', x: -2.6, y: -1.1, r: 0.26, kind: 'sphere' },
      { id: 'api', label: 'Python API', x: -1.25, y: 0, r: 0.32, kind: 'sphere' },
      { id: 'topic', label: 'Pub/Sub', x: 0.25, y: 0, z: 0.2, r: 0.55, kind: 'ring' },
      { id: 's1', label: 'validate', x: 1.55, y: 1.3, r: 0.2, kind: 'sphere' },
      { id: 's2', label: 'enrich', x: 1.75, y: 0, r: 0.2, kind: 'sphere' },
      { id: 's3', label: 'store', x: 1.55, y: -1.3, r: 0.2, kind: 'sphere' },
      { id: 'ml', label: 'ML systems', x: 3.0, y: 0.45, r: 0.3, kind: 'sphere' },
      { id: 'db', label: 'Firebase', x: 3.0, y: -1.3, r: 0.3, kind: 'sphere' },
    ],
    edges: [['app', 'api'], ['prov', 'api'], ['api', 'topic'], ['topic', 's1'], ['topic', 's2'], ['topic', 's3'], ['s2', 'ml'], ['s3', 'db'], ['s1', 'ml']],
  },
  {
    id: 'spike',
    nodes: [
      { id: 'w1', label: 'Wearable providers', at: 'above', x: -2.45, y: 1.5, r: 0.13, kind: 'dot' },
      { id: 'w2', x: -2.45, y: 0.5, r: 0.13, kind: 'dot' },
      { id: 'w3', x: -2.45, y: -0.5, r: 0.13, kind: 'dot' },
      { id: 'w4', x: -2.45, y: -1.5, r: 0.13, kind: 'dot' },
      { id: 'gw', label: 'Webhooks + REST', x: -1.2, y: 0, r: 0.3, kind: 'sphere' },
      { id: 'eks', label: 'FastAPI on EKS', x: 0.25, y: 0, r: 0.7, kind: 'pods' },
      { id: 'ci', label: 'GitLab CI + Terraform', x: 0.25, y: -1.85, r: 0.22, kind: 'sphere' },
      { id: 'glue', label: 'ETL on AWS Glue', x: 1.85, y: 0.35, r: 0.3, kind: 'sphere' },
      { id: 'data', label: 'Unified health data', x: 3.0, y: -0.35, r: 0.34, kind: 'sphere' },
    ],
    edges: [['w1', 'gw'], ['w2', 'gw'], ['w3', 'gw'], ['w4', 'gw'], ['gw', 'eks'], ['ci', 'eks'], ['eks', 'glue'], ['glue', 'data']],
  },
  {
    id: 'spiky',
    nodes: [
      { id: 'up', label: 'Call recordings', at: 'above', x: -2.55, y: 0, r: 0.3, kind: 'sphere' },
      { id: 'amp', label: 'AWS Amplify', x: -1.3, y: 0, r: 0.3, kind: 'sphere' },
      { id: 'l1', label: 'Lambda, scaling out', at: 'above', x: 0.3, y: 1.6, r: 0.12, kind: 'dot' },
      { id: 'l2', x: 0.3, y: 0.8, r: 0.12, kind: 'dot' },
      { id: 'l3', x: 0.3, y: 0, r: 0.12, kind: 'dot' },
      { id: 'l4', x: 0.3, y: -0.8, r: 0.12, kind: 'dot' },
      { id: 'l5', x: 0.3, y: -1.6, r: 0.12, kind: 'dot' },
      { id: 'res', label: 'AI analysis', x: 1.9, y: 0, r: 0.34, kind: 'sphere' },
      { id: 'dash', label: 'Engineering dashboards', x: 3.05, y: -1.4, r: 0.24, kind: 'sphere' },
      { id: 'jira', label: 'Jira + GitHub APIs', at: 'above', x: 3.05, y: 1.3, r: 0.2, kind: 'sphere' },
    ],
    edges: [['up', 'amp'], ['amp', 'l1'], ['amp', 'l2'], ['amp', 'l3'], ['amp', 'l4'], ['amp', 'l5'], ['l1', 'res'], ['l2', 'res'], ['l3', 'res'], ['l4', 'res'], ['l5', 'res'], ['jira', 'dash']],
  },
];
