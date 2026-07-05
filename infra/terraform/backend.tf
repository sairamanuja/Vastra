terraform {
  backend "s3" {
    bucket       = "vastra-terraform-state-310859635589-ap-south-1"
    key          = "vastra/prod/terraform.tfstate"
    region       = "ap-south-1"
    encrypt      = true
    use_lockfile = true
  }
}
