# Vastra CI/CD

`.github/workflows/ci-cd.yml` validates every pull request to `main`. A merge
to `main` builds the customer storefront and admin console, publishes ARM64 API
and worker images to ECR, forces a rolling ECS deployment, uploads both Vite
builds to S3, and invalidates their CloudFront distributions.

The deploy job uses GitHub Actions OIDC. It requests short-lived AWS credentials
from `vastra-prod-github-actions-deploy`; no AWS access key belongs in GitHub.

## One-time AWS setup

Apply the OIDC role after reviewing the targeted Terraform plan:

```bash
cd infra/terraform
terraform init
terraform plan -target=aws_iam_openid_connect_provider.github_actions \
  -target=aws_iam_role.github_actions_deploy \
  -target=aws_iam_role_policy.github_actions_deploy
terraform apply -target=aws_iam_openid_connect_provider.github_actions \
  -target=aws_iam_role.github_actions_deploy \
  -target=aws_iam_role_policy.github_actions_deploy
terraform output -raw github_actions_deploy_role_arn
```

The role trust policy is restricted to the `production` GitHub Environment for
`sairamanuja/Vastra`. Configure reviewers for that environment in GitHub before
the first deployment.

## GitHub Actions variables

Create these repository or `production` environment variables. None are server
secrets; Firebase web configuration is intentionally public client config.

```text
AWS_DEPLOY_ROLE_ARN=<terraform output github_actions_deploy_role_arn>
AWS_REGION=ap-south-1
ECS_CLUSTER=vastra-prod-cluster
API_SERVICE=vastra-prod-api
WORKER_SERVICE=vastra-prod-worker
API_ECR_REPOSITORY=vastra-prod-api
WORKER_ECR_REPOSITORY=vastra-prod-worker
CUSTOMER_BUCKET=vastra-prod-customer-310859635589-6122dae5
ADMIN_BUCKET=vastra-prod-admin-310859635589-6122dae5
CUSTOMER_DISTRIBUTION_ID=E1JFE056U2ATSW
ADMIN_DISTRIBUTION_ID=EGJ0J9BBO9VV1
VITE_FIREBASE_API_KEY=<Firebase web API key>
VITE_FIREBASE_AUTH_DOMAIN=ecommerce-c1938.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=ecommerce-c1938
VITE_FIREBASE_APP_ID=<Firebase web app id>
VITE_FIREBASE_MESSAGING_SENDER_ID=<Firebase sender id>
VITE_FIREBASE_STORAGE_BUCKET=ecommerce-c1938.firebasestorage.app
VITE_FIREBASE_MEASUREMENT_ID=<optional measurement id>
```

Set `VITE_FIREBASE_MEASUREMENT_ID` when Analytics is enabled. The workflow does
not require it. Keep backend credentials, Razorpay secrets, JWT keys, and
database URLs only in AWS Secrets Manager.

## Deployment behavior

- Pull requests: application lint/build checks and Terraform format/validation.
- `main`: runs the same checks first, then deploys after the `production`
  environment approves the run.
- Static assets receive immutable cache headers; `index.html` is uploaded with
  no-cache headers so releases become visible immediately after invalidation.
