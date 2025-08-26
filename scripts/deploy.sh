#!/bin/bash

# Analytics Dashboard Deployment Script
# This script helps deploy the infrastructure and application

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Configuration
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(dirname "$SCRIPT_DIR")"
TERRAFORM_DIR="$PROJECT_ROOT/infrastructure"

# Functions
log_info() {
    echo -e "${GREEN}[INFO]${NC} $1"
}

log_warn() {
    echo -e "${YELLOW}[WARN]${NC} $1"
}

log_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

check_dependencies() {
    log_info "Checking dependencies..."
    
    if ! command -v terraform &> /dev/null; then
        log_error "Terraform is not installed. Please install Terraform >= 1.6.0"
        exit 1
    fi
    
    if ! command -v aws &> /dev/null; then
        log_error "AWS CLI is not installed. Please install and configure AWS CLI"
        exit 1
    fi
    
    if ! command -v docker &> /dev/null; then
        log_error "Docker is not installed. Please install Docker"
        exit 1
    fi
    
    log_info "All dependencies found ✓"
}

check_aws_credentials() {
    log_info "Checking AWS credentials..."
    
    if ! aws sts get-caller-identity &> /dev/null; then
        log_error "AWS credentials not configured. Please run 'aws configure'"
        exit 1
    fi
    
    AWS_ACCOUNT=$(aws sts get-caller-identity --query Account --output text)
    AWS_REGION=$(aws configure get region)
    
    log_info "AWS Account: $AWS_ACCOUNT"
    log_info "AWS Region: $AWS_REGION ✓"
}

validate_terraform() {
    log_info "Validating Terraform configuration..."
    
    cd "$TERRAFORM_DIR"
    
    terraform fmt -check || {
        log_warn "Terraform files are not formatted. Running terraform fmt..."
        terraform fmt
    }
    
    terraform init -upgrade
    terraform validate
    
    log_info "Terraform configuration is valid ✓"
}

create_tfvars() {
    local tfvars_file="$TERRAFORM_DIR/terraform.tfvars"
    
    if [[ -f "$tfvars_file" ]]; then
        log_info "terraform.tfvars already exists"
        return
    fi
    
    log_info "Creating terraform.tfvars from example..."
    
    if [[ ! -f "$TERRAFORM_DIR/terraform.tfvars.example" ]]; then
        log_error "terraform.tfvars.example not found"
        exit 1
    fi
    
    cp "$TERRAFORM_DIR/terraform.tfvars.example" "$tfvars_file"
    
    log_warn "Please edit $tfvars_file with your configuration before deploying"
    log_warn "Required values: domain_name, certificate_arn, basic_auth_password, alert_email"
}

plan_infrastructure() {
    log_info "Planning infrastructure changes..."
    
    cd "$TERRAFORM_DIR"
    
    if [[ ! -f "terraform.tfvars" ]]; then
        log_error "terraform.tfvars not found. Please create it first."
        exit 1
    fi
    
    terraform plan -out=tfplan
    
    log_info "Terraform plan created successfully ✓"
    log_warn "Review the plan above before applying"
}

apply_infrastructure() {
    log_info "Applying infrastructure changes..."
    
    cd "$TERRAFORM_DIR"
    
    if [[ ! -f "tfplan" ]]; then
        log_error "No plan file found. Please run plan first."
        exit 1
    fi
    
    terraform apply tfplan
    
    log_info "Infrastructure deployed successfully ✓"
    
    # Show outputs
    log_info "Infrastructure outputs:"
    terraform output
}

build_and_push_images() {
    log_info "Building and pushing Docker images..."
    
    # Get ECR URLs from Terraform outputs
    cd "$TERRAFORM_DIR"
    BACKEND_ECR=$(terraform output -raw ecr_backend_repository_url)
    FRONTEND_ECR=$(terraform output -raw ecr_frontend_repository_url)
    AWS_REGION=$(terraform output -raw aws_region || echo "us-east-1")
    
    log_info "Backend ECR: $BACKEND_ECR"
    log_info "Frontend ECR: $FRONTEND_ECR"
    
    # Login to ECR
    aws ecr get-login-password --region $AWS_REGION | docker login --username AWS --password-stdin $BACKEND_ECR
    
    # Build and push backend
    log_info "Building backend image..."
    cd "$PROJECT_ROOT/backend"
    docker build -t $BACKEND_ECR:latest .
    docker push $BACKEND_ECR:latest
    
    # Build and push frontend
    log_info "Building frontend image..."
    cd "$PROJECT_ROOT/frontend"
    docker build -t $FRONTEND_ECR:latest .
    docker push $FRONTEND_ECR:latest
    
    log_info "Images pushed successfully ✓"
}

