# 🚀 Analytics Dashboard - Deployment Instructions

This guide will walk you through deploying the Analytics Dashboard from scratch to AWS.

## 📋 Pre-Deployment Checklist

### 1. Prerequisites
- [ ] AWS Account with admin access
- [ ] Domain name with DNS control  
- [ ] GitHub account with repository
- [ ] Local development tools (optional)

### 2. Required Information
Gather this information before starting:

| Item | Description | Example |
|------|-------------|---------|
| **Domain Name** | Your dashboard domain | `analytics.yourdomain.com` |
| **Email Address** | For alerts | `admin@yourdomain.com` |
| **AWS Region** | Deployment region | `us-east-1` |
| **Basic Auth Password** | Dashboard password | `SecurePassword123!` |

## 🎯 Deployment Methods

Choose your preferred deployment method:

### Option A: Automated GitHub Actions (Recommended)
- ✅ Fully automated
- ✅ Best practices included
- ✅ Production ready
- ⚠️ Requires GitHub setup

### Option B: Manual Deployment Script
- ✅ Local control
- ✅ Step-by-step guidance
- ⚠️ Requires local tools
- ⚠️ Manual process

## 🚀 Option A: GitHub Actions Deployment

### Step 1: Fork/Clone Repository

```bash
# Clone the repository
git clone <repository-url>
cd analytics-dashboard

# Or fork on GitHub and clone your fork
```

### Step 2: Setup AWS Certificate

1. **Request ACM Certificate** (AWS Console → Certificate Manager):
   ```
   Domain: analytics.yourdomain.com
   Validation: DNS
   ```

2. **Add DNS validation records** to your domain
3. **Wait for validation** (usually 5-30 minutes)
4. **Copy certificate ARN** for later use

### Step 3: Configure GitHub Secrets

Go to GitHub repository → Settings → Secrets and variables → Actions

Add these secrets:

| Secret Name | Value | Notes |
|-------------|-------|-------|
| `AWS_ACCESS_KEY_ID` | Your AWS access key | Create IAM user with admin access |
| `AWS_SECRET_ACCESS_KEY` | Your AWS secret key | Keep this secure |
| `DOMAIN_NAME` | `analytics.yourdomain.com` | Your actual domain |
| `CERTIFICATE_ARN` | `arn:aws:acm:us-east-1:123...` | From Step 2 |
| `BASIC_AUTH_USER` | `admin` | Dashboard username |
| `BASIC_AUTH_PASSWORD` | `SecurePassword123!` | Strong password |
| `ALERT_EMAIL` | `admin@yourdomain.com` | Your email |

**Optional:**
| Secret Name | Value | Notes |
|-------------|-------|-------|
| `SLACK_WEBHOOK_URL` | `https://hooks.slack.com/...` | For Slack notifications |

### Step 4: Deploy Infrastructure

1. **Trigger Infrastructure Deployment**:
   ```bash
   git add .
   git commit -m "Initial deployment"
   git push origin main
   ```

2. **Monitor GitHub Actions**:
   - Go to Actions tab in GitHub
   - Watch "Infrastructure Management" workflow
   - Verify all steps complete successfully

3. **Check Terraform Outputs**:
   - Note the ALB DNS name from workflow output
   - Copy CloudWatch dashboard URL

### Step 5: Configure DNS

1. **Create CNAME Record**:
   ```
   Type: CNAME
   Name: analytics
   Value: your-alb-dns-name.elb.amazonaws.com
   TTL: 300
   ```

2. **Wait for DNS Propagation** (5-30 minutes):
   ```bash
   nslookup analytics.yourdomain.com
   ```

### Step 6: Deploy Application

The application will deploy automatically after infrastructure is ready.

1. **Monitor Deployment Workflow**:
   - GitHub Actions → "Deploy Analytics Dashboard"
   - Watch all steps complete

2. **Verify Container Images**:
   - AWS Console → ECR
   - Confirm images are pushed

### Step 7: Verify Deployment

1. **Access Application**:
   ```
   URL: https://analytics.yourdomain.com
   Username: admin
   Password: [your-basic-auth-password]
   ```

2. **Test Monitoring**:
   - Click "CPU Stress Test" button
   - Check email for CloudWatch alert
   - Verify dashboard updates

## 🛠️ Option B: Manual Deployment

### Step 1: Setup Local Environment

```bash
# Install dependencies
# - Terraform >= 1.6.0
# - AWS CLI
# - Docker

# Configure AWS CLI
aws configure
```

### Step 2: Clone and Setup

```bash
git clone <repository-url>
cd analytics-dashboard

# Make deployment script executable
chmod +x scripts/deploy.sh

# Check dependencies
./scripts/deploy.sh check
```

### Step 3: Configure Infrastructure

```bash
# Create terraform.tfvars
cd infrastructure
cp terraform.tfvars.example terraform.tfvars

# Edit terraform.tfvars with your values
nano terraform.tfvars
```

