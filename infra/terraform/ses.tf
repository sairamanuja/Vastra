resource "aws_sesv2_email_identity" "domain" {
  count          = var.ses_domain_identity == "" ? 0 : 1
  email_identity = var.ses_domain_identity
}

resource "aws_sesv2_email_identity" "email" {
  count          = var.ses_email_identity == "" ? 0 : 1
  email_identity = var.ses_email_identity
}
