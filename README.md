# Aroma Cafe - POS & Loyalty System ☕🥐

A sleek, state-of-the-art Coffee Shop POS and Loyalty program web application built with **React**, **TypeScript**, **Vite**, and **Supabase** for database management. The application features a dynamic Dark/Light theme toggle, bakery sales catalog, and sales dashboard.

## Key Features
- **Cashier POS**: Quick cart operations, item additions, quantity management.
- **Loyalty Program**: Phone search, member registration, and point earning/redemption (1 point earned per ฿50 spent on Coffee; points redeemable as 1 point = ฿1 cash discount).
- **Bakery Sales**: Integrated bakery products (croissants, cheesecakes, cookies) that do not earn loyalty points.
- **Dynamic Dark/Light Mode**: Elegant design styling using custom CSS variables and seamless micro-animations.
- **Sales Analytics Dashboard**: CSS/SVG responsive graphs tracking weekly sales, order counts, product split analytics, transaction history, and loyalty tables.
- **Dual Offline/Online Operations**: Works out-of-the-box using browser `localStorage` as a mock fallback, letting you test the system instantly before entering Supabase credentials.

---

## 🛠️ Step-by-Step Setup Instructions

### 1. Supabase Database Configuration
1. Go to [Supabase](https://supabase.com/) and create a new project.
2. In your Supabase project dashboard, open the **SQL Editor** from the left navigation menu.
3. Click **New query**, paste the entire contents of the `supabase_setup.sql` file (found in this folder), and click **Run**.
   - This SQL script creates the `products`, `customers`, and `orders` tables, configures their Row Level Security (RLS) policies, and populates the catalog with seed coffee and bakery items.

### 2. Configure Environment Variables
1. Copy the `.env.example` file and rename it to `.env` in the root folder of the project:
   ```bash
   cp .env.example .env
   ```
2. Open the `.env` file and replace the placeholders with your actual Supabase URL and Anon Key (found in your Supabase project settings under API):
   ```env
   VITE_SUPABASE_URL=https://your-project-id.supabase.co
   VITE_SUPABASE_ANON_KEY=your-anon-public-key-here
   ```

### 3. Local Development
To launch the server locally, open your terminal in the project directory and run:
```bash
# 1. Install packages
npm install

# 2. Start local development server
npm run dev
```
Open [http://localhost:5173](http://localhost:5173) in your web browser. 

*If Supabase variables aren't set in your `.env` file, the app will run in **Demo Mode (Local Storage)** automatically. You can log in using `admin@coffee.com` and password `password123`.*

---

## 🚀 Pushing to GitHub & Deploying to Vercel

### Step A: Push Code to GitHub
1. Initialize git, stage, and commit the code:
   ```bash
   git init
   git add .
   git commit -m "Initialize Coffee Shop POS app"
   ```
2. Create a new repository on your GitHub account.
3. Link your local project to GitHub and push the code:
   ```bash
   git branch -M main
   git remote add origin https://github.com/your-username/your-repo-name.git
   git push -u origin main
   ```

### Step B: Deploy to Vercel
1. Log into your [Vercel](https://vercel.com/) dashboard.
2. Click **Add New** > **Project** and import your GitHub repository.
3. Expand the **Environment Variables** section in the Vercel project configuration page.
4. Add your Supabase environment variables:
   - `VITE_SUPABASE_URL` (value: your Supabase project URL)
   - `VITE_SUPABASE_ANON_KEY` (value: your Supabase public anon key)
5. Click **Deploy**. Vercel will build the project automatically.
6. Once completed, Vercel will provide you with a live domain link to access your POS system anywhere!
