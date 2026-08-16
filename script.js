const API_URL = "http://localhost:3000";


// ======================================
// AUTH SECTION
// ======================================

function showSignup() {
    document.getElementById("loginBox").classList.add("hidden");
    document.getElementById("signupBox").classList.remove("hidden");
}

function showLogin() {
    document.getElementById("signupBox").classList.add("hidden");
    document.getElementById("loginBox").classList.remove("hidden");
}


// ======================================
// SIGN UP
// ======================================

async function signup() {

    const name = document.getElementById("signupName").value.trim();
    const email = document.getElementById("signupEmail").value.trim();
    const password = document.getElementById("signupPassword").value;

    if (!name || !email || !password) {
        alert("Please fill in all fields.");
        return;
    }

    try {

        const response = await fetch(`${API_URL}/users`, {
            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({
                name,
                email,
                password
            })
        });

        const data = await response.json();

        if (!response.ok) {
            alert(data.message);
            return;
        }

        alert("Account created successfully! 🎉");

        document.getElementById("signupName").value = "";
        document.getElementById("signupEmail").value = "";
        document.getElementById("signupPassword").value = "";

        showLogin();

    } catch (error) {

        console.error(error);

        alert("Unable to connect to the server.");
    }
}


// ======================================
// LOGIN
// ======================================

async function login() {

    const email = document.getElementById("loginEmail").value.trim();
    const password = document.getElementById("loginPassword").value;

    if (!email || !password) {
        alert("Please enter your email and password.");
        return;
    }

    try {

        const response = await fetch(`${API_URL}/login`, {
            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({
                email,
                password
            })
        });

        const data = await response.json();

        if (!response.ok) {
            alert(data.message);
            return;
        }

        // Save JWT token
        localStorage.setItem("token", data.token);

        // Save user information
        localStorage.setItem(
            "user",
            JSON.stringify(data.user)
        );

        alert("Login successful! 🎉");

        showDashboard();

    } catch (error) {

        console.error(error);

        alert("Unable to connect to the server.");
    }
}


// ======================================
// SHOW DASHBOARD
// ======================================

function showDashboard() {

    document
        .getElementById("authSection")
        .classList.add("hidden");

    document
        .getElementById("dashboardSection")
        .classList.remove("hidden");

    const user = JSON.parse(
        localStorage.getItem("user")
    );

    if (user) {

        document.getElementById(
            "welcomeMessage"
        ).textContent =
            `Welcome, ${user.name}! 👋`;
    }

    loadTasks("all");
}


// ======================================
// LOGOUT
// ======================================

function logout() {

    localStorage.removeItem("token");
    localStorage.removeItem("user");

    document
        .getElementById("dashboardSection")
        .classList.add("hidden");

    document
        .getElementById("authSection")
        .classList.remove("hidden");

    showLogin();
}


// ======================================
// CREATE TASK
// ======================================

