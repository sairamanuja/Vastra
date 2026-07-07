# Vastra AWS Terraform

This stack implements the AWS production architecture in `ARCH.md`.

It creates:

- Custom VPC across multiple AZs
- Public, private app, and private data subnets
- Internet gateway, NAT gateways, and VPC endpoints
- S3 buckets for customer build, admin build, and media
- CloudFront distributions for customer, admin, and media using generated CloudFront domains
- AWS WAF managed rules and rate limiting
- Public ALB for API traffic
- ECS Fargate API and worker services
- ECR repositories for API and worker images
- RDS PostgreSQL by default, with optional Aurora PostgreSQL Serverless v2
- Optional RDS Proxy for Prisma/API connection pooling
- ElastiCache Redis
- SQS queues and DLQs
- EventBridge cleanup schedule
- SES identities, if configured
- Secrets Manager secrets
- CloudWatch log groups
- CloudWatch alarms and an SNS alerts topic
- IAM roles/policies
- ECS autoscaling

## First-Time Setup

Copy the example variables:

```bash
cd infra/terraform
cp terraform.tfvars.example terraform.tfvars
```

Edit `terraform.tfvars` and replace secrets/placeholders. If `admin_password`
is left empty, Terraform generates a strong password and stores it in Secrets
Manager.

Initialize and validate:

```bash
terraform init
terraform fmt
terraform validate
terraform plan
```

Do not commit `terraform.tfvars` or state files.

## Remote State

Terraform state is stored in S3:

```txt
s3://vastra-terraform-state-310859635589-ap-south-1/vastra/prod/terraform.tfstate
```

The state bucket has:

- Versioning enabled
- Server-side encryption enabled
- Public access blocked
- S3 native state lock file enabled through `use_lockfile = true`

## Deployment Order

For a clean first production deployment:

1. Keep `deploy_ecs_services = false`.
2. Run `terraform apply` once to create ECR repositories and base infrastructure.
3. Build and push API/worker Docker images to the generated ECR repositories.
4. Set `api_image` and `worker_image` in `terraform.tfvars` to immutable image tags.
5. Set `deploy_ecs_services = true`.
6. Run `terraform apply` again to deploy ECS services with those images.
7. Upload the frontend builds to the generated S3 buckets.
8. Invalidate CloudFront distributions after each frontend deployment.

## Notes

- No custom domains, Route 53 records, or ACM certificates are created in this stack.
- CloudFront uses generated CloudFront domains and default certificates.
- The ALB is HTTP-only and intended to sit behind CloudFront/WAF.
- SES and Razorpay egress through NAT in this design.
- SQS, S3, ECR, Secrets Manager, CloudWatch, and X-Ray use VPC endpoints.
- Set `alarm_email` to receive SNS email notifications for CloudWatch alarms.
- This AWS account currently returns a free-plan restriction for RDS Proxy, so
  `enable_rds_proxy` defaults to `false`. Set it to `true` after upgrading the
  account plan.
- This AWS account also blocks Aurora unless an AWS-only Express configuration
  is used, so `use_aurora` defaults to `false` and creates standard private RDS
  PostgreSQL. Set `use_aurora=true` after upgrading the account plan.
- `db_backup_retention_period` defaults to `1` because the current account plan
  rejects the original 14-day retention and also rejected 7 days.
- The current backend still has Cloudinary config. The infra is ready for S3 media, but the upload code should be migrated separately.
- Secrets created by Terraform are stored in Terraform state. Use a remote encrypted backend before serious production use.
