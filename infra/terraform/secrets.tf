resource "random_password" "db" {
  length  = 28
  special = false
}

resource "random_password" "redis" {
  length           = 32
  special          = true
  override_special = "!&#$^<>-"
}

resource "random_password" "jwt" {
  length  = 48
  special = false
}

resource "random_password" "admin" {
  length           = 28
  special          = true
  override_special = "!&#$^<>-"
}

resource "aws_secretsmanager_secret" "db_credentials" {
  name                    = "${local.name_prefix}/db-credentials"
  recovery_window_in_days = 30
}

resource "aws_secretsmanager_secret_version" "db_credentials" {
  secret_id = aws_secretsmanager_secret.db_credentials.id
  secret_string = jsonencode({
    username = var.db_username
    password = random_password.db.result
  })
}

resource "aws_secretsmanager_secret" "database_url" {
  name                    = "${local.name_prefix}/database-url"
  recovery_window_in_days = 30
}

resource "aws_secretsmanager_secret_version" "database_url" {
  secret_id     = aws_secretsmanager_secret.database_url.id
  secret_string = "postgresql://${var.db_username}:${random_password.db.result}@${local.database_host}:5432/${var.db_name}?sslmode=require"
}

resource "aws_secretsmanager_secret" "redis_url" {
  name                    = "${local.name_prefix}/redis-url"
  recovery_window_in_days = 30
}

resource "aws_secretsmanager_secret_version" "redis_url" {
  secret_id     = aws_secretsmanager_secret.redis_url.id
  secret_string = "rediss://:${random_password.redis.result}@${aws_elasticache_replication_group.redis.primary_endpoint_address}:6379"
}

resource "aws_secretsmanager_secret" "app" {
  name                    = "${local.name_prefix}/app"
  recovery_window_in_days = 30
}

resource "aws_secretsmanager_secret_version" "app" {
  secret_id = aws_secretsmanager_secret.app.id
  secret_string = jsonencode({
    JWT_SECRET            = random_password.jwt.result
    ADMIN_EMAIL           = var.admin_email
    ADMIN_PASSWORD        = local.admin_password
    ADMIN_GOOGLE_EMAILS   = var.admin_google_emails
    RAZORPAY_KEY_ID       = var.razorpay_key_id
    RAZORPAY_KEY_SECRET   = var.razorpay_key_secret
    FIREBASE_PROJECT_ID   = var.firebase_project_id
    FIREBASE_CLIENT_EMAIL = var.firebase_client_email
    FIREBASE_PRIVATE_KEY  = var.firebase_private_key
    CLOUDINARY_CLOUD_NAME = var.cloudinary_cloud_name
    CLOUDINARY_API_KEY    = var.cloudinary_api_key
    CLOUDINARY_API_SECRET = var.cloudinary_api_secret
  })
}
