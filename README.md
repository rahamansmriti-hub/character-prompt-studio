# 🎨 Character Prompt Studio

A Python-based Character Studio designed to create, manage, and organize fictional character profiles.

This project allows users to build detailed character profiles by defining their personal details, personality, appearance, occupation, and outfits.

## ✨ Features

- Create and manage character profiles.
- Store character information in JSON format.
- Define character personality and appearance.
- Manage character outfits and other details.
- Search and edit character information.
- Interactive frontend interface.
- Backend API built using Python.

## 🛠️ Technologies Used

| Technology | Purpose |
|---|---|
| Python | Backend development |
| FastAPI | API development |
| HTML | Frontend structure |
| CSS | Frontend styling |
| JavaScript | Frontend functionality |
| JSON | Character data storage |

## 📁 Project Structure

```text
character-prompt-studio/
│
├── assets/
│   ├── svg.hana
│   └── svg.ren
│
├── backend/
│   ├── api.py
│   ├── character.json
│   └── character_studio.py
│
├── fronend/
│   ├── index.html
│   ├── script.js
│   └── style.css
│
├── .gitignore
└── README.md
```

## 🚀 Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/rahamansmriti-hub/character-prompt-studio.git
```

### 2. Navigate to the project

```bash
cd character-prompt-studio
```

### 3. Set up a virtual environment

```bash
python -m venv venv
```

Activate it on Windows:

```bash
venv\Scripts\activate
```

### 4. Install dependencies

Install the required Python packages used by the backend.

### 5. Run the backend

```bash
cd backend
uvicorn api:app --reload
```

The API will be available at:

```text
http://127.0.0.1:8000
```

API documentation:

```text
http://127.0.0.1:8000/docs
```

## 🎭 Sample Characters

The project includes fictional character assets such as:

- Hana
- Ren

## 📸 Screenshots

*Screenshots of the application will be added here.*

## 🎯 Project Objective

The objective of this project is to practice Python programming, object-oriented programming, backend API development, frontend integration, and JSON-based data management through a practical application.

## 👩‍💻 Developer

**Smriti**

Computer Science Student | Aspiring Software Developer

GitHub: [rahamansmriti-hub](https://github.com/rahamansmriti-hub)

---

*Built with curiosity, creativity, and a passion for learning.* 🌱
## 🌐 Local Development

The backend API runs locally during development.

- **Base URL:** `http://127.0.0.1:8000`
- **API Documentation:** `http://127.0.0.1:8000/docs`

Note: These URLs are for local development only. They are not publicly hosted endpoints.
