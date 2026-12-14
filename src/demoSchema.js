import { buildSchema, graphql } from "graphql";

const DEMO_SDL = /* GraphQL */ `
  """Service deployment lifecycle status."""
  enum ServiceStatus {
    RUNNING
    DEPLOYING
    PAUSED
  }

  """A deployed edge application service."""
  type Service {
    id: ID!
    name: String!
    region: String!
    status: ServiceStatus!
    version: String!
    endpoints: [String!]!
    metrics: ServiceMetrics!
  }

  """Aggregated runtime telemetry for a service."""
  type ServiceMetrics {
    requestsPerMinute: Int!
    p95LatencyMs: Float!
    cacheHitRatio: Float!
  }

  """Input payload to register a new demo service."""
  input CreateServiceInput {
    name: String!
    region: String = "global"
    version: String = "1.0.0"
  }

  type Query {
    """List all services, optionally filtered by status."""
    services(status: ServiceStatus): [Service!]!
    """Fetch a single service by ID."""
    service(id: ID!): Service
    """Inspect server metadata."""
    serverInfo: String!
  }

  type Mutation {
    """Register a new service in the in-memory sandbox."""
    createService(input: CreateServiceInput!): Service!
    """Toggle a service between RUNNING and PAUSED."""
    toggleServiceStatus(id: ID!): Service
  }
`;

const demoSchema = buildSchema(DEMO_SDL);

const demoServices = [
  {
    id: "svc-edge-gateway",
    name: "edge-gateway",
    region: "global",
    status: "RUNNING",
    version: "2.4.1",
    endpoints: ["https://gateway.example.invalid/graphql"],
    metrics: { requestsPerMinute: 4820, p95LatencyMs: 11.4, cacheHitRatio: 0.94 },
  },
  {
    id: "svc-static-assets",
    name: "static-assets",
    region: "nrt",
    status: "RUNNING",
    version: "1.0.0",
    endpoints: ["https://assets.example.invalid/"],
    metrics: { requestsPerMinute: 12940, p95LatencyMs: 4.2, cacheHitRatio: 0.99 },
  },
  {
    id: "svc-search-index",
    name: "search-index",
    region: "fra",
    status: "PAUSED",
    version: "0.9.3",
    endpoints: ["https://search.example.invalid/query"],
    metrics: { requestsPerMinute: 310, p95LatencyMs: 28.7, cacheHitRatio: 0.72 },
  },
];

const rootValue = {
  services: ({ status }) =>
    status ? demoServices.filter((s) => s.status === status) : demoServices,
  service: ({ id }) => demoServices.find((s) => s.id === id) || null,
  serverInfo: () => "GraphiQL Offline Sandbox (in-browser GraphQL.js executor)",
  createService: ({ input }) => {
    const created = {
      id: `svc-${Date.now().toString(36)}`,
      name: input.name,
      region: input.region || "global",
      status: "RUNNING",
      version: input.version || "1.0.0",
      endpoints: [`https://${input.name}.example.invalid/`],
      metrics: { requestsPerMinute: 1, p95LatencyMs: 3.1, cacheHitRatio: 1.0 },
    };
    demoServices.push(created);
    return created;
  },
  toggleServiceStatus: ({ id }) => {
    const svc = demoServices.find((s) => s.id === id);
    if (!svc) return null;
    svc.status = svc.status === "RUNNING" ? "PAUSED" : "RUNNING";
    return svc;
  },
};

export const DEFAULT_DEMO_QUERY = `# Welcome to GraphiQL!
# You are connected to the built-in Offline Demo Schema.
# Enter any live GraphQL URL in the top bar to query an external API.

query InspectServices($status: ServiceStatus) {
  serverInfo
  services(status: $status) {
    id
    name
    region
    status
    version
    metrics {
      requestsPerMinute
      p95LatencyMs
      cacheHitRatio
    }
  }
}
`;

export const DEFAULT_DEMO_VARIABLES = `{
  "status": "RUNNING"
}`;

export async function executeOfflineDemo(graphQLParams) {
  return graphql({
    schema: demoSchema,
    source: graphQLParams.query,
    rootValue,
    variableValues: graphQLParams.variables,
    operationName: graphQLParams.operationName,
  });
}
