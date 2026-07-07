<p align="center">
  <img src="./frontend/public/vastra-mark.svg" width="72" alt="Vastra mark" />
</p>

<h1 align="center">Vastra</h1>

<p align="center">
  A production-minded, full-stack fashion commerce platform for India.
</p>

<p align="center">
  <a href="https://github.com/sairamanuja/Vastra/actions/workflows/ci-cd.yml"><img src="https://github.com/sairamanuja/Vastra/actions/workflows/ci-cd.yml/badge.svg?branch=main" alt="CI/CD status" /></a>
  <img src="https://img.shields.io/badge/Node.js-22-339933?logo=node.js&logoColor=white" alt="Node.js 22" />
  <img src="https://img.shields.io/badge/PostgreSQL-Prisma-4169E1?logo=postgresql&logoColor=white" alt="PostgreSQL and Prisma" />
  <img src="https://img.shields.io/badge/Currency-INR-101828" alt="INR" />
</p>

## Overview

Vastra combines a premium customer storefront, an operations-focused admin
console, and a transactional API. It supports catalog management, variants,
inventory, cart and checkout workflows, INR payments, orders, shipments,
returns, refunds, coupons, reviews, customer accounts, and media uploads.

The repository is intentionally structured as three applications with shared
operational infrastructure:

| Area               | What it does                                                                                      |
| ------------------ | ------------------------------------------------------------------------------------------------- |
| `frontend/`        | Customer storefront for discovery, shopping, checkout, accounts, and orders.                      |
| `admin/`           | Retail operations console for catalog, inventory, fulfilment, offers, returns, and reviews.       |
| `backend/`         | Express API, Prisma/PostgreSQL persistence, authentication, payment verification, and SQS worker. |
| `infra/terraform/` | AWS networking, ECS, ECR, RDS, ElastiCache, S3, CloudFront, WAF, SQS, monitoring, and IAM.        |

## Product Capabilities

**Customer experience**

- Responsive catalog browsing, search, product variants, and INR pricing
- Email/password and Firebase Google sign-in
- Persistent cart, coupons, saved addresses, wishlist, profile, and order history
- Cash on delivery and Razorpay Standard Checkout
- Order tracking, cancellation, returns, and verified reviews

**Retail operations**

- Dashboard for daily retail activity
- Product, variant, media, category, and archive lifecycle management
- Inventory locations, stock levels, and reservation-aware operational models
- Order, shipment, return, refund, coupon, and review workflows
- Firebase Google sign-in and password sign-in for the admin console

**Platform safeguards**

- PostgreSQL money values stored in minor units, not floating point
- Prisma constraints and indexes for orders, coupons, reviews, inventory, and idempotency
- Server-authoritative prices at checkout
- Razorpay order creation and HMAC signature verification
- S3-first media uploads with CloudFront delivery; Cloudinary remains a local fallback
- AWS WAF, private ECS tasks, Secrets Manager, SQS/DLQ, CloudWatch, and GitHub OIDC deployment access

## Architecture

```mermaid
flowchart LR
    C[Customer storefront] --> CF[CloudFront + WAF]
    A[Admin console] --> CF
    CF --> S3[S3 static builds]
    CF --> ALB[Application Load Balancer]
    ALB --> API[ECS Fargate API]
    API --> DB[(PostgreSQL)]
    API --> SQS[SQS queues]
    SQS --> W[ECS Fargate worker]
    W --> DB
    API --> M[S3 media]
    M --> CDN[Media CloudFront]
    API --> RP[Razorpay]
    API --> FB[Firebase Auth]
```

Read the detailed documents for the full design:

- [AWS architecture](./ARCH.md)
- [Production data model](./schema.md)
- [Terraform guide](./infra/terraform/README.md)
- [CI/CD guide](./CI_CD.md)

## Technology

| Layer                   | Stack                                                               |
| ----------------------- | ------------------------------------------------------------------- |
| Customer and admin apps | React, Vite, Tailwind CSS, React Router, Lucide                     |
| API                     | Node.js, Express, Prisma                                            |
| Database                | PostgreSQL, compatible with Neon and AWS RDS PostgreSQL             |
| Identity                | JWT plus Firebase Authentication and Google sign-in                 |
| Payments                | Razorpay Standard Checkout, INR                                     |
| Media                   | Amazon S3 and CloudFront, Cloudinary fallback for local development |
| Async work              | Amazon SQS, EventBridge schedule, ECS worker                        |
| Delivery                | Docker, Amazon ECR, ECS Fargate, GitHub Actions OIDC                |
| Edge and observability  | CloudFront, WAF, CloudWatch, SNS                                    |

## Local Development

### Prerequisites

- Node.js 22+
- npm 10+
- PostgreSQL 16+ or a Neon PostgreSQL database
- A Firebase project with Google Authentication enabled
- Razorpay Test credentials for payment testing

### 1. Configure environment files

Copy the examples. Keep all real values out of Git.