async function createTask() {

    const title =
        document.getElementById("taskTitle")
            .value.trim();

    const description =
        document.getElementById("taskDescription")
            .value.trim();

    if (!title) {
        alert("Please enter a task title.");
        return;
    }

    const token =
        localStorage.getItem("token");

    if (!token) {
        alert("Please login first.");
        return;
    }

    try {

        const response = await fetch(
            `${API_URL}/tasks`,
            {
                method: "POST",

                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`
                },

                body: JSON.stringify({
                    title,
                    description
                })
            }
        );

        const data = await response.json();

        if (!response.ok) {
            alert(data.message);
            return;
        }

        alert("Task created successfully! 🎉");

        document.getElementById("taskTitle").value = "";
        document.getElementById("taskDescription").value = "";

        loadTasks("all");

    } catch (error) {

        console.error(error);

        alert("Unable to create task.");
    }
}


// ======================================
// LOAD TASKS
// ======================================

async function loadTasks(filter = "all") {

    const token =
        localStorage.getItem("token");

    if (!token) {
        return;
    }

    try {

        const response = await fetch(
            `${API_URL}/tasks`,
            {
                headers: {
                    "Authorization": `Bearer ${token}`
                }
            }
        );

        const tasks = await response.json();

        if (!response.ok) {
            alert(tasks.message);
            return;
        }

        let filteredTasks = tasks;

        if (filter === "pending") {

            filteredTasks =
                tasks.filter(
                    task => !task.completed
                );
        }

        if (filter === "completed") {

            filteredTasks =
                tasks.filter(
                    task => task.completed
                );
        }

        displayTasks(filteredTasks);

    } catch (error) {

        console.error(error);

        document.getElementById(
            "taskList"
        ).innerHTML =
            "<p>Unable to load tasks.</p>";
    }
}


// ======================================
// DISPLAY TASKS
// ======================================

function displayTasks(tasks) {

    const taskList =
        document.getElementById("taskList");

    if (tasks.length === 0) {

        taskList.innerHTML = `
            <div class="empty-state">
                <p>🎉 No tasks here!</p>
            </div>
        `;

        return;
    }

    taskList.innerHTML = "";

    tasks.forEach(task => {

        const taskCard =
            document.createElement("div");

        taskCard.className =
            `task-card ${
                task.completed
                    ? "completed"
                    : ""
            }`;

        taskCard.innerHTML = `

            <div class="task-content">

                <h3>
                    ${escapeHTML(task.title)}
                </h3>

                <p>
                    ${
                        escapeHTML(
                            task.description || ""
                        )
                    }
                </p>

                <span class="status">
                    ${
                        task.completed
                            ? "✅ Completed"
                            : "⏳ Pending"
                    }
                </span>

            </div>

            <div class="task-actions">

                <button
                    onclick="toggleTask('${task._id}')"
                    class="complete-btn"
                >
                    ${
                        task.completed
                            ? "↩️ Undo"
                            : "✅ Complete"
                    }
                </button>

                <button
                    onclick="editTask('${task._id}')"
                    class="edit-btn"
                >
                    ✏️ Edit
                </button>

                <button
                    onclick="deleteTask('${task._id}')"
                    class="delete-btn"
                >
                    🗑️ Delete
                </button>

            </div>
        `;

        taskList.appendChild(taskCard);
    });
}


// ======================================
// TOGGLE TASK
// ======================================

async function toggleTask(taskId) {

    const token =
        localStorage.getItem("token");

    try {

        const response = await fetch(
            `${API_URL}/tasks/${taskId}/complete`,
            {
                method: "PATCH",

                headers: {
                    "Authorization": `Bearer ${token}`
                }
            }
        );

        const data = await response.json();

        if (!response.ok) {
            alert(data.message);
            return;
        }

        loadTasks("all");

    } catch (error) {

        console.error(error);

        alert("Unable to update task.");
    }
}


// ======================================
// EDIT TASK
// ======================================

async function editTask(taskId) {

    const newTitle =
        prompt(
            "Enter new task title:"
        );

    if (newTitle === null) {
        return;
    }

    const newDescription =
        prompt(
            "Enter new task description:"
        );

    if (newDescription === null) {
        return;
    }

    const token =
        localStorage.getItem("token");

    try {

        const response = await fetch(
            `${API_URL}/tasks/${taskId}`,
            {
                method: "PUT",

                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`
                },

                body: JSON.stringify({
                    title: newTitle,
                    description: newDescription
                })
            }
        );

        const data = await response.json();

        if (!response.ok) {
            alert(data.message);
            return;
        }

        alert("Task updated successfully! ✏️");

        loadTasks("all");

    } catch (error) {

        console.error(error);

        alert("Unable to update task.");
    }
}


// ======================================
// DELETE TASK
// ======================================

async function deleteTask(taskId) {

    const confirmed =
        confirm(
            "Are you sure you want to delete this task?"
        );

    if (!confirmed) {
        return;
    }

    const token =
        localStorage.getItem("token");

    try {

        const response = await fetch(
            `${API_URL}/tasks/${taskId}`,
            {
                method: "DELETE",

                headers: {
                    "Authorization": `Bearer ${token}`
                }
            }
        );

        const data = await response.json();

        if (!response.ok) {
            alert(data.message);
            return;
        }

        alert("Task deleted successfully! 🗑️");

        loadTasks("all");

    } catch (error) {

        console.error(error);

        alert("Unable to delete task.");
    }
}


// ======================================
// HTML SECURITY HELPER
// ======================================

function escapeHTML(value) {

    const div =
        document.createElement("div");

    div.textContent = value;

    return div.innerHTML;
}


// ======================================
// AUTO LOGIN CHECK
// ======================================

window.addEventListener(
    "DOMContentLoaded",
    () => {

        const token =
            localStorage.getItem("token");

        const user =
            localStorage.getItem("user");

        if (token && user) {

            showDashboard();

        } else {

            document
                .getElementById("authSection")
                .classList.remove("hidden");

            document
                .getElementById("dashboardSection")
                .classList.add("hidden");
        }
    }
);