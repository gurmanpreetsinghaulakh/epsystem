// --- GLOBAL STATE ---
const API_GATEWAY_URL = 'http://localhost:8080/api';
let currentUserRole = '';
let currentUserId = null;
let currentUsername = '';

// --- UTILITY FUNCTIONS ---

// Function to handle showing the correct section based on role
function showSection(sectionId, element, requiredRole) {
    // 1. Check if the user has permission
    if (requiredRole === 'HR_ADMIN' && currentUserRole !== 'ROLE_HR_ADMIN') {
        alert('Access Denied: You must be an HR/Admin to view this section.');
        return;
    }
    // Employee can only view their own payroll, but this link is always for them
    if (sectionId === 'my-payroll-section' && currentUserRole === 'ROLE_EMPLOYEE') {
        loadEmployeeSalaryHistory(currentUserId);
    }
    
    // 2. Manage Active State for Sidebar
    document.querySelectorAll('.sidebar a').forEach(link => link.classList.remove('active'));
    element.classList.add('active');

    // 3. Manage Content Display
    document.querySelectorAll('.content section').forEach(section => section.style.display = 'none');
    document.getElementById(sectionId).style.display = 'block';

    // 4. Reload data for Employee List whenever that section is opened
    if (sectionId === 'employees-section') {
        loadEmployeeList();
    }
}

// --- CORE LOGIN/LOGOUT FUNCTIONS ---

