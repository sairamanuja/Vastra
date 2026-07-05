output "aws_account_id" {
  value = data.aws_caller_identity.current.account_id
}

output "vpc_id" {
  value = aws_vpc.main.id
}

output "public_subnet_ids" {
  value = aws_subnet.public[*].id
}

output "private_app_subnet_ids" {
  value = aws_subnet.private_app[*].id
}

output "private_data_subnet_ids" {
  value = aws_subnet.private_data[*].id
}

output "api_ecr_repository_url" {
  value = aws_ecr_repository.api.repository_url
}

output "worker_ecr_repository_url" {
  value = aws_ecr_repository.worker.repository_url
}

output "api_alb_dns_name" {
  value = aws_lb.api.dns_name
}

output "customer_cloudfront_domain" {
  value = aws_cloudfront_distribution.customer.domain_name
}

output "admin_cloudfront_domain" {
  value = aws_cloudfront_distribution.admin.domain_name
}

output "media_cloudfront_domain" {
  value = aws_cloudfront_distribution.media.domain_name
}

output "customer_bucket" {
  value = aws_s3_bucket.customer.bucket
}

output "admin_bucket" {
  value = aws_s3_bucket.admin.bucket
}

output "media_bucket" {
  value = aws_s3_bucket.media.bucket
}

output "order_events_queue_url" {
  value = aws_sqs_queue.order_events.url
}

output "email_queue_url" {
  value = aws_sqs_queue.email.url
}

output "database_url_secret_arn" {
  value = aws_secretsmanager_secret.database_url.arn
}

output "app_secret_arn" {
  value = aws_secretsmanager_secret.app.arn
}

output "alerts_topic_arn" {
  value = aws_sns_topic.alerts.arn
}

output "github_actions_deploy_role_arn" {
  description = "Set this as the AWS_DEPLOY_ROLE_ARN GitHub Actions variable."
  value       = aws_iam_role.github_actions_deploy.arn
}
