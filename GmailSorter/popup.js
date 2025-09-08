let currentEmails = [];
const emailTableBody = document.getElementById('emailTableBody');
const newEmailInput = document.getElementById('newEmailInput');
const addButton = document.getElementById('addButton');
const statusDiv = document.getElementById('status');

// --- Main Functions ---

// Renders the entire table based on the currentEmails array
function renderTable() {
    emailTableBody.innerHTML = ''; // Clear the table first
    if (currentEmails.length === 0) {
        emailTableBody.innerHTML = `<tr><td colspan="2" style="text-align:center; color:#5f6368;">No emails added yet.</td></tr>`;
        return;
    }
    currentEmails.forEach(email => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${email}</td>
            <td style="text-align: center;">
                <button class="remove-btn" data-email="${email}">
                    &times;
                </button>
            </td>
        `;
        emailTableBody.appendChild(row);
    });
}

// Saves the current array of emails to Chrome's storage
function saveEmailsToStorage() {
    chrome.storage.sync.set({ targetEmails: currentEmails });
}

// Handles adding a new email
function handleAddEmail() {
    const newEmail = newEmailInput.value.trim().toLowerCase();

    // Validations
    if (!newEmail) {
        showStatus('Please enter an email address.', 'error');
        return;
    }
    if (currentEmails.includes(newEmail)) {
        showStatus('This email is already in the list.', 'error');
        return;
    }

    currentEmails.push(newEmail);
    saveEmailsToStorage();
    renderTable();
    newEmailInput.value = ''; // Clear input field
    newEmailInput.focus();
    showStatus('Email added successfully!', 'success');
}

// Handles removing an email
function handleRemoveEmail(emailToRemove) {
    currentEmails = currentEmails.filter(email => email !== emailToRemove);
    saveEmailsToStorage();
    renderTable();
    showStatus('Email removed.', 'success');
}

// --- Utility Functions ---

// Shows a status message for a few seconds
let statusTimeout;
function showStatus(message, type) {
    clearTimeout(statusTimeout);
    statusDiv.textContent = message;
    statusDiv.className = `status-message visible ${type}`;
    statusTimeout = setTimeout(() => {
        statusDiv.classList.remove('visible');
    }, 2500);
}

// --- Event Listeners ---

// Load emails and render table when the popup opens
document.addEventListener('DOMContentLoaded', () => {
    chrome.storage.sync.get(['targetEmails'], (result) => {
        if (result.targetEmails) {
            currentEmails = result.targetEmails;
        }
        renderTable();
    });
});

// Listen for clicks on the "Add" button
addButton.addEventListener('click', handleAddEmail);

// Listen for Enter key in the input field
newEmailInput.addEventListener('keypress', (event) => {
    if (event.key === 'Enter') {
        handleAddEmail();
    }
});

// Listen for clicks on the remove buttons (using event delegation)
emailTableBody.addEventListener('click', (event) => {
    if (event.target.classList.contains('remove-btn')) {
        const email = event.target.dataset.email;
        handleRemoveEmail(email);
    }
});
