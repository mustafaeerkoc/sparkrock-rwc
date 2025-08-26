# GitHub Secrets Configuration

This document lists all the required GitHub secrets for the CI/CD pipeline to work properly.

## Required Secrets

### AWS Configuration
- **AWS_ACCESS_KEY_ID**: AWS access key ID for deployment
- **AWS_SECRET_ACCESS_KEY**: AWS secret access key for deployment

### Application Configuration
- **DOMAIN_NAME**: Your domain name (e.g., `analytics.yourdomain.com`)
- **CERTIFICATE_ARN**: ACM certificate ARN for HTTPS (e.g., `arn:aws:acm:us-east-1:123456789012:certificate/your-cert-id`)

### Authentication
- **BASIC_AUTH_USER**: Username for basic authentication (default: `admin`)
- **BASIC_AUTH_PASSWORD**: Password for basic authentication

### Monitoring
- **ALERT_EMAIL**: Email address for CloudWatch alerts

### Optional Secrets
- **SLACK_WEBHOOK_URL**: Slack webhook URL for deployment notifications (optional)

## Setting Up Secrets

1. Navigate to your GitHub repository
2. Go to **Settings** → **Secrets and variables** → **Actions**
3. Click **New repository secret**
4. Add each secret with the exact name listed above

## AWS IAM Permissions

The AWS user/role used for deployment needs the following permissions:

```json
{
    "Version": "2012-10-17",
    "Statement": [
        {
            "Effect": "Allow",
            "Action": [
                "ec2:*",
                "ecs:*",
                "ecr:*",
                "elasticloadbalancing:*",
                "iam:*",
                "logs:*",
                "cloudwatch:*",
                "sns:*",
                "s3:*",
                "route53:*",
                "acm:*"
            ],
            "Resource": "*"
        }
    ]
}
```

**Note**: In production, you should use more restrictive permissions following the principle of least privilege.

## Prerequisites

Before running the pipeline:

1. **Domain Setup**: 
   - Own a domain and have DNS control
   - Create an ACM certificate for your domain
   - Set up DNS records pointing to your ALB

2. **AWS Account**:
   - Active AWS account with billing enabled
   - IAM user with appropriate permissions
   - ECR repositories created (or let Terraform create them)

3. **GitHub Repository**:
   - All secrets configured
   - Repository access for GitHub Actions

## Security Considerations

- Use dedicated IAM users for CI/CD with minimal required permissions
- Regularly rotate AWS access keys
- Use GitHub environments for additional approval workflows
- Monitor AWS CloudTrail for deployment activities
- Enable AWS Config for compliance monitoring
