#!/bin/bash

################################################################################
# EduNet One-Click Installation Script for Ubuntu
# This script automates the deployment of EduNet on Ubuntu
################################################################################

set -e  # Exit on error

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Configuration variables
EDUNET_USER="edunet"
EDUNET_HOME="/home/$EDUNET_USER"
EDUNET_DIR="$EDUNET_HOME/edunet"
SERVER_PORT=5000
CLIENT_PORT=5173
NGINX_PORT=80
APP_IP="192.168.1.100"

################################################################################
# Helper Functions
################################################################################

print_info() {
    echo -e "${GREEN}[INFO]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

check_root() {
    if [ "$EUID" -ne 0 ]; then
        print_error "Please run as root (sudo)"
        exit 1
    fi
}

check_ubuntu() {
    if [ ! -f /etc/os-release ]; then
        print_error "Cannot detect OS"
        exit 1
    fi
    . /etc/os-release
    if [[ "$ID" != "ubuntu" ]]; then
        print_error "This script is designed for Ubuntu only"
        exit 1
    fi
    print_info "Detected Ubuntu $VERSION_ID"
}

################################################################################
# Installation Functions
################################################################################

install_dependencies() {
    print_info "Installing system dependencies..."
    apt update && apt upgrade -y
    apt install -y curl git nginx certbot python3-certbot-nginx build-essential ufw
}

install_nodejs() {
    print_info "Installing Node.js 18.x..."
    curl -fsSL https://deb.nodesource.com/setup_18.x | bash -
    apt install -y nodejs
    
    # Verify installation
    NODE_VERSION=$(node -v)
    NPM_VERSION=$(npm -v)
    print_info "Node.js version: $NODE_VERSION"
    print_info "NPM version: $NPM_VERSION"
}

create_user() {
    print_info "Creating EduNet user..."
    if id "$EDUNET_USER" &>/dev/null; then
        print_warning "User $EDUNET_USER already exists"
    else
        adduser --disabled-password --gecos "" $EDUNET_USER
        usermod -aG sudo $EDUNET_USER
        print_info "User $EDUNET_USER created"
    fi
}

clone_project() {
    print_info "Cloning EduNet project..."
    
    # Check if project already exists
    if [ -d "$EDUNET_DIR" ]; then
        print_warning "Project directory already exists at $EDUNET_DIR"
        read -p "Do you want to remove it and reclone? (y/n): " -n 1 -r
        echo
        if [[ $REPLY =~ ^[Yy]$ ]]; then
            rm -rf "$EDUNET_DIR"
        else
            print_info "Using existing project directory"
            return
        fi
    fi
    
    # Ask for project source
    echo "Choose project source:"
    echo "1) Git repository"
    echo "2) Local directory"
    echo "3) Skip (project already cloned)"
    read -p "Enter choice (1-3): " choice
    
    case $choice in
        1)
            read -p "Enter Git repository URL: " git_url
            sudo -u $EDUNET_USER git clone "$git_url" "$EDUNET_DIR"
            ;;
        2)
            read -p "Enter local directory path: " local_path
            sudo -u $EDUNET_USER cp -r "$local_path" "$EDUNET_DIR"
            ;;
        3)
            print_info "Skipping project clone"
            ;;
        *)
            print_error "Invalid choice"
            exit 1
            ;;
    esac
}

install_project_dependencies() {
    print_info "Installing project dependencies..."
    
    if [ ! -d "$EDUNET_DIR" ]; then
        print_error "Project directory not found at $EDUNET_DIR"
        exit 1
    fi
    
    # Install server dependencies
    print_info "Installing server dependencies..."
    cd "$EDUNET_DIR/server"
    sudo -u $EDUNET_USER npm install
    
    # Install client dependencies
    print_info "Installing client dependencies..."
    cd "$EDUNET_DIR/client"
    sudo -u $EDUNET_USER npm install
}

configure_environment() {
    print_info "Configuring environment..."
    
    # Create .env file
    ENV_FILE="$EDUNET_DIR/server/.env"
    
    if [ -f "$ENV_FILE" ]; then
        print_warning ".env file already exists"
        read -p "Do you want to overwrite it? (y/n): " -n 1 -r
        echo
        if [[ ! $REPLY =~ ^[Yy]$ ]]; then
            print_info "Keeping existing .env file"
            return
        fi
    fi
    
    # Generate JWT secret
    JWT_SECRET=$(openssl rand -base64 32)
    
    # Ask for configuration
    read -p "Enter server IP address [$APP_IP]: " input_ip
    APP_IP=${input_ip:-$APP_IP}
    
    read -p "Enter server port [$SERVER_PORT]: " input_port
    SERVER_PORT=${input_port:-$SERVER_PORT}
    
    # Create .env file
    sudo -u $EDUNET_USER tee "$ENV_FILE" > /dev/null <<EOF
# Server
PORT=$SERVER_PORT
NODE_ENV=production

# Base de données
DATABASE_PATH=./data

# JWT Secret
JWT_SECRET=$JWT_SECRET

# Email (optionnel)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=
SMTP_PASS=
SMTP_FROM=EduNet <noreply@edunet.com>

# URL de l'application
APP_URL=http://$APP_IP
CLIENT_URL=http://$APP_IP

# CORS
CORS_ORIGIN=http://$APP_IP
EOF
    
    print_info "Environment configured"
}

build_client() {
    print_info "Building client..."
    cd "$EDUNET_DIR/client"
    sudo -u $EDUNET_USER npm run build
}

install_pm2() {
    print_info "Installing PM2..."
    npm install -g pm2
}

