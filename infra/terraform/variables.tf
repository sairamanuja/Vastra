variable "project_name" {
  description = "Short project name used in resource names."
  type        = string
  default     = "vastra"
}

variable "environment" {
  description = "Deployment environment name."
  type        = string
  default     = "prod"
}

variable "aws_region" {
  description = "Primary AWS region."
  type        = string
  default     = "ap-south-1"
}

variable "github_repository" {
  description = "GitHub repository allowed to deploy through the GitHub Actions OIDC role."
  type        = string
  default     = "sairamanuja/Vastra"
}

variable "vpc_cidr" {
  description = "CIDR block for the custom VPC."
  type        = string
  default     = "10.0.0.0/16"
}

variable "az_count" {
  description = "Number of availability zones to use."
  type        = number
  default     = 2
}

variable "single_nat_gateway" {
  description = "Use one NAT gateway instead of one per AZ. Cheaper, less HA."
  type        = bool
  default     = false
}

variable "api_container_port" {
  description = "Port exposed by the backend container."
  type        = number
  default     = 4000
}

variable "deploy_ecs_services" {
  description = "Create ECS services. Keep false until API/worker images have been pushed to ECR."
  type        = bool
  default     = false
}

variable "api_image" {
  description = "Full image URI for the API task. Defaults to the generated ECR repo with :latest."
  type        = string
  default     = ""
}

variable "worker_image" {
  description = "Full image URI for the worker task. Defaults to the generated worker ECR repo with :latest."
  type        = string
  default     = ""
}

variable "worker_command" {
  description = "Container command for the worker service."
  type        = list(string)
  default     = ["node", "worker.js"]
}

variable "api_desired_count" {
  description = "Desired API task count."
  type        = number
  default     = 2
}

variable "worker_desired_count" {
  description = "Desired worker task count."
  type        = number
  default     = 1
}

variable "enable_worker_autoscaling" {
  description = "Enable queue-depth autoscaling for the worker service once real background processors are active."
  type        = bool
  default     = false
}

variable "api_cpu" {
  description = "API task CPU units."
  type        = number
  default     = 512
}

variable "api_memory" {
  description = "API task memory in MiB."
  type        = number
  default     = 1024
}

variable "worker_cpu" {
  description = "Worker task CPU units."
  type        = number
  default     = 512
}

variable "worker_memory" {
  description = "Worker task memory in MiB."
  type        = number
  default     = 1024
}

variable "db_name" {
  description = "Application database name."
  type        = string
  default     = "vastra"
}

variable "db_username" {
  description = "Aurora PostgreSQL master username."
  type        = string
  default     = "vastra"
}

variable "db_engine_version" {
  description = "PostgreSQL engine version."
  type        = string
  default     = "16.14"
}

variable "use_aurora" {
  description = "Use Aurora PostgreSQL Serverless v2 instead of standard RDS PostgreSQL. Some AWS free-plan accounts require standard RDS."
  type        = bool
  default     = false
}

variable "db_min_capacity" {
  description = "Aurora Serverless v2 minimum ACUs."
  type        = number
  default     = 0.5
}

variable "db_max_capacity" {
  description = "Aurora Serverless v2 maximum ACUs."
  type        = number
  default     = 4
}

variable "db_backup_retention_period" {
  description = "Aurora backup retention period in days."
  type        = number
  default     = 1
}

variable "db_instance_count" {
  description = "Number of Aurora instances."
  type        = number
  default     = 2
}

variable "db_deletion_protection" {
  description = "Protect the database from accidental deletion."
  type        = bool
  default     = true
}

variable "db_skip_final_snapshot" {
  description = "Skip final snapshot on destroy. Keep false for production."
  type        = bool
  default     = false
}

variable "enable_rds_proxy" {
  description = "Create RDS Proxy for database connection pooling. Some AWS free-plan accounts do not allow this feature."
  type        = bool
  default     = false
}

variable "rds_instance_class" {
  description = "Standard RDS PostgreSQL instance class used when use_aurora is false."
  type        = string
  default     = "db.t4g.micro"
}

variable "rds_allocated_storage" {
  description = "Standard RDS PostgreSQL allocated storage in GiB used when use_aurora is false."
  type        = number
  default     = 20
}

variable "rds_multi_az" {
  description = "Enable Multi-AZ for standard RDS PostgreSQL. Disabled by default for this account's cost/free-plan constraints."
  type        = bool
  default     = false
}

variable "redis_node_type" {
  description = "ElastiCache Redis node type."
  type        = string
  default     = "cache.t4g.micro"
}

variable "redis_replicas" {
  description = "Number of Redis read replicas."
  type        = number
  default     = 1
}

variable "cloudfront_price_class" {
  description = "CloudFront price class."
  type        = string
  default     = "PriceClass_200"
}

variable "ses_domain_identity" {
  description = "Optional SES domain identity to create, e.g. example.com."
  type        = string
  default     = ""
}

variable "ses_email_identity" {
  description = "Optional SES email identity to create."
  type        = string
  default     = ""
}

variable "admin_email" {
  description = "Initial admin email stored in Secrets Manager."
  type        = string
  default     = "admin@example.com"
}

variable "admin_password" {
  description = "Initial admin password stored in Secrets Manager. Leave empty to generate one."
  type        = string
  sensitive   = true
  default     = ""
}

variable "admin_google_emails" {
  description = "Optional comma-separated Google account allowlist for the admin console. Empty permits every verified Google account."
  type        = string
  sensitive   = true
  default     = ""
}

variable "razorpay_key_id" {
  description = "Razorpay key id stored in Secrets Manager."
  type        = string
  sensitive   = true
  default     = ""
}

variable "razorpay_key_secret" {
  description = "Razorpay key secret stored in Secrets Manager."
  type        = string
  sensitive   = true
  default     = ""
}

variable "firebase_project_id" {
  description = "Firebase project id."
  type        = string
  default     = "ecommerce-c1938"
}

variable "firebase_client_email" {
  description = "Firebase service account client email."
  type        = string
  default     = ""
}

variable "firebase_private_key" {
  description = "Firebase service account private key."
  type        = string
  sensitive   = true
  default     = ""
}

variable "cloudinary_cloud_name" {
  description = "Temporary Cloudinary cloud name until S3 media migration is complete."
  type        = string
  default     = ""
}

variable "cloudinary_api_key" {
  description = "Temporary Cloudinary API key until S3 media migration is complete."
  type        = string
  sensitive   = true
  default     = ""
}

variable "cloudinary_api_secret" {
  description = "Temporary Cloudinary API secret until S3 media migration is complete."
  type        = string
  sensitive   = true
  default     = ""
}

variable "alarm_email" {
  description = "Optional email address for CloudWatch alarm notifications."
  type        = string
  default     = ""
}
