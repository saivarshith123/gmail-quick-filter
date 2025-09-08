// --- GLOBAL VARIABLE ---
let targetEmails = [];

// --- MAIN LOGIC ---

// This function finds the right spot in the menu and adds our button.
function addCustomFilterButton() {
    // If the button already exists, don't add another one.
    if (document.getElementById('my-custom-filter-button')) {
        return;
    }

    // Find the "Sent" button to place our button after it.
    const sentButtonContainer = document.querySelector('a[href$="#sent"]')?.parentElement;
    if (!sentButtonContainer) {
        return; // "Sent" button not found, try again later.
    }

    // Don't create the button if there are no emails to filter.
    if (targetEmails.length === 0) {
        return;
    }

    // --- Create the Button ---
    const customButtonContainer = document.createElement('div');
    customButtonContainer.id = 'my-custom-filter-button';
    customButtonContainer.className = sentButtonContainer.className;

    const link = document.createElement('a');
    link.className = 'J-Ke n0';
    link.href = '#';
    link.innerHTML = `
        <div class="a-D-B a-D-B-V">
            <div class="a-D-B-V-L a-D-B-V-L-G">
                <div class="a-D-B-V-L-C">
                    <div class="a-D-B-V-L-E">
                        <span class="nU a-D-B-V-L-F-C">🎯</span> <span class="a-D-B-V-L-F">My Senders</span> </div>
                </div>
            </div>
        </div>
    `;

    customButtonContainer.appendChild(link);

    // --- Make the Button Work ---
    link.addEventListener('click', (event) => {
        event.preventDefault();
        const searchQuery = targetEmails.map(email => `from:${email}`).join(' OR ');
        window.location.hash = `search/${encodeURIComponent(searchQuery)}`;
    });

    // --- Add the Button to the Page ---
    sentButtonContainer.after(customButtonContainer);
}

// --- INITIALIZATION AND UPDATES ---

// Function to fetch emails from storage and update the button
function initialize() {
    chrome.storage.sync.get(['targetEmails'], (result) => {
        if (result.targetEmails) {
            targetEmails = result.targetEmails;
        }
        // Attempt to add the button with the loaded emails
        addCustomFilterButton();
    });
}

// Listen for changes in storage. If the user saves a new list, update it here.
chrome.storage.onChanged.addListener((changes, namespace) => {
    if (namespace === 'sync' && changes.targetEmails) {
        targetEmails = changes.targetEmails.newValue || [];
        // Since the list changed, we remove the old button to recreate it.
        const oldButton = document.getElementById('my-custom-filter-button');
        if (oldButton) {
            oldButton.remove();
        }
        addCustomFilterButton(); // Re-add the button with the new logic.
    }
});

// Gmail loads dynamically, so we run our check periodically.
// Also, call initialize() right away to get the saved emails.
initialize();
setInterval(addCustomFilterButton, 1000);
