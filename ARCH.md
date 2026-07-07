# Vastra Ecommerce AWS Production Architecture

This document defines the target production architecture for the Vastra full-stack ecommerce platform using AWS services. The goal is to move from a local/full-stack project into a scalable, observable, secure, and maintainable production system.

## Goals

- Run the customer storefront, admin dashboard, backend API, and background workers on a production-ready AWS stack.
- Keep the backend stateless so API tasks can scale horizontally.
- Use PostgreSQL as the system of record.
- Handle checkout, inventory, payments, refunds, returns, and notifications safely under retries and concurrency.
- Scale reads through CDN, cache, and read replicas.
- Scale writes through idempotent transactions, queues, and workers.
- Keep secrets, logs, metrics, and deployment history managed.

## High-Level Architecture

```mermaid
flowchart TB
  subgraph Clients
    Web[Customer React App]
    Admin[Admin Dashboard]
  end

  subgraph Edge["AWS Edge"]
    Route53[Route 53 DNS]
    CloudFront[CloudFront CDN]
    WAF[AWS WAF]
    ACM[ACM TLS Certificates]
  end

  subgraph Network["VPC"]
    ALB[Application Load Balancer]

    subgraph PublicSubnets["Public Subnets"]
      NAT[NAT Gateway]
    end

    subgraph PrivateAppSubnets["Private App Subnets"]
      API[ECS Fargate API Service]
      Worker[ECS Fargate Worker Service]
      VPCEndpoints[VPC Endpoints]
    end

    subgraph PrivateDataSubnets["Private Data Subnets"]
      RDS[(Aurora/RDS PostgreSQL)]
      Redis[(ElastiCache Redis)]
    end
  end

  subgraph Storage
    S3Static[(S3 Static Frontend)]
    S3Media[(S3 Product Media)]
  end

  subgraph Async["Events and Jobs"]
    SQS[SQS Queues]
    EventBridge[EventBridge Scheduler/Event Bus]
  end

  subgraph External
    Razorpay[Razorpay Payments]
    SES[Amazon SES]
  end

  subgraph Ops["Security and Observability"]
    Secrets[Secrets Manager]
    CloudWatch[CloudWatch Logs/Metrics/Alarms]
    XRay[AWS X-Ray]
    ECR[ECR Images]
  end

  Web --> Route53
  Admin --> Route53
  Route53 --> CloudFront
  CloudFront --> WAF
  WAF --> ALB
  CloudFront --> S3Static
  CloudFront --> S3Media

  ALB --> API
  API --> RDS
  API --> Redis
  API --> SQS
  API --> EventBridge
  API -->|private AWS service access| VPCEndpoints
  API -->|external provider egress| NAT

  Razorpay --> ALB
  SQS --> Worker
  EventBridge --> Worker
  Worker --> RDS
  Worker --> Redis
  Worker --> SQS
  Worker -->|private AWS service access| VPCEndpoints
  Worker -->|email/external egress| NAT

  VPCEndpoints --> S3Media
  VPCEndpoints --> SQS
  VPCEndpoints --> Secrets
  VPCEndpoints --> CloudWatch
  VPCEndpoints --> ECR
  NAT --> Razorpay
  NAT --> SES

  API --> XRay
  Worker --> XRay
  ECR --> API
  ECR --> Worker
```

## AWS Services

| Area | AWS Service | Purpose |
| --- | --- | --- |
| DNS | Route 53 | Domain routing for storefront, admin, and API |
| TLS | ACM | Managed SSL certificates |
| CDN | CloudFront | Global caching for frontend assets and media |
| Edge security | AWS WAF | Rate limits, bot filtering, IP rules, managed rules |
| Frontend hosting | S3 + CloudFront | Host React storefront/admin builds |
| Backend compute | ECS Fargate | Run Express API containers without managing servers |
| Worker compute | ECS Fargate | Run queue consumers and scheduled jobs |
| Load balancing | Application Load Balancer | Route API traffic to healthy ECS tasks |
| Database | Aurora PostgreSQL or RDS PostgreSQL | Primary relational system of record |
| DB pooling | RDS Proxy | Connection pooling for Prisma/API tasks |
| Cache | ElastiCache Redis | Cache, rate limits, idempotency locks, short-lived checkout locks |
| Queue | SQS | Reliable async job processing |
| Scheduler/events | EventBridge | Scheduled cleanup and domain events |
| Media | S3 | Product images, user uploads, exports |
| Email | SES | Transactional emails |
| Secrets | Secrets Manager | Database URL, JWT secret, Razorpay keys, admin credentials |
| Container registry | ECR | Store API and worker Docker images |
| Logs/metrics | CloudWatch | Central logs, metrics, alarms |
| Tracing | X-Ray | Request tracing and latency analysis |

