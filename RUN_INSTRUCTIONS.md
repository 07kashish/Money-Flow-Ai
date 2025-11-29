# How to Run MoneyFlow AI

This guide details how to set up and run both the backend and frontend of the MoneyFlow AI application.

## Prerequisites

- **Node.js** (v18+ recommended)
- **Python** (v3.10+ recommended)
- **Expo Go** app on your mobile device (or Android Studio / Xcode for simulation)
- **Supabase Account** (for database and auth)

## 1. Backend Setup (FastAPI)

The backend is located in the `backend/` directory.

1.  **Navigate to the backend directory:**
    ```bash
    cd backend
    ```

2.  **Create a virtual environment:**
    ```bash
    python -m venv .venv
    ```

3.  **Activate the virtual environment:**
    -   **Windows:**
        ```powershell
        .venv\Scripts\Activate.ps1
        ```
    -   **Mac/Linux:**
        ```bash
        source .venv/bin/activate
        ```

4.  **Install dependencies:**
    ```bash
    pip install -r requirements.txt
    ```

5.  **Run the server:**
    ```bash
    uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
    ```
    The backend will be available at `http://localhost:8000`.

## 2. Frontend Setup (React Native / Expo)

The frontend is in the root directory.

1.  **Navigate to the root directory:**
    ```bash
    cd ..
    # or if opening a new terminal, navigate to the project root
    ```

2.  **Install dependencies:**
    ```bash
    npm install --legacy-peer-deps
    ```
    
    > **Note:** The project documentation mentions `zustand` for state management, but it appears to be missing from `package.json`. If you encounter errors, install it:
    ```bash
    npm install zustand
    ```

-   **Babel Preset Error:** If you see `Cannot find module 'babel-preset-expo'`, run:
    ```bash
    npm install --save-dev babel-preset-expo
    npx expo install --fix
    ```

3.  **Configure Environment Variables:**
    The project uses a `.env` file. Ensure it contains your Supabase and Backend details.
    
    Example `.env` (already present in project):
    ```env
    EXPO_PUBLIC_SUPABASE_URL=your_supabase_url
    EXPO_PUBLIC_SUPABASE_KEY=your_supabase_anon_key
    EXPO_PUBLIC_BACKEND_URL=http://localhost:8000
    GEMINI_API_KEY=your_gemini_key
    ```
    *Note: For Android Emulator, use `http://10.0.2.2:8000` instead of `localhost` for the backend URL.*

4.  **Run the app:**
    ```bash
    npx expo start
    ```
    -   Scan the QR code with **Expo Go** (Android/iOS).
    -   Press `a` for Android Emulator.
    -   Press `i` for iOS Simulator.
    -   Press `w` for Web.

## 3. Database Setup (Supabase)

1.  Create a new project in [Supabase](https://supabase.com/).
2.  Go to the **SQL Editor** in Supabase.
3.  Copy the contents of `supabase/schema.sql` and run it to set up the tables and policies.
4.  Update your `.env` file with the new project's URL and Anon Key.

## Troubleshooting

-   **Backend Connection:** If the app cannot connect to the backend, ensure your phone/emulator is on the same network and can reach the `EXPO_PUBLIC_BACKEND_URL`.
-   **Missing Dependencies:** If you see "Unable to resolve module", try deleting `node_modules` and running `npm install` again.
