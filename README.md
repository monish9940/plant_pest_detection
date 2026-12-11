# Quantum Vision – Smart Agricultural Pest & Disease Detection System

Quantum Vision is a complete, production-ready MERN Stack + AI application designed to help farmers detect plant pests and diseases early, estimate severity, and retrieve organic/chemical treatment advice. 

The application utilizes a color-profile OpenCV analysis preprocessing flow that simulates a Quantum Feature Optimization layer prior to deep learning classification.

---

## Technical Architecture

- **Frontend**: React.js (Vite) + Tailwind CSS + Framer Motion + Lucide React + React Hook Form + Chart.js
- **Backend**: Node.js + Express.js + Mongoose + JWT + bcrypt + Multer
- **Database**: MongoDB (User metadata, Scan history, Disease definitions, Notifications)
- **AI Service**: Python Flask + TensorFlow (EfficientNetB0) + OpenCV + NumPy + PIL

---

## Directory Layout

```
quantum-vision/
├── backend/            # Express Node Server
│   ├── config/         # DB configuration
│   ├── controllers/    # API logic handlers
│   ├── models/         # Mongoose Schemas
│   ├── routes/         # Express Router mounts
│   ├── uploads/        # Temporary folder for scan uploads
│   ├── server.js       # Main Node entrypoint
│   └── .env            # Environment configurations
├── ai/                 # Flask AI Service
│   ├── model/          # Directory for compiled TensorFlow models
│   ├── app.py          # Flask app serving /predict API
│   ├── predict.py      # Main inference script (TensorFlow + HSV fallback)
│   ├── train.py        # Convolutional transfer learning script
│   └── requirements.txt
└── frontend/           # React Web Application
    ├── src/            # Components, Pages, Layouts, Contexts
    └── vite.config.js  # Reverse-proxy configuration mapping /api to backend
```

---

## Quick Start Guide

### Prerequisite

Make sure you have **Node.js (v18+)**, **Python (v3.10+)**, and **MongoDB** installed and running on your system.

---

### Step 1: Start the Python Flask AI Service

1. Open your terminal and navigate to the `ai` directory:
   ```bash
   cd ai
   ```
2. Create and activate a Python virtual environment:
   ```bash
   python -m venv venv
   # On Windows (Command Prompt)
   venv\Scripts\activate
   # On macOS/Linux
   source venv/bin/activate
   ```
3. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```
4. Run the Flask server:
   ```bash
   python app.py
   ```
   The AI service will boot on `http://127.0.0.1:8000`.

---

### Step 2: Configure & Start the Express Backend

1. Navigate to the `backend` directory:
   ```bash
   cd ../backend
   ```
2. Install npm dependencies:
   ```bash
   npm install
   ```
3. Review or modify MongoDB configuration in `.env`:
   ```env
   PORT=5000
   MONGODB_URI=mongodb://127.0.0.1:27017/quantum_vision
   JWT_SECRET=quantum_vision_secret_key_2026_hackathon_prod
   FLASK_AI_URL=http://127.0.0.1:8000/predict
   NODE_ENV=development
   ```
4. Start the server (this will automatically seed default accounts and disease tables if MongoDB is empty):
   ```bash
   npm run dev
   ```
   The backend service will boot on `http://127.0.0.1:5000`.

---

### Step 3: Run the React Vite Frontend

1. Navigate to the `frontend` directory:
   ```bash
   cd ../frontend
   ```
2. Install npm dependencies:
   ```bash
   npm install
   ```
3. Start the Vite development server:
   ```bash
   npm run dev
   ```
4. Open the displayed URL (usually `http://localhost:3000`) in your mobile browser or desktop layout.

---

## Seeded Quick-Login Credentials

For easy presentation during demo evaluations and hackathon judging, the database seeds default accounts:

* **Administrator Dashboard View**:
  - Email: `admin@quantumvision.com`
  - Password: `admin123`
* **Farmer Telemetry View**:
  - Email: `farmer@quantumvision.com`
  - Password: `farmer123`

---

## Features Showcase

1. **Smart Leaf Camera Scanner**: Direct access to camera stream via HTML5 `getUserMedia()` with front/back camera lens toggles, simulated flash overlays, and automatic local canvas dimension sizing.
2. **Quantum Feature Optimization Timeline**: Gorgeous Framer Motion timeline simulating qubit mapping prior to model classification.
3. **Interactive Telemetry Dashboards**: Dynamic charts representing weekly scan frequency, disease ratios, microclimatic parameters (relative humidity and soil moisture), and user management lists.
4. **Prescriptive Action Reports**: Downloadable and printable agricultural disease evaluation reports detailing chemical and organic remedy guidelines.
