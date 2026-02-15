# Use Node.js LTS version
FROM node:18-alpine

# Set working directory
WORKDIR /app

# Copy package.json and package-lock.json first (for better caching)
COPY package*.json ./

# Install dependencies (including devDependencies if needed)
RUN npm ci

# Copy the rest of the backend code
COPY . .

# Expose the backend port
EXPOSE 5000

# Set environment variables (optional)
ENV NODE_ENV=production

# Start the backend server
CMD ["node", "app.js"]