## Runtime Services

The backend should be treated as a modular monolith first. Split by domain inside one deployable API, then extract services only when traffic or ownership demands it.

```mermaid
flowchart LR
  API[Express API on ECS] --> Auth[Auth Module]
  API --> Catalog[Catalog Module]
  API --> Cart[Cart Module]
  API --> Checkout[Checkout Module]
  API --> Orders[Order Module]
  API --> Payments[Payment Module]
  API --> Inventory[Inventory Module]
  API --> Coupons[Coupon Module]
  API --> Reviews[Review Module]
  API --> Admin[Admin Module]

  Auth --> Prisma[Prisma Client]
  Catalog --> Prisma
  Cart --> Prisma
  Checkout --> Prisma
  Orders --> Prisma
  Payments --> Prisma
  Inventory --> Prisma
  Coupons --> Prisma
  Reviews --> Prisma
  Admin --> Prisma

  Prisma --> RDS[(PostgreSQL)]
  Catalog --> Redis[(Redis)]
  Cart --> Redis
  Checkout --> Redis
  Payments --> SQS[SQS]
  Orders --> SQS
```

Recommended backend structure:

```text
backend/
  src/
    modules/
      auth/
      catalog/
      cart/
      checkout/
      orders/
      payments/
      inventory/
      coupons/
      reviews/
      admin/
    common/
      db/
      config/
      errors/
      logger/
      middleware/
      validation/
      queues/
```

## Network Layout

```mermaid
flowchart TB
  Internet[Internet] --> CloudFront[CloudFront]
  CloudFront --> ALB[Public ALB]

  subgraph VPC
    subgraph PublicSubnets
      ALB
      NAT[NAT Gateway]
    end

    subgraph PrivateAppSubnets
      ECSAPI[ECS API Tasks]
      ECSWorker[ECS Worker Tasks]
      VPCEndpoints[VPC Endpoints]
    end

    subgraph PrivateDataSubnets
      RDS[(RDS/Aurora PostgreSQL)]
      Redis[(ElastiCache Redis)]
    end
  end

  SQS[SQS Queues]
  Secrets[Secrets Manager]
  CloudWatch[CloudWatch Logs/Metrics]
  S3[S3 Buckets]
  ECR[ECR]
  SES[Amazon SES]
  Razorpay[Razorpay]

  ALB --> ECSAPI
  ECSAPI --> RDS
  ECSAPI --> Redis
  ECSAPI --> SQS
  SQS --> ECSWorker
  ECSAPI -->|private AWS service access| VPCEndpoints
  ECSAPI -->|external provider egress| NAT
  ECSWorker --> RDS
  ECSWorker --> Redis
  ECSWorker --> SQS
  ECSWorker -->|private AWS service access| VPCEndpoints
  ECSWorker -->|email/external egress| NAT

  VPCEndpoints --> SQS
  VPCEndpoints --> Secrets
  VPCEndpoints --> CloudWatch
  VPCEndpoints --> S3
  VPCEndpoints --> ECR
  NAT --> SES
  NAT --> Razorpay
```

Rules:

