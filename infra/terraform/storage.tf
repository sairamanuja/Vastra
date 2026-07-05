resource "random_id" "bucket_suffix" {
  byte_length = 4
}

locals {
  bucket_suffix = "${data.aws_caller_identity.current.account_id}-${random_id.bucket_suffix.hex}"
}

resource "aws_s3_bucket" "customer" {
  bucket = "${local.name_prefix}-customer-${local.bucket_suffix}"
}

resource "aws_s3_bucket" "admin" {
  bucket = "${local.name_prefix}-admin-${local.bucket_suffix}"
}

resource "aws_s3_bucket" "media" {
  bucket = "${local.name_prefix}-media-${local.bucket_suffix}"
}

resource "aws_s3_bucket_public_access_block" "all" {
  for_each = {
    customer = aws_s3_bucket.customer.id
    admin    = aws_s3_bucket.admin.id
    media    = aws_s3_bucket.media.id
  }

  bucket                  = each.value
  block_public_acls       = true
  block_public_policy     = true
  ignore_public_acls      = true
  restrict_public_buckets = true
}

resource "aws_s3_bucket_versioning" "all" {
  for_each = {
    customer = aws_s3_bucket.customer.id
    admin    = aws_s3_bucket.admin.id
    media    = aws_s3_bucket.media.id
  }

  bucket = each.value
  versioning_configuration {
    status = "Enabled"
  }
}

resource "aws_s3_bucket_server_side_encryption_configuration" "all" {
  for_each = {
    customer = aws_s3_bucket.customer.id
    admin    = aws_s3_bucket.admin.id
    media    = aws_s3_bucket.media.id
  }

  bucket = each.value
  rule {
    apply_server_side_encryption_by_default {
      sse_algorithm = "AES256"
    }
  }
}

resource "aws_s3_bucket_ownership_controls" "all" {
  for_each = {
    customer = aws_s3_bucket.customer.id
    admin    = aws_s3_bucket.admin.id
    media    = aws_s3_bucket.media.id
  }

  bucket = each.value
  rule {
    object_ownership = "BucketOwnerEnforced"
  }
}

resource "aws_s3_bucket_lifecycle_configuration" "media" {
  bucket = aws_s3_bucket.media.id

  rule {
    id     = "expire-incomplete-multipart-uploads"
    status = "Enabled"

    filter {}

    abort_incomplete_multipart_upload {
      days_after_initiation = 7
    }
  }
}