```bash
cp backend/example.env backend/.env
cp frontend/example.env frontend/.env
cp admin/example.env admin/.env
```

Set the following values:

| File            | Required configuration                                                                                                                                                      |
| --------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `backend/.env`  | `DATABASE_URL`, `JWT_SECRET`, Firebase server settings, and Razorpay test keys for payments. Configure either `MEDIA_BUCKET` or Cloudinary credentials for product uploads. |
| `frontend/.env` | `VITE_BACKEND_URL=http://localhost:4000` plus the Firebase web configuration.                                                                                               |
| `admin/.env`    | `VITE_BACKEND_URL=http://localhost:4000` plus the same Firebase web configuration.                                                                                          |

Firebase web values are public client configuration. Server credentials, database
URLs, JWT secrets, Razorpay secrets, and AWS credentials must remain private.

### 2. Install, create the schema, and seed catalog data

```bash
cd backend
npm ci
npm run prisma:generate
npm run db:push
npm run seed
```

### 3. Run the applications

Use three terminals:

```bash
# Terminal 1 - API
cd backend && npm run dev

# Terminal 2 - customer storefront
cd frontend && npm ci && npm run dev

# Terminal 3 - admin console
cd admin && npm ci && npm run dev
```

Open the storefront at `http://localhost:5173` and the admin console at
`http://localhost:5174`. Vite selects the next free port if either is already
occupied.

For background queue processing locally:

```bash
cd backend
npm run worker
```

## Authentication and Payments

### Firebase

1. Enable **Google** under Firebase Authentication providers.
2. Add `localhost` and the deployed storefront/admin hosts to Firebase
   authorized domains.
3. Add the Firebase web values to both Vite environment files.
4. Configure the backend Firebase project ID; add a service account only when
   your deployment needs privileged Firebase Admin operations.

### Razorpay Test Mode

The customer checkout creates its Razorpay order on the server, opens Standard
Checkout in the browser, and verifies the returned signature on the server
before the order becomes paid. Test credentials belong only in `backend/.env`
locally and AWS Secrets Manager in production.

Before accepting live payments, replace test credentials with live keys,
configure automatic capture, and add a separate signed Razorpay webhook for
payment reconciliation. The webhook secret must not be the API key secret.

## API Surface

The API listens on `http://localhost:4000`; `GET /health` is the health check.

| Prefix                         | Purpose                                                                                   |
| ------------------------------ | ----------------------------------------------------------------------------------------- |
| `/api/user`                    | Customer/admin email and Firebase authentication                                          |
| `/api/customer`                | Customer catalog, addresses, cart, checkout quote, wishlist, orders, returns, and reviews |
| `/api/admin`                   | Dashboard, catalog, inventory, orders, shipping, coupons, refunds, returns, and reviews   |
| `/api/order`                   | Legacy-compatible COD and Razorpay order flow                                             |
| `/api/product` and `/api/cart` | Legacy-compatible catalog and cart endpoints                                              |

## Production Deployment

AWS infrastructure is declared in `infra/terraform` and its remote state lives
in S3. The production deployment has no custom domain dependency; the customer,
admin, and media applications are served through CloudFront distributions.

```bash
cd infra/terraform
cp terraform.tfvars.example terraform.tfvars
terraform init
terraform fmt
terraform validate
terraform plan
```

Do not commit `terraform.tfvars` or Terraform state. Follow the detailed
[Terraform deployment order](./infra/terraform/README.md#deployment-order)
when provisioning a clean environment.

### CI/CD

The GitHub Actions workflow runs on pull requests and `main`:

1. Installs dependencies, generates Prisma Client, checks API entry points, and
   lints/builds both Vite applications.
2. Runs `terraform fmt -check` and `terraform validate`.
3. On `main`, assumes a least-privilege AWS role through GitHub OIDC, builds
   ARM64 API and worker images, publishes to ECR, deploys ECS, uploads static
   builds to S3, and invalidates CloudFront.

The exact GitHub Environment variables and OIDC setup are documented in
[CI_CD.md](./CI_CD.md).

## Validation Commands

```bash
# Backend
cd backend && npm run prisma:generate && node --check app.js && node --check worker.js

# Storefront
cd frontend && npm run lint && npm run build

# Admin console
cd admin && npm run lint && npm run build

# Infrastructure
cd infra/terraform && terraform fmt -check -recursive && terraform validate
```

## Current Operational Notes

- ElastiCache Redis is provisioned by Terraform and supplied as `REDIS_URL`,
  but no backend Redis client has been enabled yet. It is reserved for catalog
  caching, rate limits, checkout locks, and session-like workloads.
- The queue worker processes inventory reservation cleanup and email events.
- Test payment keys must never be promoted to live checkout. Rotate any key
  that is accidentally exposed.

## Contributing

Keep changes scoped, run the relevant validation commands, never commit `.env`,
`terraform.tfvars`, or state files, and use a pull request for production code
changes. The `main` branch is the deployment branch.
