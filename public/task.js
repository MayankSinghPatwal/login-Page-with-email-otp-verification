let tasks = [];


// to Load Tasks 
window.onload = function () {

  const saved = localStorage.getItem("tasks");

  if (saved) {
    tasks = JSON.parse(saved);
    displayTasks();
  }

};


// Add Task 
function addTask() {

  const text = document.getElementById("taskText").value;
  const image = document.getElementById("taskImage").files[0];

  if (text === "") {
    alert("Enter task");
    return;
  }

  if (image) {

    uploadImage(image, text);

  } else {

    saveTask(text, "");

  }

}

// imagee upload
function uploadImage(file, text) {

  const formData = new FormData();

  formData.append("image", file);

  fetch("/upload-image", {
    method: "POST",
    headers: {
    "Authorization": "Bearer " + localStorage.getItem("token")
  },
    body: formData
  })
  .then(res => res.json())
  .then(data => {

    if (data.success) {

      saveTask(text, data.filename);

    } else {

      alert("Image upload failed");

    }

  });

}


function saveTask(text, filename) {

  const task = {
    id: Date.now(),
    text: text,
    image: filename
  };

  tasks.push(task);

  localStorage.setItem("tasks", JSON.stringify(tasks));

  displayTasks();

  document.getElementById("taskText").value = "";
  document.getElementById("taskImage").value = "";

}



function displayTasks() {

  const list = document.getElementById("taskList");

  list.innerHTML = "";

  tasks.forEach(task => {

    const li = document.createElement("li");

    li.innerHTML = `

      <p>${task.text}</p>

      ${
        task.image
          ? `<img src="/uploads/${task.image}" class="task-img">`
          : ""
      }

      <div class="btn-group">

        <button class="edit-btn"
          onclick="editTask(${task.id})">Edit</button>

        <button class="delete-btn"
          onclick="deleteTask(${task.id})">Delete</button>

      </div>

    `;

    list.appendChild(li);

  });

}



function deleteTask(id) {

  if (!confirm("Delete task?")) return;

  tasks = tasks.filter(t => t.id !== id);

  localStorage.setItem("tasks", JSON.stringify(tasks));

  displayTasks();

}



function editTask(id) {

  const task = tasks.find(t => t.id === id);

  const newText = prompt("Edit task:", task.text);

  if (newText && newText.trim() !== "") {

    task.text = newText;

    localStorage.setItem("tasks", JSON.stringify(tasks));

    displayTasks();

  }

}