update_ecs_service() {
    log_info "Updating ECS service..."
    
    cd "$TERRAFORM_DIR"
    CLUSTER_NAME=$(terraform output -raw ecs_cluster_name)
    SERVICE_NAME=$(terraform output -raw ecs_service_name)
    
    aws ecs update-service \
        --cluster $CLUSTER_NAME \
        --service $SERVICE_NAME \
        --force-new-deployment
    
    log_info "Waiting for service to stabilize..."
    aws ecs wait services-stable \
        --cluster $CLUSTER_NAME \
        --services $SERVICE_NAME
    
    log_info "ECS service updated successfully ✓"
}

verify_deployment() {
    log_info "Verifying deployment..."
    
    cd "$TERRAFORM_DIR"
    APP_URL=$(terraform output -raw application_url)
    
    log_info "Application URL: $APP_URL"
    
    # Test health endpoint
    if curl -s -f "$APP_URL/health" > /dev/null; then
        log_info "Health check passed ✓"
    else
        log_warn "Health check failed - application may still be starting"
    fi
    
    # Show service status
    CLUSTER_NAME=$(terraform output -raw ecs_cluster_name)
    SERVICE_NAME=$(terraform output -raw ecs_service_name)
    
    aws ecs describe-services \
        --cluster $CLUSTER_NAME \
        --services $SERVICE_NAME \
        --query 'services[0].{Status:status,Running:runningCount,Desired:desiredCount}'
}

show_usage() {
    cat << EOF
Analytics Dashboard Deployment Script

Usage: $0 [COMMAND]

Commands:
    check        Check dependencies and AWS configuration
    validate     Validate Terraform configuration
    plan         Plan infrastructure changes
    apply        Apply infrastructure changes
    build        Build and push Docker images
    deploy       Deploy application to ECS
    verify       Verify deployment
    full         Run complete deployment (plan, apply, build, deploy)
    destroy      Destroy infrastructure (use with caution)
    help         Show this help message

Examples:
    $0 check                 # Check prerequisites
    $0 full                  # Complete deployment
    $0 plan                  # Plan infrastructure changes
    $0 apply                 # Apply planned changes
    $0 verify                # Verify deployment status

EOF
}

destroy_infrastructure() {
    log_warn "WARNING: This will destroy all infrastructure!"
    read -p "Are you sure you want to continue? (yes/no): " -r
    
    if [[ ! $REPLY =~ ^yes$ ]]; then
        log_info "Cancelled"
        exit 0
    fi
    
    log_info "Destroying infrastructure..."
    
    cd "$TERRAFORM_DIR"
    terraform destroy -auto-approve
    
    log_info "Infrastructure destroyed"
}

# Main script logic
case "${1:-}" in
    check)
        check_dependencies
        check_aws_credentials
        ;;
    validate)
        check_dependencies
        validate_terraform
        ;;
    plan)
        check_dependencies
        check_aws_credentials
        validate_terraform
        create_tfvars
        plan_infrastructure
        ;;
    apply)
        check_dependencies
        check_aws_credentials
        apply_infrastructure
        ;;
    build)
        check_dependencies
        check_aws_credentials
        build_and_push_images
        ;;
    deploy)
        check_dependencies
        check_aws_credentials
        update_ecs_service
        ;;
    verify)
        check_dependencies
        check_aws_credentials
        verify_deployment
        ;;
    full)
        check_dependencies
        check_aws_credentials
        validate_terraform
        create_tfvars
        
        log_warn "Please review and edit terraform.tfvars before continuing"
        read -p "Press Enter to continue with deployment..."
        
        plan_infrastructure
        apply_infrastructure
        build_and_push_images
        update_ecs_service
        verify_deployment
        
        log_info "🎉 Full deployment completed successfully!"
        ;;
    destroy)
        check_dependencies
        check_aws_credentials
        destroy_infrastructure
        ;;
    help|--help|-h)
        show_usage
        ;;
    "")
        show_usage
        ;;
    *)
        log_error "Unknown command: $1"
        show_usage
        exit 1
        ;;
esac
