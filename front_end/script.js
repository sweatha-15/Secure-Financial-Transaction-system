// Wait for the document to load
document.addEventListener('DOMContentLoaded', () => {
    // Fetch initial data when the page loads
    fetchUsers();
    fetchAccounts();

    // Handle form submission to add a user (registration)
    document.getElementById('userForm').addEventListener('submit', function (event) {
        event.preventDefault();

        // Gather form data
        const userData = {
            First_Name: document.getElementById('firstName').value,
            Last_Name: document.getElementById('lastName').value,
            Email: document.getElementById('email').value,
            Password: document.getElementById('password').value,
            Phone_Number: document.getElementById('phoneNumber').value,
            Address: document.getElementById('address').value
        };

        // Send a POST request to create a new user
        fetch('/api/users', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(userData)
        })
            .then(response => response.json())
            .then(data => {
                if (data.success) {
                    alert('User created successfully!');
                    fetchUsers();  // Refresh the user list
                    document.getElementById('userForm').reset();  // Clear the form
                } else {
                    alert('Error creating user');
                }
            })
            .catch(error => alert('Error: ' + error));
    });

    // Handle form submission to create an account
    document.getElementById('accountForm').addEventListener('submit', function (event) {
        event.preventDefault();

        // Gather account data
        const accountData = {
            Account_Type: document.getElementById('accountType').value,
            Balance: document.getElementById('balance').value,
            Currency: document.getElementById('currency').value,
            Bank_Name: document.getElementById('bankName').value
        };

        // Send a POST request to create a new account
        fetch('/api/accounts', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(accountData)
        })
            .then(response => response.json())
            .then(data => {
                if (data.success) {
                    alert('Account created successfully!');
                    fetchAccounts();  // Refresh the account list
                    document.getElementById('accountForm').reset();  // Clear the form
                } else {
                    alert('Error creating account');
                }
            })
            .catch(error => alert('Error: ' + error));
    });

    // Handle account deletion (soft delete)
    document.getElementById('accountDeleteForm').addEventListener('submit', function (event) {
        event.preventDefault();

        const accountId = document.getElementById('accountIdToDelete').value;

        // Send a DELETE request to close the account
        fetch(`/api/accounts/${accountId}`, {
            method: 'DELETE'
        })
            .then(response => response.json())
            .then(data => {
                if (data.success) {
                    alert('Account closed successfully!');
                    fetchAccounts();  // Refresh the account list
                } else {
                    alert('Error closing account');
                }
            })
            .catch(error => alert('Error: ' + error));
    });
});

// Function to fetch and display all users
function fetchUsers() {
    fetch('/api/users')
        .then(response => response.json())
        .then(data => {
            const tableBody = document.querySelector('#userTable tbody');
            tableBody.innerHTML = '';  // Clear existing rows

            data.data.forEach(user => {
                const row = tableBody.insertRow();
                row.insertCell(0).textContent = user.First_Name + " " + user.Last_Name;
                row.insertCell(1).textContent = user.Email;
                row.insertCell(2).textContent = user.Phone_Number;
                row.insertCell(3).textContent = user.Status;
            });
        })
        .catch(error => alert('Error fetching users: ' + error));
}

// Function to fetch and display all accounts
function fetchAccounts() {
    fetch('/api/accounts')
        .then(response => response.json())
        .then(data => {
            const tableBody = document.querySelector('#accountTable tbody');
            tableBody.innerHTML = '';  // Clear existing rows

            data.data.forEach(account => {
                const row = tableBody.insertRow();
                row.insertCell(0).textContent = account.Account_ID;
                row.insertCell(1).textContent = account.Account_Type;
                row.insertCell(2).textContent = `$${account.Balance.toFixed(2)}`;
                row.insertCell(3).textContent = account.Account_Status;
                row.insertCell(4).textContent = account.Bank_Name;
            });
        })
        .catch(error => alert('Error fetching accounts: ' + error));
}
