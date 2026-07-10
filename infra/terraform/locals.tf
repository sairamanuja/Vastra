locals {
  name_prefix = "${var.project_name}-${var.environment}"
  azs         = slice(data.aws_availability_zones.available.names, 0, var.az_count)

  common_tags = {
    Project     = var.project_name
    Environment = var.environment
    ManagedBy   = "terraform"
  }

  api_image    = var.api_image != "" ? var.api_image : "${aws_ecr_repository.api.repository_url}:latest"
  worker_image = var.worker_image != "" ? var.worker_image : "${aws_ecr_repository.worker.repository_url}:latest"

  admin_password = var.admin_password != "" ? var.admin_password : random_password.admin.result
  alarm_actions  = [aws_sns_topic.alerts.arn]
  database_host = var.use_aurora ? (
    var.enable_rds_proxy ? aws_db_proxy.main[0].endpoint : aws_rds_cluster.main[0].endpoint
  ) : aws_db_instance.main[0].address

  app_environment = [
    { name = "NODE_ENV", value = "production" },
    { name = "PORT", value = tostring(var.api_container_port) },
    { name = "AWS_REGION", value = var.aws_region },
    { name = "CUSTOMER_SITE_BUCKET", value = aws_s3_bucket.customer.bucket },
    { name = "ADMIN_SITE_BUCKET", value = aws_s3_bucket.admin.bucket },
    { name = "MEDIA_BUCKET", value = aws_s3_bucket.media.bucket },
    { name = "MEDIA_CDN_URL", value = "https://${aws_cloudfront_distribution.media.domain_name}" },
    { name = "ORDER_EVENTS_QUEUE_URL", value = aws_sqs_queue.order_events.url },
    { name = "EMAIL_QUEUE_URL", value = aws_sqs_queue.email.url }
  ]

  app_secrets = [
    { name = "DATABASE_URL", valueFrom = aws_secretsmanager_secret.database_url.arn },
    { name = "REDIS_URL", valueFrom = aws_secretsmanager_secret.redis_url.arn },
    { name = "JWT_SECRET", valueFrom = "${aws_secretsmanager_secret.app.arn}:JWT_SECRET::" },
    { name = "ADMIN_EMAIL", valueFrom = "${aws_secretsmanager_secret.app.arn}:ADMIN_EMAIL::" },
    { name = "ADMIN_PASSWORD", valueFrom = "${aws_secretsmanager_secret.app.arn}:ADMIN_PASSWORD::" },
    { name = "ADMIN_GOOGLE_EMAILS", valueFrom = "${aws_secretsmanager_secret.app.arn}:ADMIN_GOOGLE_EMAILS::" },
    { name = "RAZORPAY_KEY_ID", valueFrom = "${aws_secretsmanager_secret.app.arn}:RAZORPAY_KEY_ID::" },
    { name = "RAZORPAY_KEY_SECRET", valueFrom = "${aws_secretsmanager_secret.app.arn}:RAZORPAY_KEY_SECRET::" },
    { name = "FIREBASE_PROJECT_ID", valueFrom = "${aws_secretsmanager_secret.app.arn}:FIREBASE_PROJECT_ID::" },
    { name = "FIREBASE_CLIENT_EMAIL", valueFrom = "${aws_secretsmanager_secret.app.arn}:FIREBASE_CLIENT_EMAIL::" },
    { name = "FIREBASE_PRIVATE_KEY", valueFrom = "${aws_secretsmanager_secret.app.arn}:FIREBASE_PRIVATE_KEY::" },
    { name = "CLOUDINARY_CLOUD_NAME", valueFrom = "${aws_secretsmanager_secret.app.arn}:CLOUDINARY_CLOUD_NAME::" },
    { name = "CLOUDINARY_API_KEY", valueFrom = "${aws_secretsmanager_secret.app.arn}:CLOUDINARY_API_KEY::" },
    { name = "CLOUDINARY_API_SECRET", valueFrom = "${aws_secretsmanager_secret.app.arn}:CLOUDINARY_API_SECRET::" }
  ]
}
