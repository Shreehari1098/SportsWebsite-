# Build Stage: Use Node 20 to build the frontend
FROM node:20 AS build

WORKDIR /app

# Copy package files and install dependencies
COPY package.json package-lock.json ./
RUN npm install

# Copy all files and build the frontend
COPY . .
RUN npm run build

# Serve the build with Nginx
FROM nginx:latest

# Copy the built frontend files to Nginx directory
COPY --from=build /app/dist /usr/share/nginx/html

# Expose port 80 for web access
EXPOSE 5173

# Start Nginx
CMD ["nginx", "-g", "daemon off;"]