- API and worker tasks run in private subnets.
- Database and Redis run in private data subnets.
- Only ALB is public.
- API tasks publish async work to SQS; workers consume from SQS. The API does not call worker tasks directly.
- API and worker tasks use VPC endpoints for SQS, Secrets Manager, CloudWatch Logs/Metrics, ECR, and S3 where available.
- API and worker tasks use NAT Gateway for external services such as Razorpay and SES in this design.
- Worker tasks have their own data and service dependencies: RDS for order/inventory updates, SQS for consuming and enqueueing jobs, Secrets Manager for runtime credentials, CloudWatch for logs/metrics, and NAT egress for SES/Razorpay calls.
- Security groups allow only required inbound traffic:
  - ALB accepts `443` from CloudFront/WAF.
  - API accepts traffic only from ALB.
  - RDS accepts `5432` only from API/worker security groups.
  - Redis accepts `6379` only from API/worker security groups.

## Data Architecture

PostgreSQL remains the source of truth.

Main entities:

- User, Role, Tokens, SavedAddress
- Product, ProductVariant, Category, MediaAsset, PriceHistory
- InventoryLocation, InventoryStock, InventoryReservation
- Cart, CartItem, CheckoutSession
- Order, OrderItem, Pricing, TaxLine, DiscountLine, OrderTimeline
- Coupon, CouponUsage
- Payment, Refund, Shipment, ReturnRequest
- Review
- WebhookEvent, AuditLog, OutboxEvent

Production database choices:

- Start: RDS PostgreSQL Multi-AZ.
- Growth: Aurora PostgreSQL with read replicas.
- High traffic: Aurora PostgreSQL + RDS Proxy + read/write split.

Critical database rules:

- Store money in integer minor units, not floats.
- Use unique idempotency keys for checkout/order creation.
- Use unique provider event IDs for webhooks.
- Use unique payment provider IDs.
- Use compound unique indexes for review and coupon usage rules.
- Never hard-delete catalog/order/payment records that are referenced historically.

## Scaling Strategy

```mermaid
flowchart TB
  Users[Users] --> CloudFront[CloudFront CDN]
  CloudFront --> ALB[Application Load Balancer]

  ALB --> API1[ECS API Task 1]
  ALB --> API2[ECS API Task 2]
  ALB --> API3[ECS API Task N]

  API1 --> Redis[(ElastiCache Redis)]
  API2 --> Redis
  API3 --> Redis

  API1 --> Proxy[RDS Proxy]
  API2 --> Proxy
  API3 --> Proxy

  Proxy --> Writer[(Aurora Writer)]
  Writer --> Reader1[(Read Replica 1)]
  Writer --> Reader2[(Read Replica 2)]

  API1 --> SQS[SQS Queues]
  API2 --> SQS
  API3 --> SQS

  SQS --> W1[Worker Task 1]
  SQS --> W2[Worker Task 2]
  SQS --> WN[Worker Task N]
```

### Frontend Scaling

- React builds are static and hosted on S3.
- CloudFront scales globally by default.
- Use long cache TTLs for hashed assets.
- Use short TTL or cache invalidations for `index.html`.

### API Scaling

Use ECS Service Auto Scaling:

- Minimum tasks: `2`
- Scale out on CPU above `60%`
- Scale out on memory above `70%`
- Scale out on ALB request count per target
- Scale in slowly to avoid traffic spikes

The API must remain stateless:

- No session state in container memory.
- JWT or Redis-backed session state.
- Uploads go directly to S3 or through short-lived signed URLs.
- Background work goes to SQS.

### Database Scaling

Read scaling:

- Cache product listing, homepage sections, category navigation in Redis.
- Serve media via CloudFront/S3.
- Add PostgreSQL read replicas for product browsing, search reads, order history reads.

Write scaling:

- Keep checkout writes transactional.
- Use short transactions.
- Use idempotency keys on checkout/order creation.
- Use inventory reservations to prevent overselling.
- Use SQS workers for non-critical side effects.

Connection scaling:

- Use RDS Proxy with ECS to avoid exhausting PostgreSQL connections.
- Keep Prisma connection limits conservative per task.

### Worker Scaling

Workers scale independently from the API.

```mermaid
flowchart LR
  QueueDepth[SQS ApproximateNumberOfMessagesVisible] --> ScalingPolicy[ECS Worker Auto Scaling]
  ScalingPolicy --> Workers[ECS Worker Tasks]
  SQS[SQS Queue] --> Workers
  Workers --> RDS[(PostgreSQL)]
  Workers --> SES[SES]
```

