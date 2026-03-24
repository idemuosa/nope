# Deploying Your Platform to Render (Step-by-Step)

Since your project is already configured with a `render.yaml` blueprint, deploying is a "One-Click" process once your code is on GitHub.

### Step 1: Push your code to GitHub
If you haven't already, push your project to a new GitHub repository:
1. Create a repository on [GitHub](https://github.com/new).
2. Run these commands in your project root:
   ```bash
   git init
   git add .
   git commit -m "Initial platform commit"
   git branch -M main
   git remote add origin YOUR_REMOTE_URL
   git push -u origin main
   ```

### Step 2: Connect to Render
1. Log in to [Render Dashboard](https://dashboard.render.com).
2. Click **"New +"** and select **"Blueprint"**.
3. Connect your GitHub repository.

### Step 3: Launch
1. Render will automatically detect the `render.yaml` file.
2. It will ask you for any missing environment variables (like `JWT_SECRET`).
3. Click **"Apply"**.

**Render will now build and deploy your Node.js backend automatically!**

---

### **Important Notes for Deployment**
*   **Database**: If you use the Render Blueprint, it can even set up a **PostgreSQL** database for you automatically if we add it to the `render.yaml`.
*   **Static Site**: If you want to deploy the Django app as well, you should add a second service to the blueprint (already commented in your `render.yaml`).
