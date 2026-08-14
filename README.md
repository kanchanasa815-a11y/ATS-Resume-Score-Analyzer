# ATS-Resume-Score-Analyzer

An AI-powered resume analysis and career guidance web application that helps job seekers improve their resumes, match their profiles with job descriptions, and optimize their LinkedIn profiles.

## Features

* AI-powered Resume Analysis
* Resume Score and ATS Analysis
* Resume Strengths and Weaknesses
* Keyword Analysis
* Job Role Recommendations
* Personalized Interview Questions
* 30-Second Elevator Pitch
* Career Action Plan
* Job Description vs Resume Matching
* Missing Keyword Detection
* Resume Gap Analysis
* AI-generated Cover Letter
* LinkedIn Headline Optimization
* LinkedIn About Section Generation
* LinkedIn Skills Recommendations
* PDF Resume Upload and Text Extraction
* Simple Sign In / Sign Up interface

## Tech Stack

### Frontend

* React
* TypeScript
* Vite
* Tailwind CSS

### AI

* Google Gemini API

### Other Libraries

* PDF.js
* Framer Motion
* Lucide React
* clsx
* tailwind-merge

## How It Works

1. Upload your resume in PDF format.
2. ResumeAI extracts the text from the PDF.
3. The extracted resume is analyzed using Google Gemini AI.
4. The application generates:

   * Resume score
   * ATS analysis
   * Strengths and weaknesses
   * Job recommendations
   * Interview questions
   * Career improvement plan
5. You can also enter a job description to compare it with your resume.
6. The application can generate LinkedIn profile optimization suggestions.

## Installation

Clone the repository:

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
```

Go to the project folder:

```bash
cd resumeai-advisor
```

Install dependencies:

```bash
npm install
```

Create a `.env` file:

```env
GEMINI_API_KEY=your_gemini_api_key
```

Start the development server:

```bash
npm run dev
```

Open the local URL shown in the terminal.

## Environment Variable

The project requires a Google Gemini API key:

```env
GEMINI_API_KEY=your_gemini_api_key
```

Do not upload your actual API key to GitHub.

## Project Structure

```text
resumeai-advisor/
│
├── src/
│   ├── components/
│   │   └── AnalysisUI.tsx
│   │
│   ├── services/
│   │   └── geminiService.ts
│   │
│   ├── App.tsx
│   ├── index.css
│   └── main.tsx
│
├── index.html
├── package.json
├── package-lock.json
├── tsconfig.json
├── vite.config.ts
├── .env.example
├── .gitignore
└── README.md
```

## AI Modules

The application uses Gemini AI for three major functions:

### Resume Analysis

Analyzes the resume and generates a score, ATS score, formatting score, keyword score, strengths, weaknesses, job roles, interview questions, and an action plan.

### Job Matching

Compares a resume with a job description and identifies:

* Match percentage
* Missing keywords
* Resume gaps
* Tailoring suggestions
* Cover letter

### LinkedIn Optimization

Generates:

* LinkedIn headline
* About section
* Experience suggestions
* Recommended skills
* Profile improvement tips

## Future Improvements

* User authentication with a database
* Resume history
* Downloadable PDF reports
* Multiple resume versions
* Job application tracking
* More AI career tools
* Secure cloud deployment
* Persistent user profiles


