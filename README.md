# MoneyFlow AI — Adaptive Financial Coaching

MoneyFlow AI is an intelligent financial companion designed to help users manage their finances through adaptive coaching, volatility analysis, and automated tracking. Built with **React Native** (Expo) for the frontend and **FastAPI** (Python) for the backend, it leverages **Supabase** for data persistence and **Generative AI** (Gemini/OpenAI) for personalized financial advice.

## 🚀 Key Features

-   **AI Financial Coach**: Chat with an intelligent assistant to get personalized financial advice and insights.
-   **Income Volatility Analysis**: Analyze income stability and predict future cash flows with confidence bands.
-   **Automated Ingestion**:
    -   **SMS Parsing**: Automatically extract transaction details from bank SMS alerts.
    -   **PDF Upload**: Upload bank statements for bulk transaction processing.
    -   **Gmail Integration**: (Planned) Parse transaction emails directly.
-   **Smart Budgeting**: Behavioral budgeting that adapts to your lowest-income months.
-   **Risk Alerts**: Early warnings for overspending, bill delays, and income dips.
-   **Dashboard**: Visual analytics including Stability Score, Cashflow Charts, and Spending Breakdown.

## 🛠️ Tech Stack

-   **Frontend**: React Native (Expo), TypeScript, Zustand (State Management), NativeWind (Styling).
-   **Backend**: Python, FastAPI, Uvicorn, Scikit-learn (ML), PyPDF (PDF Parsing).
-   **Database**: Supabase (PostgreSQL), Supabase Edge Functions.
-   **AI/LLM**: Google Gemini / OpenAI (via LangChain/Direct API).

## 📂 Architecture

The project follows a modular architecture:
-   **Mobile App**: Handles UI, user inputs, and local state. Communicates with the backend via REST API.
-   **Backend API**: Processes data, runs ML models (volatility, categorization), and interfaces with LLMs.
-   **Database**: Stores user data, transactions, and budgets with Row Level Security (RLS).

For a deep dive, check out [ARCHITECTURE.md](./ARCHITECTURE.md).

## 🏁 Getting Started

### Prerequisites

-   **Node.js** (v18+ recommended)
-   **Python** (v3.10+ recommended)
-   **Expo Go** app on your mobile device (or Android Studio / Xcode for simulation)
-   **Supabase Account**

### 1. Backend Setup (FastAPI)

1.  Navigate to the `backend` directory:
    ```bash
    cd backend
    ```
2.  Create and activate a virtual environment:
    ```bash
    python -m venv .venv
    # Windows
    .\.venv\Scripts\Activate.ps1
    # Mac/Linux
    source .venv/bin/activate
    ```
3.  Install dependencies:
    ```bash
    pip install -r requirements.txt
    ```
4.  Run the server:
    ```bash
    uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
    ```
    The backend will be running at `http://localhost:8000` (or your local IP).

### 2. Frontend Setup (React Native)

1.  Navigate to the root directory:
    ```bash
    cd ..
    ```
2.  Install dependencies:
    ```bash
    npm install --legacy-peer-deps
    ```
3.  **Configure Environment Variables**:
    Ensure your `.env` file in the root directory contains the following:
    ```env
    EXPO_PUBLIC_SUPABASE_URL=your_supabase_url
    EXPO_PUBLIC_SUPABASE_KEY=your_supabase_anon_key
    EXPO_PUBLIC_BACKEND_URL=http://<YOUR_LOCAL_IP>:8000
    GEMINI_API_KEY=your_gemini_key
    ```
    > **Note**: Replace `<YOUR_LOCAL_IP>` with your machine's IP address (e.g., `192.168.x.x`) to allow physical devices to connect.

4.  Run the app:
    ```bash
    npx expo start --clear
    ```
    -   Scan the QR code with **Expo Go**.

### 3. Database Setup

1.  Create a project in [Supabase](https://supabase.com/).
2.  Run the SQL script from `supabase/schema.sql` in the Supabase SQL Editor to create tables and policies.

## 🤝 Contributing

1.  Fork the repository.
2.  Create a feature branch (`git checkout -b feature/amazing-feature`).
3.  Commit your changes (`git commit -m 'Add amazing feature'`).
4.  Push to the branch (`git push origin feature/amazing-feature`).
5.  Open a Pull Request.

## 📄 License

This project is licensed under the MIT License.
