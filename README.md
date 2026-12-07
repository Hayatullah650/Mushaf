# Mushaf
## Supervised Multi-Agent AI Software Company

Mushaf is an AI-powered system designed to manage and carry out work like a company.

It brings together specialized AI departments that can plan tasks, conduct research, develop products, build software, check results, and manage operations.

Instead of using one AI assistant for everything, Mushaf follows a company structure where different departments have different responsibilities and work together to achieve shared goals.

The main idea behind Mushaf is to move beyond AI that only answers questions and build a system that can plan and carry out real work with less human involvement.

---

## Table of Contents

- [Introduction](#introduction)
- [Vision](#vision)
- [How Mushaf Works](#how-mushaf-works)
- [Company Structure](#company-structure)
- [Main Features](#main-features)
- [AI Software Engineering](#ai-software-engineering)
- [System Architecture](#system-architecture)
- [Technology Stack](#technology-stack)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [Current Development Status](#current-development-status)
- [Future Plans](#future-plans)

---

## Introduction

Most AI tools are built to handle individual requests. They can answer questions, write content, generate code, or help with specific tasks.

Mushaf takes a different approach.

It is designed as an AI-operated company where different departments work together. Each department has its own responsibilities, and the system coordinates their work through missions, tasks, and shared goals.

For example, a user could give Mushaf an objective:

> Build an AI-powered customer support product.

Mushaf is designed to understand the objective, create a plan, divide the work into tasks, involve the relevant departments, execute the work, and check the results.

The goal is to create a system that can handle complete projects instead of only responding to individual prompts.

## Vision

The long-term vision of Mushaf is to build an AI system that can manage the work of an entire company.

A user should be able to define a goal, while Mushaf handles the planning, coordination, and execution through its departments.

The system is being developed to support:

- Understanding business goals
- Planning projects and tasks
- Assigning work to the right departments
- Running specialized AI workers
- Conducting research
- Building and improving software
- Checking the quality of results
- Managing operations
- Keeping humans involved in important decisions

Mushaf aims to make AI more useful in real work by giving it a complete working structure.

## How Mushaf Works

Mushaf uses a mission-based system to organize work.

A mission represents a goal that the user wants to achieve. The system breaks that goal into smaller tasks and organizes the work needed to complete it.

The general workflow is:

```text
              USER GOAL
                  |
                  v
             MUSHAF MANAGER
                  |
                  v
          UNDERSTAND THE GOAL
                  |
                  v
             CREATE PLAN
                  |
                  v
          DIVIDE INTO TASKS
                  |
                  v
        SELECT DEPARTMENTS
                  |
                  v
          EXECUTE THE WORK
                  |
                  v
           CHECK RESULTS
                  |
                  v
          UPDATE PROGRESS
                  |
                  v
           FINAL RESULTS
```

The system separates planning, task execution, and result checking so that each part has a clear responsibility.

## Company Structure

Mushaf is designed around ten departments. Each department handles a different area of company work.

### 1. Strategy Department

Works on company goals, planning, priorities, and business decisions. It helps turn high-level goals into clear plans.

### 2. Research Department

Finds information, studies problems, investigates topics, and provides research to support decisions.

### 3. Product Department

Turns ideas and research into product plans, requirements, features, and development tasks.

### 4. Engineering Department

Handles software development and technical work, including building applications, changing code, fixing errors, and improving existing projects.

### 5. Data & AI Department

Works with data, AI models, AI services, and intelligent features used across the company.

### 6. Quality Department

Checks completed work, runs tests, finds problems, and verifies whether the results meet the requirements.

### 7. Security Department

Focuses on security checks, possible risks, and protecting applications and company systems.

### 8. DevOps Department

Handles application execution, deployment-related work, and the systems needed to keep applications running.

### 9. Marketing Department

Works on market research, product promotion, product messaging, and launch planning.

### 10. Operations Department

Manages day-to-day company work, coordinates activities, and helps keep tasks and processes organized.

The purpose of this structure is to allow departments to work together on the same company goals.

## Main Features

### Mission Management

Mushaf uses missions to manage larger objectives.

The mission system includes components for:

- Creating and managing missions
- Understanding user goals
- Breaking goals into smaller tasks
- Planning task execution
- Tracking progress
- Checking completed work

### Task Planning

The planning system turns a mission into smaller tasks that can be handled by the relevant parts of the system.

### AI Workforce

Mushaf is designed to use specialized AI workers for different responsibilities. These workers can use the tools and information needed to complete their assigned tasks.

### Research and Knowledge

Research and knowledge components help the system collect information and use relevant information across different tasks.

### Application Runtime

Mushaf includes a runtime system for running applications created through its software-building workflow. Users can view the application's running state and open its preview.

### Verification and Human Approval

Mushaf includes verification, security, permissions, and approval-related components.

The goal is to let AI handle work while keeping humans involved when an action needs review or approval.

## AI Software Engineering

Software development is one part of Mushaf, not the entire purpose of the project.

Mushaf includes an AI Software Builder designed to help build and improve applications.

Its workflow is:

```text
BUILD
  |
  v
RUN
  |
  v
INSPECT
  |
  v
MODIFY
  |
  v
TEST
  |
  v
DEBUG
  |
  v
PREVIEW
  |
  v
IMPROVE
```

The builder is designed to do more than generate code. It can prepare a plan for code changes, apply those changes, run available checks, and make limited attempts to fix problems.

The application runtime provides a way to run the generated application and view its current state.

The long-term goal is to make this process more independent, so the system can find problems, make changes, test them again, and improve the application.

## System Architecture

Mushaf uses a modular architecture. The backend handles AI logic, missions, planning, departments, and execution, while the frontend provides the interface.

The backend contains separate modules for:

- API services
- Mission management
- Planning and strategy
- Departments
- Workforce
- Task execution
- Research and knowledge
- Software building
- Application runtime
- Tools and permissions
- Result verification

The frontend provides workspaces for areas such as:

- Overview
- Missions
- Workforce
- Departments
- Operations
- Knowledge
- Approvals
- Security
- System Health
- Settings

This structure makes it easier to develop and improve different parts of Mushaf separately.

## Technology Stack

| Component | Technology |
|---|---|
| Backend | Python |
| Backend Framework | FastAPI |
| Frontend | React |
| Frontend Build Tool | Vite |
| AI Integration | Google Gemini API |
| Agent System | Modular Agentic AI Architecture |

## Project Structure

The main project directories are organized as follows:

```text
Mushaf/
│
├── ai_core/
│   ├── api/
│   ├── builder/
│   ├── department/
│   ├── executor/
│   ├── knowledge/
│   ├── manager/
│   ├── mission/
│   ├── planner/
│   ├── research/
│   ├── runtime/
│   ├── strategy/
│   ├── tools/
│   ├── verifier/
│   ├── workforce/
│   └── ...
│
├── frontend/
│   ├── src/
│   ├── public/
│   └── ...
│
├── screenshots/
├── .gitignore
└── README.md
```

This is a simplified view of the main source folders.

## Getting Started

### Requirements

- Python
- Node.js and npm
- Conda (for the development environment used in this project)
- Google Gemini API key

### 1. Clone the Repository

```bash
git clone https://github.com/Hayatullah650/Mushaf.git
cd Mushaf
```

### 2. Set Up the Backend

Activate your Conda environment:

```powershell
conda activate autonomous-agent
```

Set your Gemini API key:

```powershell
conda env config vars set GOOGLE_API_KEY="YOUR_API_KEY"
```

Reactivate the environment:

```powershell
conda deactivate
conda activate autonomous-agent
```

### 3. Run the Backend

```powershell
cd ai_core
python -m uvicorn api.main:app --reload
```

The backend will be available at:

`http://127.0.0.1:8000`

### 4. Run the Frontend

Open another terminal:

```powershell
cd frontend
npm install
npm run dev
```

Open the local address shown in the terminal by Vite.

## Screenshots

The repository includes screenshots of the Mushaf interface.

The screenshots can be viewed in the `screenshots/` folder.

## Current Development Status

Mushaf is an actively developing project.

The current implementation includes:

- FastAPI backend and React frontend
- Mission management and planning components
- Department-based architecture
- Research and knowledge modules
- AI Software Builder
- Application Runtime
- Code modification and validation workflow
- Mission and approval state management
- Interface for monitoring projects and system activities

The backend and frontend have been run successfully during development. The application runtime and software-building workflows have also been tested.

The complete vision of all ten departments working together as a fully autonomous company is still under development. Not every department or planned capability is production-ready yet.

## Future Plans

The next development goals include:

- Better communication between departments
- More capable AI workers
- Improved mission planning and execution
- Shared knowledge across departments
- Better handling of long-running tasks
- More reliable software testing and debugging
- Stronger security checks and permissions
- Improved application deployment
- Better progress tracking and reporting
- More independent company operations with human supervision

## Conclusion

Mushaf is an attempt to build something beyond a normal AI assistant.

It combines AI agents, company departments, mission planning, task execution, software development, research, and result checking into one system.

The idea is to give AI the structure and tools needed to manage real work across an organization.

**Mushaf aims to build an AI system that does not just answer questions, but can organize and carry out the work of a company.**

---

## Author

**Hayat Ullah**

GitHub: [@Hayatullah650](https://github.com/Hayatullah650)

## Repository

[github.com/Hayatullah650/Mushaf](https://github.com/Hayatullah650/Mushaf)
