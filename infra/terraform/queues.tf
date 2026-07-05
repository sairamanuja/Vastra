resource "aws_sqs_queue" "order_events_dlq" {
  name                              = "${local.name_prefix}-order-events-dlq"
  message_retention_seconds         = 1209600
  kms_master_key_id                 = "alias/aws/sqs"
  kms_data_key_reuse_period_seconds = 300
}

resource "aws_sqs_queue" "order_events" {
  name                              = "${local.name_prefix}-order-events"
  visibility_timeout_seconds        = 120
  message_retention_seconds         = 345600
  receive_wait_time_seconds         = 20
  kms_master_key_id                 = "alias/aws/sqs"
  kms_data_key_reuse_period_seconds = 300

  redrive_policy = jsonencode({
    deadLetterTargetArn = aws_sqs_queue.order_events_dlq.arn
    maxReceiveCount     = 5
  })
}

resource "aws_sqs_queue" "email_dlq" {
  name                              = "${local.name_prefix}-email-dlq"
  message_retention_seconds         = 1209600
  kms_master_key_id                 = "alias/aws/sqs"
  kms_data_key_reuse_period_seconds = 300
}

resource "aws_sqs_queue" "email" {
  name                              = "${local.name_prefix}-email"
  visibility_timeout_seconds        = 120
  message_retention_seconds         = 345600
  receive_wait_time_seconds         = 20
  kms_master_key_id                 = "alias/aws/sqs"
  kms_data_key_reuse_period_seconds = 300

  redrive_policy = jsonencode({
    deadLetterTargetArn = aws_sqs_queue.email_dlq.arn
    maxReceiveCount     = 5
  })
}

resource "aws_cloudwatch_event_rule" "reservation_cleanup" {
  name                = "${local.name_prefix}-reservation-cleanup"
  description         = "Schedule stale inventory reservation cleanup"
  schedule_expression = "rate(5 minutes)"
}

resource "aws_iam_role" "eventbridge_to_sqs" {
  name = "${local.name_prefix}-eventbridge-sqs-role"

  assume_role_policy = jsonencode({
    Version = "2012-10-17"
    Statement = [{
      Effect = "Allow"
      Principal = {
        Service = "events.amazonaws.com"
      }
      Action = "sts:AssumeRole"
    }]
  })
}

resource "aws_iam_role_policy" "eventbridge_to_sqs" {
  name = "${local.name_prefix}-eventbridge-sqs-policy"
  role = aws_iam_role.eventbridge_to_sqs.id

  policy = jsonencode({
    Version = "2012-10-17"
    Statement = [{
      Effect   = "Allow"
      Action   = "sqs:SendMessage"
      Resource = aws_sqs_queue.order_events.arn
    }]
  })
}

resource "aws_cloudwatch_event_target" "reservation_cleanup" {
  rule     = aws_cloudwatch_event_rule.reservation_cleanup.name
  arn      = aws_sqs_queue.order_events.arn
  role_arn = aws_iam_role.eventbridge_to_sqs.arn

  input = jsonencode({
    type = "inventory.reservation.cleanup"
  })
}

