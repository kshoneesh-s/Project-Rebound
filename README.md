# Project Rebound

An AI-driven academic reintegration engine designed to build highly adaptive, grade-level diagnostic tests for students returning to school after significant learning gaps.

##  Problem Statement
Students from marginalized backgrounds who drop out of the formal education system face immense hurdles when trying to reintegrate. Standardized entry tests are often too rigid, causing high anxiety and failing to pinpoint the exact "drop-off point" of a student's foundational knowledge. 

##  Solution
Project Rebound automates the generation of a specialized "Readiness Test Template" directly inside Google Sheets. By factoring in a student's historical performance, years of gap, and last completed grade, the system uses LLMs to dynamically construct a diagnostic exam.

## Key Features
- **The 60/40 Curricular Balance:** Forceptually allocates 60% of test content to foundational retention (Last Grade) and 40% to prospective potential (Target Bridge Grade).
- **Adaptive Scaffolding:** Progresses through three distinct tiers (Confidence/Recall, Application/Mid-gap, and Stretch/Target goals).
- **Pedagogical Empathy:** Automatically translates abstract formulas into contextual word problems or visual logic tags if a student has a historically low rating in core tracks like Mathematics.
- **Serverless Automation:** Built natively on Google Apps Script, bridging a centralized spreadsheet database with high-performance LLM completion endpoints dynamically.

##  Technical Architecture & Stack
- **Environment:** Google Sheets / Google Apps Script (JavaScript)
- **Engine Core:** Google Gemini API (`gemini-2.5-flash`) / OpenAI API (`gpt-4o-mini`)
- **Storage Strategy:** Dynamic split-row array generation to bypass the rigid 50,000 single-cell character layout limitations in Google Workspace.

##  Setup & Installation
1. Create a tab named `AI_CONFIG` in your Google Sheet and paste your specific pedagogical system instructions into cell `A1`.
2. Create a dedicated target tab named `Generated_Tests` to handle sequential text streaming.
3. Open `Extensions > Apps Script`, drop in the `Code.gs` file, and add your API Key (`GEMINI_API_KEY`) to your secure **Script Properties**.
4. Refresh your sheet to initialize the custom `Project Rebound` ui macro menu.