# 📁 Project Structure

This document describes the complete project structure and the purpose of each file.

## 📋 Overview

```
sparkrock-rwc/
├── 📁 backend/                     # Node.js API application
├── 📁 frontend/                    # React dashboard application  
├── 📁 infrastructure/              # Terraform Infrastructure as Code
├── 📁 .github/workflows/           # GitHub Actions CI/CD pipelines
├── 📁 cicd/                        # CI/CD documentation
├── 📁 docs/                        # Documentation and evidence
├── 📁 scripts/                     # Deployment automation scripts
├── 🐳 docker-compose.yml           # Local development environment
├── 📄 README.md                    # Main project documentation
├── 📄 DEPLOYMENT_INSTRUCTIONS.md   # Step-by-step deployment guide
└── 📄 env.example                  # Environment variables template
```

## 🔍 Detailed Structure

### 📁 backend/ - Node.js API
```
backend/
├── 📄 package.json                 # Dependencies and scripts
├── 📄 server.js                    # Main application server
├── 🐳 Dockerfile                   # Container build instructions
└── 📁 tests/
    └── 📄 server.test.js           # Basic API tests
```

**Purpose**: RESTful API providing analytics data and health checks
- **Technologies**: Node.js, Express, Winston logging
- **Features**: Basic auth, health checks, mock analytics data, CPU stress testing
- **Security**: Helmet for security headers, input validation

### 📁 frontend/ - React Dashboard  
```
frontend/
├── 📄 package.json                 # Dependencies and build scripts
├── 🐳 Dockerfile                   # Multi-stage container build
├── 📄 nginx.conf                   # Nginx configuration for production
├── 📁 public/
│   └── 📄 index.html               # HTML template
└── 📁 src/
    ├── 📄 index.js                 # React entry point
    ├── 📄 App.js                   # Main dashboard component
    └── 📄 App.css                  # Styling and responsive design
```

**Purpose**: Modern analytics dashboard with real-time metrics
- **Technologies**: React 18, Recharts for visualization, Axios for API calls
- **Features**: Interactive charts, responsive design, auto-refresh, gradient UI
- **Performance**: Optimized builds, lazy loading, efficient re-renders

### 📁 infrastructure/ - Terraform IaC
```
infrastructure/
├── 📄 main.tf                      # Main Terraform configuration
├── 📄 variables.tf                 # Input variable definitions
├── 📄 outputs.tf                   # Output value definitions
├── 📄 vpc.tf                       # VPC and networking resources
├── 📄 security_groups.tf           # Security group rules
├── 📄 ecr.tf                       # Container registry setup
├── 📄 ecs.tf                       # ECS cluster and service
├── 📄 alb.tf                       # Application Load Balancer
├── 📄 monitoring.tf                # CloudWatch and SNS setup
└── 📄 terraform.tfvars.example     # Configuration template
```

**Purpose**: Complete AWS infrastructure provisioning
- **Architecture**: VPC with public/private subnets, ECS Fargate, ALB
- **Security**: Security groups, HTTPS-only, private container placement
- **Monitoring**: CloudWatch dashboards, 5 different alarm types, SNS notifications
- **Storage**: ECR for containers, S3 for ALB logs

### 📁 .github/workflows/ - CI/CD Pipelines
```
.github/workflows/
├── 📄 deploy.yml                   # Application deployment pipeline
└── 📄 infrastructure.yml           # Infrastructure management pipeline
```

**Purpose**: Automated CI/CD with comprehensive testing and deployment
- **Features**: Parallel testing, security scanning, automated deployments
- **Security**: Trivy vulnerability scanning, secrets management
- **Notifications**: Slack integration, email alerts, PR comments

### 📁 cicd/ - CI/CD Documentation
```
cicd/
└── 📄 github-secrets.md            # GitHub secrets configuration guide
```

**Purpose**: Detailed CI/CD setup and configuration instructions
- **Content**: Required secrets, AWS permissions, security considerations

### 📁 docs/ - Documentation
```
docs/
└── 📄 deployment-screenshots.md    # Expected deployment evidence
```