**Required terraform.tfvars values**:
```hcl
aws_region = "us-east-1"
environment = "staging"
project_name = "analytics-dashboard"
domain_name = "analytics.yourdomain.com"
certificate_arn = "arn:aws:acm:us-east-1:123456789012:certificate/your-cert-id"
basic_auth_user = "admin"
basic_auth_password = "SecurePassword123!"
alert_email = "admin@yourdomain.com"
```

### Step 4: Deploy Infrastructure

```bash
# Plan infrastructure
./scripts/deploy.sh plan

# Review the plan, then apply
./scripts/deploy.sh apply
```

### Step 5: Build and Deploy Application

```bash
# Build and push Docker images
./scripts/deploy.sh build

# Deploy to ECS
./scripts/deploy.sh deploy

# Verify deployment
./scripts/deploy.sh verify
```

### Step 6: Complete DNS Setup

Configure your domain's DNS as described in Option A, Step 5.

## 🔍 Post-Deployment Verification

### Application Access
1. Navigate to `https://your-domain.com`
2. Enter basic auth credentials
3. Verify dashboard loads with data
4. Test auto-refresh functionality

### Monitoring Setup
1. **CloudWatch Dashboard**: Check AWS Console → CloudWatch → Dashboards
2. **Alarms**: Verify 5 alarms are created and OK
3. **Email Alerts**: Confirm SNS subscription
4. **Test Alerts**: Use CPU stress test feature

### Security Verification
1. **HTTPS**: Confirm HTTP redirects to HTTPS
2. **SSL Certificate**: Verify valid certificate
3. **Authentication**: Test basic auth protection
4. **Network**: Confirm containers in private subnets

## 🔧 Troubleshooting

### Common Issues

#### 1. Certificate Validation Fails
```bash
# Check certificate status
aws acm describe-certificate --certificate-arn your-arn

# Common fixes:
# - Ensure DNS validation records are added
# - Wait longer for DNS propagation
# - Use correct domain name format
```

#### 2. GitHub Actions Fail
```bash
# Check logs in GitHub Actions
# Common issues:
# - Missing secrets
# - Incorrect AWS permissions
# - Invalid certificate ARN
# - Terraform syntax errors
```

#### 3. Application Won't Load
```bash
# Check ECS service health
aws ecs describe-services --cluster your-cluster --services your-service

# Check ALB target health
aws elbv2 describe-target-health --target-group-arn your-target-group-arn

# Common fixes:
# - Wait for container startup (2-3 minutes)
# - Check security group rules
# - Verify image builds completed
```

#### 4. DNS Not Resolving
```bash
# Test DNS resolution
nslookup your-domain.com
dig your-domain.com

# Common fixes:
# - Wait for DNS propagation (up to 48 hours)
# - Verify CNAME record is correct
# - Check domain registrar settings
```

### Getting Help

1. **Check Logs**: 
   - GitHub Actions logs
   - CloudWatch logs
   - ECS service events

2. **Verify Resources**:
   ```bash
   # List all created resources
   aws resourcegroupstaggingapi get-resources --tag-filters Key=Project,Values=analytics-dashboard
   ```

3. **Contact Support**:
   - Create GitHub issue with error details
   - Include logs and screenshots
   - Specify deployment method used

## 🧹 Cleanup

To remove all resources:

### GitHub Actions Method
1. Go to Actions → Infrastructure Management
2. Run workflow with "destroy" action
3. Confirm destruction in workflow logs

### Manual Method
```bash
./scripts/deploy.sh destroy
```

**Warning**: This will delete all infrastructure and data!

## 📊 Cost Management

### Expected Monthly Costs
- **Staging Environment**: $75-120/month
- **Production Environment**: $150-300/month

### Cost Optimization
- Use Fargate Spot for development
- Enable S3 lifecycle policies
- Monitor with AWS Cost Explorer
- Set up billing alerts

## 🎉 Success Criteria

Deployment is successful when:

- ✅ Application accessible via HTTPS
- ✅ Basic authentication working
- ✅ Dashboard displaying metrics
- ✅ CloudWatch alerts configured
- ✅ Email notifications working
- ✅ Infrastructure as code deployed
- ✅ CI/CD pipeline functional

## 📚 Next Steps

After successful deployment:

1. **Customize Application**: Modify dashboard metrics and UI
2. **Production Setup**: Deploy to production environment
3. **Monitoring**: Set up additional monitoring and logging
4. **Security**: Implement WAF and additional security measures
5. **Backup**: Set up automated backups
6. **Documentation**: Create operational runbooks

---

**🎯 Quick Start Summary**:
1. Set up AWS certificate
2. Configure GitHub secrets  
3. Push to main branch
4. Configure DNS
5. Access your dashboard!

For detailed support, see [README.md](README.md) or create a GitHub issue.