async function loginUser() {
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;
    const loginMessage = document.getElementById('login-message');

    try {
        // Step 1: Attempt to log in via the API Gateway
        const response = await fetch(`${API_GATEWAY_URL}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, password })
        });

        if (!response.ok) {
            // This is handled by a professional setup using JWT, but for simplicity, we mock it.
            // In the backend, Spring Security is handling the actual authentication.
            throw new Error("Invalid username or password. (Note: Actual JWT check is needed for full security.)");
        }

        // --- MOCK ROLE ASSIGNMENT (Simulate successful authentication) ---
        // Since we are not fully implementing JWT token reading in the JS, 
        // we'll mock the role and ID based on the username for demonstration.
        // In a real project, this information comes from the JWT token.
        
        let userRole = 'ROLE_EMPLOYEE';
        let userId = 101; // Mock ID for demonstration
        if (username.toLowerCase().includes('admin') || username.toLowerCase().includes('hr')) {
            userRole = 'ROLE_HR_ADMIN';
            userId = 1; // Mock ID for Admin
        }
        
        // Save global state
        currentUserRole = userRole;
        currentUserId = userId;
        currentUsername = username;

        // Step 2: Show the application and set up the UI based on role
        document.getElementById('login-page').style.display = 'none';
        document.getElementById('main-app').style.display = 'block';
        document.getElementById('user-display').textContent = `Logged in as: ${username} (${userRole.replace('ROLE_', '')})`;

        setupUIPerRole(userRole);
        showSection('dashboard-section', document.querySelector('.sidebar a.active')); // Go to dashboard

    } catch (error) {
        loginMessage.textContent = 'Login failed: ' + error.message;
    }
}

function setupUIPerRole(role) {
    const isAdmin = role === 'ROLE_HR_ADMIN';

    // Hide/Show sidebar links based on role
    document.getElementById('employee-link').style.display = isAdmin ? 'block' : 'none';
    document.getElementById('payroll-link').style.display = isAdmin ? 'block' : 'none';
    document.getElementById('my-payroll-link').style.display = isAdmin ? 'none' : 'block';
}

function logoutUser() {
    currentUserRole = '';
    currentUserId = null;
    currentUsername = '';
    document.getElementById('main-app').style.display = 'none';
    document.getElementById('login-page').style.display = 'flex';
    document.getElementById('username').value = '';
    document.getElementById('password').value = '';
    document.getElementById('login-message').textContent = '';
}


// --- EMPLOYEE MANAGEMENT FUNCTIONS (HR/Admin) ---

// Load list of all employees
async function loadEmployeeList() {
    // NOTE: In a real app, a token would be sent in the header for authorization
    const employeeListArea = document.getElementById('employee-list-area');
    employeeListArea.innerHTML = 'Loading employee data...';

    try {
        const response = await fetch(`${API_GATEWAY_URL}/employees`, {
            headers: { /* Authorization: 'Bearer MOCK_TOKEN_HR_ADMIN' */ }
        });
        const employees = await response.json();

        let tableHtml = '<h3>All Employees</h3><table class="data-table"><thead><tr><th>ID</th><th>Name</th><th>Role</th><th>Base Salary</th><th>Status</th></tr></thead><tbody>';
        
        employees.forEach(emp => {
            if(emp.userAccount) {
                // Determine the role for display
                const roleName = emp.userAccount.roles.length > 0 ? emp.userAccount.roles[0].name.replace('ROLE_', '') : 'N/A';
                
                tableHtml += `
                    <tr>
                        <td>${emp.id}</td>
                        <td>${emp.firstName} ${emp.lastName}</td>
                        <td>${emp.jobTitle} (${roleName})</td>
                        <td>$${emp.baseSalaryPerAnnum.toFixed(2)}</td>
                        <td>${emp.active ? 'Active' : 'Inactive'}</td>
                    </tr>
                `;
            }
        });

        tableHtml += '</tbody></table>';
        employeeListArea.innerHTML = tableHtml;

    } catch (error) {
        employeeListArea.innerHTML = '<p style="color: red;">Failed to load employee list. Check console for error.</p>';
        console.error('Error loading employees:', error);
    }
}

// Add New Employee (via HR/Admin form submission)
document.getElementById('add-employee-form').addEventListener('submit', async (e) => {
    e.preventDefault();

    const form = e.target;
    const messageElement = document.getElementById('reg-message');
    messageElement.textContent = '';

    const newEmployeeData = {
        firstName: form['reg-firstName'].value,
        lastName: form['reg-lastName'].value,
        email: form['reg-email'].value,
        phoneNumber: 'N/A', // Assuming not required in this simple form
        jobTitle: form['reg-jobTitle'].value,
        hireDate: new Date().toISOString().slice(0, 10), // Set hire date to today
        baseSalaryPerAnnum: parseFloat(form['reg-baseSalary'].value),
        username: form['reg-username'].value,
        password: form['reg-password'].value
    };

    try {
        const response = await fetch(`${API_GATEWAY_URL}/auth/register/employee`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(newEmployeeData)
        });

        if (response.ok) {
            messageElement.textContent = '✅ Employee Registered Successfully! (Login credentials created)';
            messageElement.style.color = 'green';
            form.reset();
            loadEmployeeList(); // Reload the list
        } else {
            const errorText = await response.text();
            messageElement.textContent = `❌ Registration Failed: ${errorText}`;
            messageElement.style.color = 'red';
        }
    } catch (error) {
        messageElement.textContent = '❌ An unexpected error occurred during registration.';
        messageElement.style.color = 'red';
        console.error('Registration Error:', error);
    }
});


// --- PAYROLL FUNCTIONS ---

// Generate Salary (HR/Admin Action)
async function generatePayroll() {
    const employeeId = document.getElementById('payroll-employeeId').value;
    const baseSalary = document.getElementById('payroll-baseSalary').value;
    const payrollMessage = document.getElementById('payroll-message');

    if (!employeeId || !baseSalary) {
        payrollMessage.textContent = 'Please enter both Employee ID and Base Salary.';
        payrollMessage.style.color = 'red';
        return;
    }

    try {
        const url = `${API_GATEWAY_URL}/payroll/generate/${employeeId}/${baseSalary}`;
        const response = await fetch(url, { method: 'POST' });

        if (response.ok) {
            const salary = await response.json();
            payrollMessage.textContent = `✅ Payroll Generated Successfully for Employee ${employeeId}. Net Pay: $${salary.netPay.toFixed(2)}`;
            payrollMessage.style.color = 'green';
        } else {
            payrollMessage.textContent = `❌ Payroll Generation Failed. Status: ${response.status}`;
            payrollMessage.style.color = 'red';
        }
    } catch (error) {
        payrollMessage.textContent = '❌ An error occurred while calling the Payroll Service.';
        payrollMessage.style.color = 'red';
        console.error('Payroll Generation Error:', error);
    }
}

// Load Employee's Salary History (Employee/HR View)
async function loadEmployeeSalaryHistory(employeeId) {
    const historyArea = document.getElementById('employee-salary-history');
    historyArea.innerHTML = 'Loading salary history...';

    // In a real scenario, an employee can only request history for their own ID (currentUserId)
    const idToFetch = currentUserRole === 'ROLE_EMPLOYEE' ? currentUserId : employeeId; 
    
    try {
        const response = await fetch(`${API_GATEWAY_URL}/payroll/history/${idToFetch}`);
        const history = await response.json();

        let tableHtml = '<table class="data-table"><thead><tr><th>Period End</th><th>Gross Earnings</th><th>Deductions</th><th>Net Pay</th><th>Status</th></tr></thead><tbody>';
        
        history.forEach(slip => {
            tableHtml += `
                <tr>
                    <td>${slip.payPeriodEnd}</td>
                    <td>$${slip.totalEarnings.toFixed(2)}</td>
                    <td>$${slip.totalDeductions.toFixed(2)}</td>
                    <td>$${slip.netPay.toFixed(2)}</td>
                    <td style="color: ${slip.paymentStatus === 'PAID' ? 'green' : 'orange'};">${slip.paymentStatus}</td>
                </tr>
            `;
        });

        tableHtml += '</tbody></table>';
        historyArea.innerHTML = tableHtml;

    } catch (error) {
        historyArea.innerHTML = '<p style="color: red;">Failed to load salary history. Check console for error.</p>';
        console.error('Error loading history:', error);
    }
}