configure_pm2() {
    print_info "Configuring PM2..."
    
    # Stop existing processes if any
    pm2 delete edunet-server 2>/dev/null || true
    pm2 delete edunet-client 2>/dev/null || true
    
    # Start server
    cd "$EDUNET_DIR"
    sudo -u $EDUNET_USER pm2 start server/index.js --name edunet-server
    
    # Start client
    sudo -u $EDUNET_USER pm2 serve "$EDUNET_DIR/client/dist" $CLIENT_PORT --name edunet-client --spa
    
    # Save PM2 configuration
    sudo -u $EDUNET_USER pm2 save
    
    # Setup PM2 startup
    pm2 startup systemd -u $EDUNET_USER --hp /home/$EDUNET_USER
    
    print_info "PM2 configured"
}

configure_nginx() {
    print_info "Configuring Nginx..."
    
    # Create Nginx configuration
    cat > /etc/nginx/sites-available/edunet <<EOF
server {
    listen $NGINX_PORT;
    server_name $APP_IP;

    # Client (React)
    location / {
        proxy_pass http://localhost:$CLIENT_PORT;
        proxy_http_version 1.1;
        proxy_set_header Upgrade \$http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host \$host;
        proxy_cache_bypass \$http_upgrade;
    }

    # API (Node.js)
    location /api {
        proxy_pass http://localhost:$SERVER_PORT;
        proxy_http_version 1.1;
        proxy_set_header Upgrade \$http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host \$host;
        proxy_cache_bypass \$http_upgrade;
    }

    # WebSocket
    location /socket.io {
        proxy_pass http://localhost:$SERVER_PORT;
        proxy_http_version 1.1;
        proxy_set_header Upgrade \$http_upgrade;
        proxy_set_header Connection "upgrade";
        proxy_set_header Host \$host;
        proxy_cache_bypass \$http_upgrade;
    }
}
EOF
    
    # Enable site
    ln -sf /etc/nginx/sites-available/edunet /etc/nginx/sites-enabled/
    
    # Remove default site
    rm -f /etc/nginx/sites-enabled/default
    
    # Test configuration
    nginx -t
    
    # Restart Nginx
    systemctl restart nginx
    systemctl enable nginx
    
    print_info "Nginx configured"
}

configure_firewall() {
    print_info "Configuring firewall (UFW)..."
    
    # Reset UFW
    ufw --force reset
    
    # Allow SSH
    ufw allow 22/tcp
    
    # Allow HTTP
    ufw allow $NGINX_PORT/tcp
    
    # Allow HTTPS
    ufw allow 443/tcp
    
    # Allow local network
    ufw allow from 192.168.0.0/16
    ufw allow from 10.0.0.0/8
    ufw allow from 172.16.0.0/12
    
    # Enable firewall
    ufw --force enable
    
    print_info "Firewall configured"
}

configure_ssl() {
    print_info "SSL Configuration"
    echo "Choose SSL option:"
    echo "1) Let's Encrypt (requires domain name)"
    echo "2) Self-signed certificate"
    echo "3) Skip SSL"
    read -p "Enter choice (1-3): " ssl_choice
    
    case $ssl_choice in
        1)
            read -p "Enter domain name: " domain_name
            certbot --nginx -d "$domain_name"
            ;;
        2)
            openssl req -x509 -nodes -days 365 -newkey rsa:2048 \
                -keyout /etc/ssl/private/edunet-selfsigned.key \
                -out /etc/ssl/certs/edunet-selfsigned.crt
            
            # Update Nginx config for SSL
            sed -i "s/listen $NGINX_PORT;/listen $NGINX_PORT ssl;/" /etc/nginx/sites-available/edunet
            sed -i "/server_name $APP_IP;/a\    ssl_certificate /etc/ssl/certs/edunet-selfsigned.crt;\n    ssl_certificate_key /etc/ssl/private/edunet-selfsigned.key;" /etc/nginx/sites-available/edunet
            nginx -t
            systemctl restart nginx
            ;;
        3)
            print_info "Skipping SSL configuration"
            ;;
        *)
            print_error "Invalid choice"
            ;;
    esac
}

create_admin_user() {
    print_info "Creating admin user..."
    
    # This would typically be done through the API or database
    print_warning "Please create an admin user through the web interface after installation"
    print_info "Access the interface at: http://$APP_IP"
}

print_summary() {
    print_info "=========================================="
    print_info "EduNet Installation Complete!"
    print_info "=========================================="
    echo ""
    echo "Access URLs:"
    echo "  Web Interface: http://$APP_IP"
    echo "  API: http://$APP_IP/api"
    echo ""
    echo "Useful Commands:"
    echo "  PM2 status: pm2 status"
    echo "  PM2 logs: pm2 logs"
    echo "  Nginx status: systemctl status nginx"
    echo "  Firewall status: ufw status"
    echo ""
    echo "Next Steps:"
    echo "  1. Access the web interface"
    echo "  2. Create an admin user"
    echo "  3. Configure pfSense integration (see guide)"
    echo "  4. Configure Squid proxy (see guide)"
    echo ""
}

################################################################################
# Main Installation Process
################################################################################

main() {
    print_info "Starting EduNet installation..."
    print_info "=========================================="
    
    check_root
    check_ubuntu
    
    install_dependencies
    install_nodejs
    create_user
    clone_project
    install_project_dependencies
    configure_environment
    build_client
    install_pm2
    configure_pm2
    configure_nginx
    configure_firewall
    configure_ssl
    create_admin_user
    
    print_summary
}

# Run main function
main