**Purpose**: Deployment verification and evidence documentation
- **Content**: Screenshot examples, verification checklists, testing procedures

### 📁 scripts/ - Automation
```
scripts/
└── 📄 deploy.sh                    # Comprehensive deployment automation
```

**Purpose**: Local deployment automation with error handling
- **Features**: Dependency checking, step-by-step deployment, verification
- **Commands**: check, validate, plan, apply, build, deploy, verify, full, destroy

## 🔧 Configuration Files

### 🐳 docker-compose.yml
- **Purpose**: Local development environment
- **Services**: Frontend (port 3000), Backend (port 3001)
- **Features**: Health checks, networking, volume mounts for development

### 📄 env.example  
- **Purpose**: Environment variables template
- **Content**: All required configuration values with examples
- **Usage**: Copy to `.env` and customize for local development

### 📄 README.md
- **Purpose**: Comprehensive project documentation
- **Sections**: Architecture, deployment, monitoring, troubleshooting
- **Audience**: Developers, DevOps engineers, system administrators

### 📄 DEPLOYMENT_INSTRUCTIONS.md
- **Purpose**: Step-by-step deployment guide
- **Methods**: GitHub Actions (automated) and manual deployment
- **Content**: Prerequisites, configuration, verification, troubleshooting

## 🏗️ Architecture Components

### Network Architecture
```
Internet → Route 53 → ALB (Public Subnets) → ECS Containers (Private Subnets)
                   ↓
               CloudWatch ← SNS → Email Alerts
```

### Container Architecture  
```
Frontend Container (Nginx + React) ←→ Backend Container (Node.js + Express)
        ↓                                      ↓
    Port 80                                Port 3001
        ↓                                      ↓
Frontend Target Group                  Backend Target Group
        ↓                                      ↓
          Application Load Balancer
```

### CI/CD Architecture
```
GitHub Repository → GitHub Actions → AWS ECR → ECS Fargate
        ↓                    ↓           ↓
   Pull Requests     Infrastructure   Container
        ↓                Pipeline      Images  
   PR Comments      → Terraform →  → ECS Service
```

## 📊 Resource Dependencies

### Infrastructure Dependencies
1. **VPC** → Subnets → Security Groups
2. **ECR** → ECS Task Definition → ECS Service  
3. **ALB** → Target Groups → ECS Service
4. **CloudWatch** → SNS → Email Subscriptions
5. **IAM Roles** → ECS Task Execution

### Application Dependencies
1. **Backend** → Database (mock data) → API Endpoints
2. **Frontend** → Backend API → Chart Libraries → UI Components
3. **Load Balancer** → Health Checks → Service Discovery

### CI/CD Dependencies
1. **GitHub Secrets** → AWS Credentials → Resource Deployment
2. **Terraform State** → Infrastructure Changes → Application Deployment
3. **Container Images** → ECR → ECS Service Updates

## 🔒 Security Considerations

### Network Security
- Private subnets for application containers
- NAT Gateway for outbound internet access
- Security groups with minimal required ports
- HTTPS-only with automatic HTTP redirect

### Application Security  
- Basic authentication in production
- Security headers via Helmet.js
- Non-root container users
- Environment variable secrets management

### Infrastructure Security
- IAM roles with least privilege access
- ECR vulnerability scanning
- Encrypted data at rest and in transit
- Access logging for audit trails

## 📈 Monitoring & Observability

### Metrics Collected
- **Infrastructure**: CPU, memory, network, disk
- **Application**: Response times, error rates, request counts
- **Business**: User analytics, conversion rates, revenue metrics

### Alerting Strategy
- **Immediate**: Critical failures, security issues
- **Warning**: Performance degradation, resource exhaustion  
- **Informational**: Deployment notifications, scaling events

### Log Management
- **Application Logs**: Centralized via CloudWatch
- **Infrastructure Logs**: VPC Flow Logs, ALB Access Logs
- **Audit Logs**: CloudTrail for API calls

This structure provides a complete, production-ready solution for deploying and managing a scalable web application with comprehensive monitoring and automated operations.
