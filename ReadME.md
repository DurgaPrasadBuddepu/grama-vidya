<img width="1042" height="676" alt="image" src="https://github.com/user-attachments/assets/ce42f6a4-e08d-40c4-9c6f-c8027799e9a6" />






# GramVaidya AI (ग्रामवैद्य AI / గ్రామవైద్య AI)
### India's Last-Mile Digital Health Public Infrastructure
**Project Live Link:** https://village-doctor-aid.lovable.app
**Hackathon Track:** Healthcare Technology × Artificial Intelligence & Machine Learning

---

## 1. Problem Statement
Rural healthcare delivery across India suffers from a critical "Last-Mile" crisis. Local primary health centers (PHCs) face severe doctor shortages, hospitals are hours away, and weak network infrastructure prevents standard cloud-dependent telehealth apps from functioning. Furthermore, existing digital health platforms assume patients are literate and can fluently read English menu structures. This structural barrier completely excludes monolingual speakers who communicate only in regional languages like **Hindi** or **Telugu**, as well as illiterate populations and elderly individuals who struggle with look-alike prescription packaging. It also entirely isolates non-verbal, paralyzed, or stroke patients in ICU settings who cannot physically state their immediate distress or pain.

Compounding this, even when patients possess medication, a complete lack of localized guidance on **critical intake parameters**—such as whether a drug requires an empty stomach, an after-meal buffer, or specific activating fluids (like warm water, cold water, or milk)—leads to widespread accidental toxicity or completely neutralized drug efficacy. Finally, unmoderated online groups create a major public health risk in rural sectors due to the rapid spread of hazardous medical misinformation and folk myths.

---

## 2. Proposed Solution & Core Features
GramVaidya AI is an offline-resilient, multi-modal digital health platform that leverages edge-based intelligence to make diagnostic triage, medication adherence, and safe community care available to everyone, regardless of literacy, language, or physical mobility. 

The platform implements the following operational modules natively optimized for **Hindi, English, and Telugu**:

*   **Full-App Zero-English UI Metamorphosis:** Anchored right on the splash screen, a high-visibility language switcher instantly converts the entire application's visual structure. Every menu block, navigation header, action button, and error warning transitions into 100% Pure Hindi or 100% Pure Telugu, removing the English barrier entirely.
*   **Multilingual Indigenous Triage Engine:** Patients input symptoms naturally using local voice dialects in Hindi, Telugu, or English. The engine processes the colloquial speech and generates a voice-guided three-part action plan:
    *   **What to Do Immediately:** Immediate emergency stabilization protocols.
    *   **How to Do It:** Voice-guided, step-by-step instructions for homemade remedies (e.g., mixing emergency rehydration fluids).
    *   **What to Eat:** Localized dietary recovery suggestions using ingredients commonly found in rural Indian kitchens.
*   **Visual Pill Pack Scanner & Chrono-Intake Guide:** An on-device optical scanner reads text directly from medication packaging (even if labeled in English). It uses AI to translate and audibly dictate dosage guides and expiry warnings. Crucially, it highlights **precise ingestion rules**: explicitly stating whether a pill must be taken *before/after meals*, and if it requires *hot water, cold water, or milk* to optimize physiological absorption and avoid gastric irritation.
*   **Edge-AI Eye-Blink Morse & Gesture Tracking:** For non-verbal or paralyzed patients, a standard smartphone camera tracks eyelid coordinates locally on the device with zero cloud latency. It translates intentional eye blinks into Morse code characters (short blinks for dots, held blinks for dashes) to spell out symptoms. It includes a **Rapid Distress "Panic Eye-Blink" Sequence** (holding eyes tightly closed for 4 seconds) to instantly trigger a high-priority nursing alarm.
*   **"Lok-Charcha" Cross-Lingual Feed with AI Guardrails:** A hyper-local, low-bandwidth peer-to-peer bulletin board where villagers can post situational questions in their native language (Hindi/Telugu). A background **AI Medical Fact-Checker Engine** reads incoming replies across languages. If dangerous misinformation or folk myths are detected, the AI automatically overlays a visible warning stamp and pins the correct, verified medical protocol to the top of the thread.
*   **Proactive Preventative Health Layer:** Moves beyond reactive care by integrating automatic text and audio notices in native scripts for upcoming local **vaccination drives**, an offline tracker to flag early **diabetes or hypertension risk metrics**, and short daily wellness tips on structural hygiene and sanitation.
*   **ABDM/ABHA Card Integration & SMS Failback:** Scans Ayushman Bharat cards to check historical patient allergies locally. In total network dead zones, the platform functions completely offline-first, compressing high-risk diagnostics and GPS coordinates into an encrypted **background SMS data packet** sent straight to local ASHA workers.

---

## 3. Technology Stack

| Architecture Layer | Component Technology | Technical Purpose |
| :--- | :--- | :--- |
| **Frontend App Framework** | React.js / Tailwind CSS | Responsive, lightweight user interface deployed inside mobile viewports. |
| **Language & Localization** | Bhashini API Gateway / `i18next` | Handles localized static dictionaries (Hindi/Telugu) and cross-lingual text-to-speech. |
| **Edge Computer Vision** | Google MediaPipe Face Mesh | Tracks real-time Eye Aspect Ratio (EAR) for blink translation without external servers. |
| **OCR Text Processing** | Google ML Kit OCR API | Local character recognition to parse English manufacturing data on pill strips. |
| **Core AI Reasoning Engine** | Llama-3-8B-Instruct via Groq | Low-latency inference for symptom parsing and real-time community feed myth moderation. |
| **Network & Synchronicity** | MQTT Protocol / WebSockets | Bare-minimum network overhead communication for low-connectivity 2G/3G fields. |
| **Local Database Engine** | SQLite Client Caching | Secure on-device local storage for ABHA medical records, first-aid logs, and sync buffers. |

---

## 4. Expected Impact & Evaluation Benchmarks
*   **Innovation & Technical Depth (50%):** Deploys zero-cloud computer vision and language translation pipelines directly inside native browser environments, proving extreme technical execution within a tight timeline.
*   **Problem-Solving & User Experience (35%):** Systematically strips away the literacy trap by introducing full-app UI language switching, regional voice dictation, and clear color-coded medication badges.
*   **Scalability & Social Value (15%):** Mitigates critical pre-hospital treatment delays, prevents life-threatening drug-food configuration errors, empowers community coordination, and aligns directly with India's digital health infrastructure (ABDM).

---

## 5. 48-Hour Prototyping Roadmap
*   **Hours 00–12:** Complete structural UI layout wires on Lovable; structure localization language dictionaries; establish peer-to-peer WebRTC video channel lines.
*   **Hours 12–24:** Integrate MediaPipe landmark tracking libraries; build the mathematical EAR blink threshold configurations; set up local encrypted SQLite schemas.
*   **Hours 24–36:** Deploy Bhashini text-to-speech translators for Hindi/Telugu; build the computer-vision OCR text module to read English packaging; establish the MQTT message architecture.
*   **Hours 36–48:** Conduct aggressive validation testing across low-end mobile devices, patch database syncing latencies under simulated 2G/3G degradation, and generate final presentation documentation.