Scale workers using:

- SQS visible message count.
- SQS oldest message age.
- CPU/memory as secondary signals.

## Checkout Flow

```mermaid
sequenceDiagram
  participant User
  participant Web as CloudFront React App
  participant API as ECS API
  participant Redis
  participant DB as PostgreSQL
  participant Razorpay
  participant SQS
  participant Worker
  participant SES

  User->>Web: Place order
  Web->>API: POST /checkout with idempotencyKey
  API->>Redis: Rate limit and checkout lock
  API->>DB: Create checkout session
  API->>DB: Reserve inventory
  API->>DB: Create payment_pending order
  API->>Razorpay: Create payment order
  Razorpay-->>API: Return payment order id
  API-->>Web: Return checkout config

  User->>Razorpay: Complete payment
  Web->>API: Verify Razorpay signature
  Razorpay->>API: payment captured webhook
  API->>DB: Store WebhookEvent unique eventId
  API->>SQS: Enqueue payment processing job
  API-->>Razorpay: 200 OK

  SQS->>Worker: Process payment event
  Worker->>DB: Mark payment paid
  Worker->>DB: Confirm order
  Worker->>DB: Consume reservation
  Worker->>SQS: Enqueue confirmation notification
  Worker->>SES: Send order email
```

Checkout production rules:

- Webhook endpoint should be fast.
- Store every webhook event with a unique provider event ID.
- Process payment updates idempotently.
- Do not trust client-side payment success alone.
- Only confirm orders after trusted webhook verification.
- Inventory reservations must expire if checkout is abandoned.

## Inventory Scaling

```mermaid
stateDiagram-v2
  [*] --> Available
  Available --> Reserved: Checkout starts
  Reserved --> Consumed: Payment confirmed
  Reserved --> Released: Checkout cancelled
  Reserved --> Expired: TTL exceeded
  Released --> Available
  Expired --> Available
  Consumed --> [*]
```

Inventory jobs:

- Reservation expiry cleanup.
- Low-stock alert.
- Reconciliation between stock, reservations, and order items.
- Return/refund stock adjustments.

## Async Jobs

Use SQS for durable background work:

- Send order confirmation email.
- Process payment webhook.
- Retry failed webhook processing.
- Expire inventory reservations.
- Send abandoned cart reminders.
- Generate admin exports.
- Process refund state updates.
- Sync analytics events.

Recommended queues:

```text
payment-events
order-events
email-notifications
inventory-jobs
analytics-events
dead-letter-queue
```

Every queue should have:

- Dead-letter queue.
- Retry policy.
- Visibility timeout larger than expected job duration.
- Idempotent job handlers.

## Caching Strategy

Use CloudFront:

- Static frontend assets.
- Product/media images.
- Public catalog pages if rendered later.

Use Redis:

- Product list cache.
- Category tree cache.
- Homepage sections.
- Rate limits.
- Idempotency locks.
- Checkout locks.
- Short-lived admin dashboard summary cache.

Cache invalidation:

- Product/category updates should invalidate Redis keys.
- Media uploads use versioned object keys.
- CloudFront invalidation only when necessary.

## Search

Phase 1:

- PostgreSQL indexes and full-text search for simple search.

Phase 2:

- Amazon OpenSearch for product search, filters, autocomplete, typo tolerance, and ranking.

```mermaid
flowchart LR
  Admin[Admin Product Update] --> API
  API --> DB[(PostgreSQL)]
  API --> Outbox[OutboxEvent]
  Outbox --> Worker
  Worker --> OpenSearch[(OpenSearch)]
  Web[Storefront Search] --> API
  API --> OpenSearch
```

## CI/CD

```mermaid
flowchart LR
  GitHub[GitHub Repo] --> Actions[GitHub Actions]
  Actions --> Tests[Lint/Test/Build]
  Tests --> ECR[ECR Push API + Worker Images]
  Tests --> S3[S3 Upload Frontend/Admin Builds]
  ECR --> ECSDeploy[ECS Rolling Deployment]
  S3 --> Invalidate[CloudFront Invalidation]
  ECSDeploy --> Health[ALB Health Checks]
```

