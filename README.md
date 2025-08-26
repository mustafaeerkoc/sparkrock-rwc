# Analytics Dashboard - SaaS Deployment Solution

A comprehensive solution for deploying a scalable analytics dashboard with Infrastructure as Code (IaC), CI/CD pipeline, and monitoring on AWS.

## 🏗️ Architecture Overview

This solution deploys a containerized analytics dashboard consisting of:
- **Frontend**: React application with modern UI
- **Backend**: Node.js API with analytics endpoints
- **Infrastructure**: AWS ECS Fargate with Application Load Balancer
- **Monitoring**: CloudWatch with CPU/memory alerts
- **Security**: HTTPS with basic authentication

## 📋 Table of Contents

- [Features](#-features)
- [Prerequisites](#-prerequisites)
- [Quick Start](#-quick-start)
- [Infrastructure](#-infrastructure)
- [CI/CD Pipeline](#-cicd-pipeline)
- [Monitoring & Alerts](#-monitoring--alerts)
- [Security](#-security)
- [Local Development](#-local-development)
- [Deployment Guide](#-deployment-guide)
- [Troubleshooting](#-troubleshooting)

## ✨ Features

### Application Features
- 📊 Real-time analytics dashboard
- 📈 Interactive charts and metrics
- 🔄 Auto-refreshing data
- 📱 Responsive design
- 🔒 Basic authentication protection
- 🚀 CPU stress testing endpoint for monitoring

### Infrastructure Features
- 🏗️ Infrastructure as Code with Terraform
- 🐳 Containerized deployment with Docker
- ⚖️ Auto-scaling with AWS ECS Fargate
- 🔒 HTTPS-only with SSL termination
- 🌐 High availability across multiple AZs
- 📊 Comprehensive monitoring and alerting

### DevOps Features
- 🚀 Automated CI/CD with GitHub Actions
- 🔄 Blue-green deployments
- 🛡️ Security scanning with Trivy
- 📦 Container registry with ECR
- 📧 Slack/email notifications
- 🔍 Infrastructure drift detection

## 📋 Prerequisites

Before deploying this solution, ensure you have:

### Required
1. **AWS Account** with administrative access
2. **Domain name** with DNS control
3. **ACM SSL Certificate** for your domain
4. **GitHub repository** with Actions enabled

### Tools (for local development)
- [Terraform](https://www.terraform.io/downloads.html) >= 1.6.0
- [AWS CLI](https://aws.amazon.com/cli/) configured
- [Docker](https://www.docker.com/get-started) 
- [Node.js](https://nodejs.org/) >= 18.0
- [Git](https://git-scm.com/)

## 🚀 Quick Start

### 1. Clone and Setup
```bash
git clone <your-repo-url>
cd analytics-dashboard
cp env.example .env
```

### 2. Configure GitHub Secrets
Add these secrets to your GitHub repository:

| Secret | Description | Example |
|--------|-------------|---------|
| `AWS_ACCESS_KEY_ID` | AWS access key | `AKIA...` |
| `AWS_SECRET_ACCESS_KEY` | AWS secret key | `wJalr...` |
| `DOMAIN_NAME` | Your domain | `analytics.yourdomain.com` |
| `CERTIFICATE_ARN` | ACM certificate ARN | `arn:aws:acm:us-east-1:123...` |
| `BASIC_AUTH_USER` | Dashboard username | `admin` |
| `BASIC_AUTH_PASSWORD` | Dashboard password | `SecurePassword123!` |
| `ALERT_EMAIL` | Alert notifications | `admin@yourdomain.com` |

See [cicd/github-secrets.md](cicd/github-secrets.md) for detailed setup instructions.

### 3. Deploy Infrastructure
Push to main branch or manually trigger the infrastructure workflow:

```bash
git add .
git commit -m "Initial deployment"
git push origin main
```

### 4. Access Your Dashboard
After deployment, access your dashboard at: `https://your-domain.com`

## 🏗️ Infrastructure

### AWS Resources Created

| Resource | Purpose | Configuration |
|----------|---------|---------------|
| **VPC** | Network isolation | 10.0.0.0/16 with public/private subnets |
| **ECS Fargate** | Container hosting | 512 CPU, 1024 MB memory |
| **Application Load Balancer** | Traffic distribution | HTTPS with SSL termination |
| **ECR Repositories** | Container images | Frontend and backend repos |
| **CloudWatch** | Monitoring & logging | CPU/memory alerts, log aggregation |
| **SNS** | Notifications | Email alerts for issues |
| **S3** | Access logs | ALB access log storage |
| **IAM Roles** | Security | Least privilege access |

### Network Architecture
- **Public Subnets**: ALB, NAT Gateway
- **Private Subnets**: ECS containers (no direct internet access)
- **Security Groups**: Restrictive ingress/egress rules
- **HTTPS Only**: HTTP redirects to HTTPS

### File Structure
```
infrastructure/
├── main.tf              # Main configuration
├── variables.tf         # Input variables
├── outputs.tf          # Output values
├── vpc.tf              # VPC and networking
├── security_groups.tf  # Security group rules
├── ecr.tf              # Container registries
├── ecs.tf              # ECS cluster and service
├── alb.tf              # Load balancer
├── monitoring.tf       # CloudWatch and SNS
└── terraform.tfvars.example
```

## 🚀 CI/CD Pipeline

### Workflow Overview

The CI/CD pipeline consists of two main workflows:

#### 1. Infrastructure Management (`.github/workflows/infrastructure.yml`)
- **Triggers**: Changes to `infrastructure/` folder
- **Stages**: Validate → Plan → Apply/Destroy
- **Features**: PR comments, manual triggers, environment protection

#### 2. Application Deployment (`.github/workflows/deploy.yml`)
- **Triggers**: Push to main branch
- **Stages**: Test → Security Scan → Build → Deploy → Notify
- **Features**: Docker builds, ECS deployment, health checks

### Pipeline Stages

```mermaid
graph LR
    A[Code Push] --> B[Tests]
    B --> C[Security Scan]
    C --> D[Build Images]
    D --> E[Push to ECR]
    E --> F[Deploy to ECS]
    F --> G[Health Check]
    G --> H[Notify Success]
```

### Security Features
- 🛡️ Trivy vulnerability scanning
- 🔒 Secrets management with GitHub Secrets
- 🏷️ Image signing and scanning
- 📊 Security scanning results in GitHub Security tab

## 📊 Monitoring & Alerts

### CloudWatch Metrics Monitored

| Metric | Threshold | Action |
|--------|-----------|--------|
| **CPU Utilization** | > 70% | Send email alert |
| **Memory Utilization** | > 80% | Send email alert |
| **Application Errors** | > 5 errors/5min | Send email alert |
| **Target Health** | < 1 healthy target | Send email alert |
| **Response Time** | > 1 second | Send email alert |

### Available Dashboards
- **Application Metrics**: CPU, memory, request count
- **Infrastructure Health**: Target health, response times
- **Application Logs**: Centralized log aggregation

### Testing Monitoring
Use the built-in stress test feature:
1. Access your dashboard
2. Click "CPU Stress Test" button
3. Monitor CloudWatch for CPU spike alerts
4. Verify email notifications

## 🔒 Security

### Security Features Implemented

#### Network Security
- Private subnets for application containers
- Security groups with minimal required access
- HTTPS-only with SSL termination at ALB
- WAF-ready architecture (can be added)

#### Application Security
- HTTP Basic Authentication in production
- Security headers (HSTS, XSS protection, etc.)
- Container security with non-root users
- Secrets management via environment variables

#### Infrastructure Security
- IAM roles with least privilege
- ECR image scanning
- VPC flow logs (optional)
- Encrypted data at rest and in transit

### Security Best Practices
1. **Regular Updates**: Keep container images updated
2. **Access Control**: Use IAM roles, not user credentials
3. **Monitoring**: Enable CloudTrail and Config
4. **Secrets**: Rotate passwords regularly
5. **Network**: Use VPC endpoints for AWS services

## 💻 Local Development

### Running Locally with Docker Compose

```bash
# Start both frontend and backend
docker-compose up -d

# View logs
docker-compose logs -f

# Stop services
docker-compose down
```

**Endpoints:**
- Frontend: http://localhost:3000
- Backend API: http://localhost:3001
- Health Check: http://localhost:3001/health

### Development with Live Reload

```bash
# Backend development
cd backend
npm install
npm run dev

# Frontend development (separate terminal)
cd frontend
npm install
npm start
```

### Environment Variables

Copy `env.example` to `.env` and configure:

```bash
# Backend
NODE_ENV=development
PORT=3001
BASIC_AUTH_USER=admin
BASIC_AUTH_PASSWORD=password123

# Frontend
REACT_APP_API_URL=http://localhost:3001
```

## 📖 Deployment Guide

### Initial Deployment

1. **Setup Prerequisites**
   - AWS account with admin access
   - Domain with DNS control
   - ACM certificate for your domain

2. **Configure GitHub Secrets**
   - See [GitHub Secrets Guide](cicd/github-secrets.md)

3. **Deploy Infrastructure**
   ```bash
   # Trigger infrastructure deployment
   git push origin main
   
   # Or manually trigger via GitHub Actions UI
   ```

4. **DNS Configuration**
   - Create CNAME record pointing to ALB DNS name
   - Wait for DNS propagation

5. **Verify Deployment**
   - Check GitHub Actions for successful deployment
   - Access application URL
   - Test basic authentication
   - Verify monitoring alerts

### Updating the Application

```bash
# Make your changes
git add .
git commit -m "Update application"
git push origin main

# GitHub Actions will automatically:
# 1. Run tests
# 2. Build new images
# 3. Deploy to ECS
# 4. Verify health checks
```

### Infrastructure Updates

```bash
# Modify files in infrastructure/
git add infrastructure/
git commit -m "Update infrastructure"
git push origin main

# The pipeline will:
# 1. Validate Terraform
# 2. Show plan in PR comments
# 3. Apply changes automatically
```

## 🔧 Troubleshooting

### Common Issues

#### 1. Deployment Fails
```bash
# Check GitHub Actions logs
# Common causes:
# - Missing secrets
# - AWS permissions
# - Resource limits
# - Invalid Terraform syntax
```

#### 2. Application Not Accessible
```bash
# Check ALB target health
aws elbv2 describe-target-health --target-group-arn <arn>

# Check ECS service status
aws ecs describe-services --cluster <cluster> --services <service>

# Check DNS resolution
nslookup your-domain.com
```

#### 3. SSL Certificate Issues
```bash
# Verify certificate status
aws acm describe-certificate --certificate-arn <arn>

# Common issues:
# - Certificate not validated
# - Wrong region (use us-east-1 for CloudFront)
# - Domain mismatch
```

#### 4. Monitoring Not Working
```bash
# Check SNS subscription
aws sns list-subscriptions

# Verify CloudWatch alarms
aws cloudwatch describe-alarms

# Test CPU alert with stress test endpoint
curl -X POST https://your-domain.com/api/stress-test
```

### Debugging Commands

```bash
# View ECS logs
aws logs tail /ecs/analytics-dashboard-staging --follow

# Check ALB access logs
aws s3 ls s3://your-alb-logs-bucket/ --recursive

# Monitor CloudWatch metrics
aws cloudwatch get-metric-statistics \
  --namespace AWS/ECS \
  --metric-name CPUUtilization \
  --dimensions Name=ServiceName,Value=analytics-dashboard-staging \
  --start-time 2023-01-01T00:00:00Z \
  --end-time 2023-01-01T01:00:00Z \
  --period 300 \
  --statistics Average
```

### Getting Help

1. **Check Logs**: Always start with application and infrastructure logs
2. **GitHub Issues**: Create an issue with error details
3. **AWS Support**: For AWS-specific issues
4. **Documentation**: Refer to individual component documentation

## 📊 Cost Estimation

### Monthly AWS Costs (Staging Environment)

| Service | Estimated Cost | Notes |
|---------|---------------|--------|
| **ECS Fargate** | $15-25 | 0.25 vCPU, 0.5 GB RAM |
| **Application Load Balancer** | $18-22 | Standard ALB pricing |
| **NAT Gateway** | $32-45 | Per AZ, includes data transfer |
| **CloudWatch** | $2-5 | Logs and metrics |
| **ECR** | $1-3 | Container storage |
| **S3** | $1-2 | ALB access logs |
| **Route 53** | $0.50 | Hosted zone |
| **SNS** | $0.10 | Email notifications |
| **Data Transfer** | $5-15 | Varies by usage |
| **Total** | **$75-120/month** | Estimate for staging |

### Cost Optimization Tips
- Use Fargate Spot for non-critical workloads
- Enable S3 lifecycle policies for log retention
- Monitor unused resources with AWS Cost Explorer
- Consider Reserved Instances for production

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

### Development Guidelines
- Follow existing code style
- Update documentation for new features
- Test changes locally before committing
- Use conventional commit messages

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- AWS for cloud infrastructure
- Terraform for Infrastructure as Code
- GitHub Actions for CI/CD
- React and Node.js communities
- Open source contributors

---

**📞 Support**: For issues or questions, please create a GitHub issue or contact the development team.

**🔗 Links**:
- [AWS ECS Documentation](https://docs.aws.amazon.com/ecs/)
- [Terraform AWS Provider](https://registry.terraform.io/providers/hashicorp/aws/latest)
- [GitHub Actions Documentation](https://docs.github.com/en/actions)
