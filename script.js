async function loadEmployees() {
    const tableBody = document.getElementById("employeeTableBody");

    if (!tableBody) return;

    try {
        // const response = await fetch("https://dummy.restapiexample.com/api/v1/employees");
        const response = await fetch('https://dummyjson.com/users')
        console.log(response);
        
        if (!response.ok) {
            if (response.status === 429) {
                tableBody.innerHTML = `
                    <tr>
                        <td colspan="5" class="text-center text-danger">
                            Too many requests. Please try again after some time.
                        </td>
                    </tr>
                `;
                return;
            }

            throw new Error(`HTTP error! Status: ${response.status}`);
        }

        const result = await response.json();
        console.log(result);
        
        // const employeeList = result.data;

        // tableBody.innerHTML = employeeList.map(employee => `
        //     <tr>
        //         <td>${employee.id}</td>
        //         <td>${employee.employee_name}</td>
        //         <td>${employee.employee_salary}</td>
        //         <td>${employee.employee_age}</td>
        //         <td>
        //             ${employee.profile_image
        //                 ? `<img src="${employee.profile_image}" width="50" alt="${employee.employee_name}">`
        //                 : "No Image"}
        //         </td>
        //     </tr>
        // `).join("");

        const employeeList = result.users;

        tableBody.innerHTML = employeeList.map(employee => `
            <tr>
                <td>${employee.id}</td>
                <td>${employee.firstName} ${employee.lastName}</td>
                <td>${employee.gender}</td>
                <td>${employee.age}</td>
                <td>${employee.bloodGroup}</td>
                <td>
                    ${employee.image
                        ? `<img src="${employee.image}" width="50" alt="${employee.firstName}">`
                        : "No Image"}
                </td>
            </tr>
        `).join("");
    } catch (error) {
        tableBody.innerHTML = `
            <tr>
                <td colspan="5" class="text-center text-danger">
                    Failed to load employee data.
                </td>
            </tr>
        `;
        console.error("Error fetching employees:", error);
    }
}

document.addEventListener("DOMContentLoaded", loadEmployees);

const employeeForm = document.getElementById("employeeForm");

if (employeeForm) {
    employeeForm.addEventListener("submit", async function (e) {
        e.preventDefault();

        const fullName = document.getElementById("ename").value.trim();
        const email = document.getElementById("email").value.trim();
        const department = document.getElementById("department").value;
        const age = parseInt(document.getElementById("age").value, 10);
        const joiningDate = document.getElementById("joiningDate").value;
        const gender = document.querySelector('input[name="gender"]:checked').value;

        const selectedSkills = Array.from(
            document.querySelectorAll('input[name="skills[]"]:checked')
        ).map(skill => skill.value);

        const nameParts = fullName.split(" ");
        const firstName = nameParts[0] || "";
        const lastName = nameParts.slice(1).join(" ") || "";

        const employeeData = {
            firstName: firstName,
            lastName: lastName,
            email: email,
            age: age,
            gender: gender,
            company: {
                department: department
            },
            skills: selectedSkills,
            joiningDate: joiningDate
        };

        try {
            const response = await fetch("https://dummyjson.com/users/add", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(employeeData)
            });

            const result = await response.json();
            console.log("Employee created successfully:", result);
            alert("Employee created successfully!");

            employeeForm.reset();
        } catch (error) {
            console.error("Error creating employee:", error);
            alert("Failed to create employee.");
        }
    });
}

let allEmployees = [];

async function loadEmployees() {
    const tableBody = document.getElementById("employeeTableBody");
    if (!tableBody) return;

    try {
        const response = await fetch("https://dummyjson.com/users");
        const result = await response.json();

        allEmployees = result.users || [];

        const totalEmployeeCount = document.getElementById("totalEmployeeCount");
        if (totalEmployeeCount) {
            totalEmployeeCount.textContent = allEmployees.length;
        }

        renderEmployees(allEmployees);
    } catch (error) {
        tableBody.innerHTML = `
            <tr>
                <td colspan="6" class="text-center text-danger">
                    Failed to load employee data.
                </td>
            </tr>
        `;
        console.error("Error fetching employees:", error);
    }
}

function renderEmployees(employeeList) {
    const tableBody = document.getElementById("employeeTableBody");
    const employeeCount = document.getElementById("employeeCount");

    if (!tableBody) return;

    if (employeeCount) {
        employeeCount.textContent = employeeList.length;
    }

    if (employeeList.length === 0) {
        tableBody.innerHTML = `
            <tr>
                <td colspan="6" class="text-center text-muted">
                    No employees found.
                </td>
            </tr>
        `;
        return;
    }

    tableBody.innerHTML = employeeList.map(employee => `
        <tr>
            <td>${employee.id}</td>
            <td>${employee.firstName} ${employee.lastName}</td>
            <td>${employee.gender}</td>
            <td>${employee.age}</td>
            <td>${employee.bloodGroup || "N/A"}</td>
            <td>
                <img src="${employee.image}" alt="${employee.firstName}" width="50" height="50" style="object-fit:cover; border-radius:50%;">
            </td>
        </tr>
    `).join("");
}

function applyFilters() {
    const searchInput = document.getElementById("searchInput");
    const genderFilter = document.getElementById("genderFilter");

    const searchValue = searchInput ? searchInput.value.toLowerCase().trim() : "";
    const selectedGender = genderFilter ? genderFilter.value.toLowerCase() : "all";

    const filteredEmployees = allEmployees.filter(employee => {
        const fullName = `${employee.firstName} ${employee.lastName}`.toLowerCase();

        const matchesSearch = fullName.includes(searchValue);
        const matchesGender =
            selectedGender === "all" ||
            employee.gender.toLowerCase() === selectedGender;

        return matchesSearch && matchesGender;
    });

    renderEmployees(filteredEmployees);
}

document.addEventListener("DOMContentLoaded", function () {
    loadEmployees();

    const searchInput = document.getElementById("searchInput");
    const genderFilter = document.getElementById("genderFilter");

    if (searchInput) {
        searchInput.addEventListener("input", applyFilters);
    }

    if (genderFilter) {
        genderFilter.addEventListener("change", applyFilters);
    }
});