Pipeline stages:

1. Install dependencies.
2. Run lint and tests.
3. Run Prisma validation.
4. Build frontend and admin.
5. Build backend Docker images.
6. Push images to ECR.
7. Run migrations.
8. Deploy ECS services.
9. Invalidate CloudFront.
10. Run smoke tests.

Migration rule:

- Prefer Prisma migrations for production, not `db push`.
- Run migrations as a one-off ECS task or CI migration step before API rollout.

## Deployment Environments

Use separate AWS environments:

| Environment | Purpose |
| --- | --- |
| dev | Fast iteration, low cost |
| staging | Production-like validation |
| production | Customer traffic |

Each environment should have separate:

- VPC
- Database
- Redis
- S3 buckets
- Secrets
- ECS cluster/services
- Razorpay webhook endpoint

## Security

Edge:

- CloudFront + WAF.
- WAF managed rules.
- Bot/rate limit rules for auth, checkout, and admin routes.

Application:

- Validate every request body.
- Use HTTP-only cookies or secure bearer token handling.
- Hash passwords with bcrypt/argon2.
- Short-lived access tokens.
- Refresh token rotation.
- Admin RBAC.
- Request IDs for traceability.

Data:

- RDS encryption at rest.
- S3 encryption.
- Redis encryption in transit and at rest where supported.
- Secrets in Secrets Manager only.
- Principle-of-least-privilege IAM roles.

Payments:

- Never store raw card details.
- Verify Razorpay payment and webhook signatures.
- Idempotent payment updates.
- Store provider event IDs.

## Observability

Minimum production signals:

- API latency p50/p95/p99.
- API error rate.
- ALB 4xx/5xx.
- ECS CPU/memory.
- RDS CPU/storage/connections/slow queries.
- Redis CPU/memory/evictions.
- SQS queue depth and oldest message age.
- Checkout success rate.
- Payment webhook failures.
- Order confirmation delays.

Alarms:

- API 5xx spike.
- Checkout failure spike.
- RDS connection saturation.
- SQS oldest message too old.
- Worker failures.
- Razorpay webhook processing failures.

## Reliability Patterns

- Idempotency keys for checkout and payment operations.
- Outbox pattern for reliable domain events.
- Dead-letter queues for failed jobs.
- Retries with exponential backoff.
- Short database transactions.
- Health checks for API and workers.
- Graceful shutdown for ECS tasks.

## Cost-Aware Scaling Path

### Phase 1: Small Production

- S3 + CloudFront frontend/admin.
- ECS Fargate API with 2 tasks.
- RDS PostgreSQL Multi-AZ.
- S3 media.
- CloudWatch logs.
- Secrets Manager.

### Phase 2: Growing Store

- Add Redis.
- Add SQS workers.
- Add RDS Proxy.
- Add WAF managed rules.
- Add SES transactional emails.

### Phase 3: High Traffic

- Move to Aurora PostgreSQL.
- Add read replicas.
- Add OpenSearch.
- Add stronger caching.
- Split worker queues by domain.

### Phase 4: Large Scale

- Separate catalog/search/checkout/order services if needed.
- EventBridge domain event bus.
- Aurora Global Database if multi-region writes/reads become necessary.
- Advanced fraud/risk checks.

## Recommended Initial AWS Setup

For this project, the best first production deployment is:

```text
Frontend/Admin: S3 + CloudFront
Backend API: ECS Fargate behind ALB
Database: RDS PostgreSQL Multi-AZ or Aurora PostgreSQL
Cache: ElastiCache Redis
Jobs: SQS + ECS Worker
Media: S3 + CloudFront
Email: SES
Secrets: Secrets Manager
Monitoring: CloudWatch + X-Ray
CI/CD: GitHub Actions + ECR + ECS deploy
```

This architecture is production-grade without forcing Kubernetes or microservices too early.
