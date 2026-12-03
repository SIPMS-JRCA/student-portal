import { auth, db } from "../firebase.js";

import { protectAdminPage } from "../components/adminGuard.js";

import {
    onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/12.15.0/firebase-auth.js";

import {
    collection,
    getDocs
} from "https://www.gstatic.com/firebasejs/12.15.0/firebase-firestore.js";

import {

    updateUser,
    deleteUser

}
from "../services/userService.js";

protectAdminPage();

// =========================
// Elements
// =========================

const table =
document.getElementById("usersTable");

const searchInput =
document.getElementById("searchUser");

const totalUsers =
document.getElementById("totalUsers");

const studentCount =
document.getElementById("studentCount");

const adminCount =
document.getElementById("adminCount");

let users = [];

// =========================
// Edit Modal
// =========================

const editModal =
document.getElementById("editUserModal");

const editUserId =
document.getElementById("editUserId");

const editUsername =
document.getElementById("editUsername");

const editRole =
document.getElementById("editRole");

const saveUserChanges =
document.getElementById("saveUserChanges");

const cancelEditUser =
document.getElementById("cancelEditUser");

const closeEditModal =
document.getElementById("closeEditModal");

// =========================
// Authentication
// =========================

onAuthStateChanged(auth, async(user)=>{

    if(!user){

        location.href="admin-login.html";

        return;

    }

    await loadUsers();

});

// =========================
// Load Users
// =========================

async function loadUsers(){

    const snapshot =
    await getDocs(collection(db,"users"));

    users = [];

    snapshot.forEach(doc=>{

        users.push({

            id:doc.id,

            ...doc.data()

        });

    });

    updateStatistics();

    renderUsers(users);

}

// =========================
// Statistics
// =========================

function updateStatistics(){

    totalUsers.textContent =
    users.length;

    studentCount.textContent =
    users.filter(user=>user.role==="student").length;

    adminCount.textContent =
    users.filter(user=>user.role==="admin").length;

}

// =========================
// Render Table
// =========================

function renderUsers(list){

    if(list.length===0){

        table.innerHTML=`

            <tr>

                <td colspan="5">

                    No users found.

                </td>

            </tr>

        `;

        return;

    }

    table.innerHTML="";

    list.forEach((user, index) => {

        const fullName = [
            user.firstName,
            user.secondName,
            user.lastName
        ]
        .filter(name => name && name.trim() !== "")
        .join(" ");

        table.innerHTML += `

        <tr>

            <td>${index + 1}</td>

            <td>${fullName}</td>

            <td>${user.email || "-"}</td>

            <td>

                <span class="role-badge ${user.role==="admin"?"role-admin":"role-student"}">

                    ${user.role}

                </span>

            </td>

            <td class="menu-cell">

                <button
                    class="menu-btn"
                    data-id="${user.id}">

                    <i class="fa-solid fa-ellipsis-vertical"></i>

                </button>

                <div
                    class="user-menu"
                    id="menu-${user.id}">

                    <button
                        class="view-btn"
                        data-id="${user.id}">

                        <i class="fa-solid fa-eye"></i>

                        View

                    </button>

                    <button
                        class="edit-btn"
                        data-id="${user.id}">

                        <i class="fa-solid fa-pen"></i>

                        Edit

                    </button>

                    <button
                        class="delete-btn"
                        data-id="${user.id}">

                        <i class="fa-solid fa-trash"></i>

                        Delete

                    </button>

                </div>

            </td>

        </tr>

        `;

    });

    attachEvents();

}

// =========================
// Search
// =========================

searchInput.addEventListener("input",()=>{

    const keyword =
    searchInput.value.toLowerCase();

    const filtered =
    users.filter(user=>{

        return(

            (user.username||"")
            .toLowerCase()
            .includes(keyword)

            ||

            (user.email||"")
            .toLowerCase()
            .includes(keyword)

        );

    });

    renderUsers(filtered);

});

// =========================
// Buttons
// =========================

function attachEvents(){

// =========================
// Three-dot Menu
// =========================

document.querySelectorAll(".menu-btn")
.forEach(button=>{

    button.onclick=(e)=>{

        e.stopPropagation();

        // Close all other menus
        document.querySelectorAll(".user-menu")
        .forEach(menu=>{

            if(menu.id !== `menu-${button.dataset.id}`){

                menu.classList.remove("show");

            }

        });

        // Toggle this menu
        document
        .getElementById(`menu-${button.dataset.id}`)
        .classList.toggle("show");

    };

});

    document.querySelectorAll(".edit-btn")
    .forEach(button=>{

        button.onclick=()=>{

            document.querySelectorAll(".user-menu")
            .forEach(menu=>menu.classList.remove("show"));

            const id=button.dataset.id;

            const user=
            users.find(u=>u.id===id);

            if(!user) return;

            editUserId.value=user.id;

            editUsername.value=user.username;

            editRole.value=user.role;

            editModal.classList.remove("hidden");

        };

    });

    document.querySelectorAll(".delete-btn")
    .forEach(button=>{

        button.onclick=async()=>{

            document.querySelectorAll(".user-menu")
            .forEach(menu=>menu.classList.remove("show"));

            const id=button.dataset.id;

            if(!confirm("Delete this user?")){

                return;

            }

            await deleteUser(id);

            await loadUsers();

        };

    });

}

// =========================
// Save Changes
// =========================

saveUserChanges.onclick=async()=>{

    await updateUser(

        editUserId.value,

        {

            username:
            editUsername.value.trim(),

            role:
            editRole.value

        }

    );

    editModal.classList.add("hidden");

    await loadUsers();

};

cancelEditUser.onclick=()=>{

    editModal.classList.add("hidden");

};

closeEditModal.onclick=()=>{

    editModal.classList.add("hidden");

};

window.onclick=(e)=>{

    // Close edit modal
    if(e.target===editModal){

        editModal.classList.add("hidden");

    }

    // Close all dropdown menus
    document.querySelectorAll(".user-menu")
    .forEach(menu=>{

        menu.classList.remove("show");

    });

};