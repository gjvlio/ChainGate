#!/bin/bash

# ChainGate Demo Automation Script
# This script helps set up and run a demonstration of ChainGate

set -e  # Exit on error

# Colors for output
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Function to print colored messages
print_step() {
    echo -e "${BLUE}==>${NC} ${GREEN}$1${NC}"
}

print_warning() {
    echo -e "${YELLOW}WARNING:${NC} $1"
}

print_error() {
    echo -e "\033[0;31mERROR:${NC} $1"
    exit 1
}

# Check if we're in the ChainGate directory
if [ ! -f "package.json" ]; then
    print_error "Please run this script from the ChainGate root directory"
fi

print_step "ChainGate Demo Setup Script"
echo ""

# Step 1: Check prerequisites
print_step "Step 1: Checking prerequisites..."

# Check Node.js
if ! command -v node &> /dev/null; then
    print_error "Node.js is not installed. Please install Node.js 18+ first."
fi
echo "✓ Node.js $(node --version)"

# Check pnpm
if ! command -v pnpm &> /dev/null; then
    print_warning "pnpm is not installed. Attempting to install..."
    npm install -g pnpm
fi
echo "✓ pnpm $(pnpm --version)"

# Check Redis
if ! command -v redis-server &> /dev/null; then
    print_error "Redis is not installed. Please install Redis first."
fi
echo "✓ Redis installed"

# Check if Redis is running
if ! redis-cli ping &> /dev/null; then
    print_warning "Redis is not running. Starting Redis..."
    redis-server --daemonize yes
    sleep 2
    if ! redis-cli ping &> /dev/null; then
        print_error "Failed to start Redis. Please start it manually with: redis-server"
    fi
fi
echo "✓ Redis is running"

echo ""

# Step 2: Install dependencies
print_step "Step 2: Installing dependencies..."

if [ ! -d "node_modules" ]; then
    echo "Installing root dependencies..."
    pnpm install
fi

if [ ! -d "apps/backend/node_modules" ]; then
    echo "Installing backend dependencies..."
    cd apps/backend
    pnpm install
    cd ../..
fi

if [ ! -d "apps/frontend/node_modules" ]; then
    echo "Installing frontend dependencies..."
    cd apps/frontend
    pnpm install
    cd ../..
fi

if [ ! -d "apps/demo-client/node_modules" ]; then
    echo "Installing demo client dependencies..."
    cd apps/demo-client
    pnpm install
    cd ../..
fi

echo "✓ All dependencies installed"
echo ""

# Step 3: Check environment files
print_step "Step 3: Checking environment configuration..."

if [ ! -f "apps/backend/.env" ]; then
    print_error "Backend .env file not found. Please create apps/backend/.env with required configuration."
fi
echo "✓ Backend .env exists"

if [ ! -f "apps/demo-client/.env" ]; then
    print_warning "Demo client .env not found. You'll need to configure it manually."
    echo "Please add CLIENT_ID and CLIENT_SECRET after creating an OAuth app in the dashboard."
else
    echo "✓ Demo client .env exists"
fi

echo ""

# Step 4: Display demo instructions
print_step "Step 4: Ready to start demo!"
echo ""
echo "To run the full ChainGate demo, you need to start services in separate terminals:"
echo ""
echo "Terminal 1 - Backend:"
echo "  cd apps/backend && pnpm run dev"
echo ""
echo "Terminal 2 - Frontend:"
echo "  cd apps/frontend && pnpm run dev"
echo ""
echo "Terminal 3 - Demo Client (after creating OAuth app):"
echo "  cd apps/demo-client && pnpm start"
echo ""
echo "Then follow the demo flow in DEMO_FLOW.md or detailed script in DEMO_SCRIPT.md"
echo ""

# Ask user if they want to start services now
read -p "Do you want to start all services now in this terminal? (y/N) " -n 1 -r
echo ""

if [[ $REPLY =~ ^[Yy]$ ]]; then
    print_step "Starting all services..."
    echo ""
    echo "This will run all services in the background."
    echo "Use 'pkill -f node' to stop all Node.js processes when done."
    echo ""
    
    # Start backend
    print_step "Starting backend on http://localhost:3000"
    cd apps/backend
    pnpm run dev > ../../logs/backend.log 2>&1 &
    BACKEND_PID=$!
    cd ../..
    echo "Backend PID: $BACKEND_PID"
    
    # Wait for backend to start
    sleep 3
    
    # Start frontend
    print_step "Starting frontend on http://localhost:5173"
    cd apps/frontend
    pnpm run dev > ../../logs/frontend.log 2>&1 &
    FRONTEND_PID=$!
    cd ../..
    echo "Frontend PID: $FRONTEND_PID"
    
    # Wait for frontend to start
    sleep 3
    
    echo ""
    print_step "Services started!"
    echo ""
    echo "Backend PID: $BACKEND_PID (logs: logs/backend.log)"
    echo "Frontend PID: $FRONTEND_PID (logs: logs/frontend.log)"
    echo ""
    echo "Visit http://localhost:5173 to start the demo!"
    echo ""
    echo "To stop services, run:"
    echo "  kill $BACKEND_PID $FRONTEND_PID"
    echo ""
    
    # Save PIDs to file for easy cleanup
    mkdir -p logs
    echo "$BACKEND_PID" > logs/backend.pid
    echo "$FRONTEND_PID" > logs/frontend.pid
    
else
    print_step "Demo setup complete!"
    echo ""
    echo "Start services manually as shown above, then follow:"
    echo "  - Quick reference: DEMO_FLOW.md"
    echo "  - Detailed script: DEMO_SCRIPT.md"
    echo ""
fi

# Step 5: Provide quick access commands
echo "Quick commands:"
echo "  View backend logs:  tail -f logs/backend.log"
echo "  View frontend logs: tail -f logs/frontend.log"
echo "  Stop all services:  kill \$(cat logs/backend.pid) \$(cat logs/frontend.pid)"
echo "  Run attack simulation: node apps/backend/scripts/simulate-attack.js"
echo ""

print_step "Happy demoing! 🚀"
