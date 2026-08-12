<<<<<<< HEAD
# TaskFlow
=======
# TaskFlow | Django Task Management Application

[![GitHub Repository](https://img.shields.io/badge/GitHub-devika64%2FTaskFlow-6366f1?style=for-the-badge&logo=github)](https://github.com/devika64/TaskFlow)

## Description

**TaskFlow** is an interactive, full-stack task management web application developed using Django. The application allows users to create, view, complete, and delete tasks dynamically.

The application incorporates JavaScript AJAX requests (`fetch()` API) to update task completion status and remove tasks asynchronously without refreshing the entire webpage.

---

## Technologies Used

- **Python**: 3.14
- **Django**: 6.1
- **HTML5**: Semantic web page structure
- **CSS3**: Modern glassmorphic dark design system with dynamic animations
- **JavaScript**: ES6+, Fetch API for asynchronous AJAX calls
- **SQLite**: Relational database storage
- **Git & GitHub**: Version control and repository management

---

## Features

- **Create New Tasks**: Form submission with real-time validation via AJAX.
- **Display Tasks**: Dynamic task grid rendering with custom priority tags and due date badges.
- **Task Details Modal**: Asynchronously view detailed task info without page navigation.
- **Mark Tasks as Completed**: Toggle task completion status dynamically using AJAX POST requests.
- **Delete Tasks**: Asynchronously remove tasks from the database with UI animations.
- **Real-Time Analytics**: Live header bar displaying total, completed, pending tasks, and completion percentage.
- **Filter & Search**: Client-side quick filter tabs (*All*, *Pending*, *Completed*) and real-time search.

---

## Task Model Fields

Each task contains:

Field | Description
--- | ---
`title` | Name of the task
`description` | Details about the task
`due_date` | Date by which the task should be completed
`is_completed` | Indicates whether the task is completed (True/False)
`priority` | Priority level (*Low*, *Medium*, *High*)
`created_at` | Timestamp of when the task was created

---

## Installation & Setup

1. **Clone the repository**:
   ```bash
   git clone https://github.com/devika64/TaskFlow.git
   cd TaskFlow
   ```

2. **Install Django**:
   ```bash
   pip install django
   ```

3. **Run database migrations**:
   ```bash
   python manage.py makemigrations
   python manage.py migrate
   ```

4. **Start the development server**:
   ```bash
   python manage.py runserver
   ```

5. **Open in browser**:
   Navigate to [http://127.0.0.1:8000/](http://127.0.0.1:8000/)

---

## Project Structure

```text
taskproject/
│
├── .gitignore
├── README.md
├── manage.py
│
├── taskproject/
│   ├── __init__.py
│   ├── settings.py
│   ├── urls.py
│   ├── asgi.py
│   └── wsgi.py
│
└── tasks/
    ├── migrations/
    │   └── 0001_initial.py
    ├── static/
    │   └── tasks/
    │       ├── css/
    │       │   └── style.css
    │       └── js/
    │           └── main.js
    ├── templates/
    │   └── tasks/
    │       └── task_list.html
    ├── __init__.py
    ├── admin.py
    ├── apps.py
    ├── forms.py
    ├── models.py
    ├── tests.py
    ├── urls.py
    └── views.py
```

---

## AJAX Functionality

The application uses JavaScript's `fetch()` API for AJAX operations to communicate with Django without reloading the page.

Example POST request for task completion toggle:

```javascript
fetch(`/complete/${id}/`, {
    method: 'POST',
    headers: {
        'X-CSRFToken': getCookie('csrftoken'),
        'Content-Type': 'application/json'
    }
});
```

Django processes the request, updates the SQLite database, and returns a JSON response containing the updated task details and live statistics.

---

## Repository Link

- **GitHub Repository**: [https://github.com/devika64/TaskFlow](https://github.com/devika64/TaskFlow)
>>>>>>> 5d109b0 (Add project documentation)
