// Define default users and their roles
const USERS = {
    'admin': { password: 'admin123', role: 'admin', name: 'System Admin' },
    'teacher': { password: 'teacher123', role: 'teacher', name: 'Ms. Smith' }
};

// Simulated Student Data (used for both Admin marking and Teacher reporting)
const STUDENT_DATA = [
    { id: 101, name: 'Alex Johnson', status: 'N/A', presentCount: 20, absentCount: 2, totalDays: 22 },
    { id: 102, name: 'Bella Cruz', status: 'N/A', presentCount: 18, absentCount: 4, totalDays: 22 },
    { id: 103, name: 'Chris Evans', status: 'N/A', presentCount: 22, absentCount: 0, totalDays: 22 },
    { id: 104, name: 'David Lee', status: 'N/A', presentCount: 15, absentCount: 7, totalDays: 22 },
    { id: 105, name: 'Emily White', status: 'N/A', presentCount: 21, absentCount: 1, totalDays: 22 },
];

const isReportPage = document.getElementById('main-navbar') !== null;
const isLoginPage = document.getElementById('login-form') !== null;

document.addEventListener('DOMContentLoaded', function() {
    
    // --- LOGIN PAGE LOGIC ---
    if (isLoginPage) {
        const loginForm = document.getElementById('login-form');
        const errorAlert = document.getElementById('login-error');

        loginForm?.addEventListener('submit', function(e) {
            e.preventDefault();
            errorAlert?.classList.add('d-none');
            const username = document.getElementById('username').value;
            const password = document.getElementById('password').value;
            const user = USERS[username];

            if (user && user.password === password) {
                // Successful login: Store role and name in session storage
                sessionStorage.setItem('userRole', user.role);
                sessionStorage.setItem('userName', user.name);
                sessionStorage.setItem('isLoggedIn', 'true');
                
                // Redirect to the main report page
                window.location.href = 'index.html'; 
            } else {
                errorAlert.textContent = "Invalid username or password.";
                errorAlert.classList.remove('d-none');
            }
        });
    } 
    
    // --- REPORT PAGE LOGIC ---
    else if (isReportPage) {
        
        // 1. Authentication Check and Role Retrieval
        const isLoggedIn = sessionStorage.getItem('isLoggedIn') === 'true';
        const currentUserRole = sessionStorage.getItem('userRole');
        const currentUserName = sessionStorage.getItem('userName');
        const logoutButton = document.getElementById('logout-btn');

        if (!isLoggedIn) {
            // Redirect to login page if not logged in
            window.location.href = 'login.html';
            return;
        }

        // Set welcome header
        document.getElementById('welcome-header').textContent = `Welcome, ${currentUserName}!`;

        // 2. Role-based View Toggle
        document.querySelectorAll('.default-hidden').forEach(el => el.style.display = 'none');
        if (currentUserRole === 'admin') {
            document.getElementById('admin-view').style.display = 'block';
            // Set default date for Admin
            document.getElementById('admin-date-select').valueAsDate = new Date();
        } else if (currentUserRole === 'teacher') {
            document.getElementById('teacher-view').style.display = 'block';
        }

        // 3. Logout Logic (Redirects to login.html)
        logoutButton.addEventListener('click', function() {
            if (confirm("Are you sure you want to log out?")) {
                sessionStorage.clear(); // Clears role, name, and login state
                window.location.href = 'login.html'; 
            }
        });

        // --- ADMIN VIEW (Marking) ---
        const adminDateSelect = document.getElementById('admin-date-select');
        const loadStudentsBtn = document.getElementById('load-students-btn');
        const adminAttendanceBody = document.getElementById('admin-attendance-body');
        
        loadStudentsBtn?.addEventListener('click', function() {
            const selectedDate = adminDateSelect.value;
            if (!selectedDate) {
                alert("Please select a date.");
                return;
            }
            
            // Display the date in the table header (Date Day Month Year)
            const dateObj = new Date(selectedDate);
            const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
            document.getElementById('current-date-span').textContent = dateObj.toLocaleDateString('en-US', options);

            renderAdminAttendance(STUDENT_DATA);
        });

        function renderAdminAttendance(students) {
            adminAttendanceBody.innerHTML = '';
            students.forEach(student => {
                const row = adminAttendanceBody.insertRow();
                row.insertCell().textContent = student.id;
                row.insertCell().textContent = student.name;
                
                // Status display cell
                const statusCell = row.insertCell();
                statusCell.textContent = student.status === 'N/A' ? 'Not Marked' : student.status;
                statusCell.id = `status-${student.id}`;

                // Action buttons
                const actionCell = row.insertCell();
                actionCell.innerHTML = `
                    <button class="btn btn-sm btn-success mark-btn" data-id="${student.id}" data-status="Present">Present</button>
                    <button class="btn btn-sm btn-danger mark-btn ms-2" data-id="${student.id}" data-status="Absent">Absent</button>
                `;
            });
            
            // Attach click handler to all new buttons
            document.querySelectorAll('.mark-btn').forEach(btn => {
                btn.addEventListener('click', handleAttendanceMarking);
            });
        }

        function handleAttendanceMarking(event) {
            const studentId = event.target.dataset.id;
            const status = event.target.dataset.status;
            const statusCell = document.getElementById(`status-${studentId}`);
            
            // SIMULATION: Update the UI
            statusCell.textContent = status;
            statusCell.className = status === 'Present' ? 'text-success fw-bold' : 'text-danger fw-bold';
            
            console.log(`Marked Student ${studentId} as ${status} on ${adminDateSelect.value}`);
        }

        // --- TEACHER VIEW (Reporting & Chart) ---
        const viewReportBtn = document.getElementById('view-report-btn');
        const teacherReportBody = document.getElementById('teacher-report-body');
        const teacherDateSelect = document.getElementById('teacher-date-select'); // NEW
        const teacherYearSelect = document.getElementById('teacher-year-select'); // NEW
        const attendanceBarChartContext = document.getElementById('attendanceBarChart')?.getContext('2d');
        let chartInstance = null; 
        
        // NEW FUNCTION: Populate Year Selector 
        function populateYearSelector() {
            const currentYear = new Date().getFullYear();
            const startYear = currentYear - 5; 
            const endYear = currentYear + 1;   

            if (teacherYearSelect) {
                for (let year = startYear; year <= endYear; year++) {
                    const option = document.createElement('option');
                    option.value = year;
                    option.textContent = year;
                    // Set the current year as default selection
                    if (year === currentYear) {
                        option.selected = true;
                    }
                    teacherYearSelect.appendChild(option);
                }
            }
            // Set the date selector to today's date by default
            if (teacherDateSelect) {
                 teacherDateSelect.valueAsDate = new Date(); 
            }
        }
        
        // Call the new function if we are on the report page
        if (currentUserRole === 'teacher') {
             populateYearSelector();
        }

        viewReportBtn?.addEventListener('click', function() {
            const selectedDate = teacherDateSelect.value;
            const selectedYear = teacherYearSelect.value;
            
            if (!selectedDate || !selectedYear) {
                alert("Please select both a date and a year.");
                return;
            }
            
            console.log(`Fetching Teacher Report for Date: ${selectedDate} and Year: ${selectedYear}`);
            // In a real system, this would fetch data filtered by date and year
            renderTeacherReport(STUDENT_DATA);
        });


        function renderTeacherReport(data) {
            teacherReportBody.innerHTML = '';
            
            const studentNames = [];
            const attendancePercentages = [];

            data.forEach(student => {
                const row = teacherReportBody.insertRow();
                row.insertCell().textContent = student.id;
                row.insertCell().textContent = student.name;
                row.insertCell().textContent = student.presentCount;
                row.insertCell().textContent = student.absentCount;
                
                // Calculate Percentage for the chart
                const percentage = Math.round((student.presentCount / student.totalDays) * 100);
                studentNames.push(student.name);
                attendancePercentages.push(percentage);
            });
            
            // Draw Bar Graph
            drawBarChart(studentNames, attendancePercentages);
        }

        function drawBarChart(labels, data) {
             if (chartInstance) {
                chartInstance.destroy(); 
             }

             if (!attendanceBarChartContext) return;
             
             chartInstance = new Chart(attendanceBarChartContext, {
                type: 'bar',
                data: {
                    labels: labels,
                    datasets: [{
                        label: 'Attendance Percentage (%)',
                        data: data,
                        backgroundColor: '#0f4c75', 
                        borderWidth: 1
                    }]
                },
                options: {
                    responsive: true,
                    scales: {
                        y: {
                            beginAtZero: true,
                            max: 100,
                            title: { display: true, text: 'Percentage' }
                        }
                    },
                    plugins: {
                        legend: { display: false },
                        title: { display: true, text: 'Student Monthly Attendance' }
                    }
                }
            });
        }
        
        // Initial load for teacher view: Show report immediately upon login
        if (currentUserRole === 'teacher') {
             if (viewReportBtn) {
                viewReportBtn.click();
             }
        }
    }
});