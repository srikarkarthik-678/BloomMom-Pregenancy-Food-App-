# BloomMom 🌸

**BloomMom** is a React Native (Expo) maternal health and prenatal nutrition tracking mobile application powered by **Supabase**. Built with a soft rose-pink, HealthifyMe-inspired interface, BloomMom helps expectant mothers monitor daily nutrition, hydration, fetal milestones, and clinical reports—while giving **ASHA Workers** a dedicated admin portal for weekly maternal monitoring.

---

## ✨ Key Features

- **Role-Based Authentication (Supabase + Twilio OTP)**
  - Separate sign-in flows for **Mother / Parent** and **ASHA Worker (Admin)**.
  - Real-time 6-digit SMS OTP verification via Supabase Auth and Twilio.
  - Persistent session restoration on app launch with role-mismatch protection.

- **Multilingual Support (English, हिन्दी, తెలుగు)**
  - Compact globe **language dropdown selector** located right beside the profile icon in the top navbar.
  - Instantly translates the dashboard, meal cards, nutrient badges, clinical reports, calendar timeline, and settings across **English**, **Hindi**, and **Telugu**.

- **Maternal Health Dashboard**
  - **Pregnancy Milestone Banner:** Weekly baby size comparison and gestational countdown (e.g., *Week 24 • Trimester 2*).
  - **Vital Metric Cards:** Real-time calorie intake, hydration progress (`L`), and fetal kick tracking.
  - **Fetal Growth & Development Card:** Anatomical visual with fetal heart rate, amniotic fluid index (AFI), and placental flow metrics.
  - **Micronutrient Tracking:** Progress bars for **Folate / Folic Acid**, **Elemental Iron**, **Calcium**, and **DHA Omega-3**.
  - **Hydration Station:** Tap-to-log water intake glasses (`+250 ml` glass / `+500 ml` bottle).
  - **Weekly Compliance Insights:** 7-day SVG bar chart comparing calorie and water consistency.
  - **Meal Logging (Camera Scan + Manual Entry):** Log meals via `expo-camera` or manual form entry with editable dish names, portions, calories, and prenatal micronutrients.

- **Clinical & Prenatal Reports (`ReportsScreen`)**
  - View verified ultrasound, hematology, and glucose/thyroid reports in English, Hindi, or Telugu.
  - Full-screen clinical preview modal with executive summary, biomarker grids, and diagnostic notes.
  - Download PDF confirmation and native share sheet integration.

- **Schedule & History (`CalendarScreen`)**
  - Horizontal 7-day date strip with daily calorie, water, and health score summaries.
  - Interactive timeline for nutrition, hydration, ASHA checkups, and IFA supplement reminders.
  - Add new scheduled reminders and toggle completion status.

- **HealthifyMe-Style Bottom Navigation**
  - Fixed bottom tab bar with **Dashboard**, **Reports**, **Calendar**, and **Settings** in Deep Rose Pink (`#BE185D`), plus a floating **Scan Meal** action button positioned cleanly above the tab bar.

- **ASHA Worker Admin Portal (`AshaAdminScreen`)**
  - Dedicated dashboard for ward-level ASHA workers to search assigned mothers, review weekly logs, record vitals, and track follow-ups.

---

## 🛠️ Tech Stack

| Layer | Technology |
| :--- | :--- |
| **Framework** | React Native, Expo |
| **Language** | TypeScript (`.tsx`) |
| **Backend & Auth** | Supabase (PostgreSQL + Phone OTP via Twilio) |
| **UI & Icons** | `lucide-react-native`, `react-native-svg` |
| **Camera** | `expo-camera` |

---

## 📁 Project Structure

    BloomMom/
    ├── App.tsx                 # Main app shell, dashboard, navigation & modals
    ├── AuthPortalScreen.tsx    # Phone OTP verification & role selector (Mother / ASHA)
    ├── OnboardingScreen.tsx    # Intro / welcome screen
    ├── ReportsScreen.tsx       # Clinical & prenatal reports (localized EN/HI/TE)
    ├── CalendarScreen.tsx      # 7-day schedule, reminders & activity log
    ├── AshaAdminScreen.tsx     # ASHA worker weekly monitoring portal
    ├── SettingsScreen.tsx      # Profile, vitals, reminders & preferences
    ├── LanguageContext.tsx     # EN/HI/TE translations & dropdown selector component
    ├── supabase.ts             # Supabase client initialization
    ├── mockData.ts             # Initial user profile & baseline mock data
    └── heart.jpg               # Fetal growth card visual asset

---

## 🎨 Design System

| Token | Hex | Usage |
| :--- | :--- | :--- |
| **Primary Rose** | `#BE185D` | Active buttons, role cards, tabs, language pill |
| **Dark Rose** | `#9D174D` | Secondary rose actions, active text |
| **Soft Blush Canvas** | `#FDF2F8` | Main dashboard, reports, and calendar background |
| **Card Border Pink** | `#FBCFE8` | Card outlines and bottom navbar divider |
| **Fetal Card Tint** | `#F8E3F4` | Background for the fetal growth & organ card |
| **Action Black** | `#0F172A` | Scan Meal FAB, Manual/Scan pills, hydration buttons |

---

## 🚀 Getting Started

### 1. Clone the Repository

    git clone https://github.com/<your-username>/BloomMom.git
    cd BloomMom

### 2. Install Dependencies

    npm install

### 3. Configure Supabase & Twilio OTP

1. Create a project at [Supabase](https://supabase.com) and add your project URL and anon key to `supabase.ts`.
2. Ensure you have a `profiles` table with columns: `id`, `phone`, `role` (`mother` | `asha_admin`), `full_name`, and `ward_or_week`.
3. Go to **Authentication → Sign In / Providers → Phone** and configure **Twilio**.
4. **Testing Tip (Avoiding Twilio Trial Error `572002`):**
   - Add your real phone number under **Verified Caller IDs** in your Twilio Console, **OR**
   - In Supabase **Phone** provider settings, add test mappings under **Test Phone Numbers and OTPs** (no `+` sign, e.g., `919876543210=123456`) and make sure **Test OTPs Valid Until** is set to a **future date**.

### 4. Start the App

    npx expo start

Scan the QR code with **Expo Go** (Android/iOS) or press `a` / `i` to open an emulator.

---

## 👥 Team

Developed by **Srikar Karthik**, **Vikas**, and **Niyati**.

---

## 📄 License

This project is open for educational and non-commercial use.
