document.addEventListener("DOMContentLoaded", () => {
  try {
    const accountsContainer = document.getElementById("accountsContainer");
    const addUserForm = document.getElementById("addUserForm");
    const nameInput = document.getElementById("nameInput");
    const usernameInput = document.getElementById("usernameInput");
    const passwordInput = document.getElementById("passwordInput");
    const enabled = document.getElementById("enabled");
    const statusText = document.getElementById("statusText");
    const saveBtn = document.getElementById("saveBtn");
    const addAccountBtn = document.getElementById("addAccountBtn");
    const cancelAddBtn = document.getElementById("cancelAddBtn");
    const submitAddBtn = document.getElementById("submitAddBtn");

    let accounts = [];
    let selectedId = null;

    function makeId() {
      return 'acct_' + Date.now() + '_' + Math.floor(Math.random() * 1000);
    }

    function getFallbackDisplayName(username) {
      const cleanUsername = String(username || '').trim();
      if (!cleanUsername) {
        return 'User';
      }
      const lastFour = cleanUsername.slice(-4);
      return lastFour ? lastFour : cleanUsername;
    }

    function normalizeAccount(account) {
      const username = String(account.username || '').trim();
      const password = String(account.password || '').trim();
      const displayName = String(account.displayName || '').trim() || getFallbackDisplayName(username);

      return {
        id: account.id || makeId(),
        displayName,
        username,
        password
      };
    }

    function persistSettings() {
      chrome.storage.local.set({
        accounts,
        selectedId,
        enabled: enabled ? enabled.checked : false
      });
    }

    function hideAddForm() {
      if (addUserForm) {
        addUserForm.classList.add('hidden');
      }
      if (nameInput) nameInput.value = '';
      if (usernameInput) usernameInput.value = '';
      if (passwordInput) passwordInput.value = '';
    }

    function showAddForm() {
      if (addUserForm) {
        addUserForm.classList.remove('hidden');
      }
      if (nameInput) {
        nameInput.focus();
      }
    }

    function createAccountElement(account) {
      const row = document.createElement('div');
      row.className = 'account-card';

      const header = document.createElement('div');
      header.className = 'account-card-header';

      const headerLeft = document.createElement('label');
      headerLeft.className = 'account-radio-label';

      const radio = document.createElement('input');
      radio.type = 'radio';
      radio.name = 'selectedAccount';
      radio.checked = account.id === selectedId;
      radio.addEventListener('change', () => {
        selectedId = account.id;
      });

      const accountTitle = document.createElement('span');
      accountTitle.textContent = account.displayName || 'User';

      headerLeft.appendChild(radio);
      headerLeft.appendChild(accountTitle);

      const removeBtn = document.createElement('button');
      removeBtn.type = 'button';
      removeBtn.textContent = 'Remove';
      removeBtn.className = 'account-remove-btn';
      removeBtn.addEventListener('click', () => {
        accounts = accounts.filter(a => a.id !== account.id);
        if (selectedId === account.id) selectedId = accounts.length ? accounts[0].id : null;
        persistSettings();
        renderAccounts();
      });

      header.appendChild(headerLeft);
      header.appendChild(removeBtn);

      row.appendChild(header);

      return row;
    }

    function renderAccounts() {
      if (!accountsContainer) return;
      accountsContainer.innerHTML = '';
      accounts.forEach(acc => {
        accountsContainer.appendChild(createAccountElement(acc));
      });

      if (!accounts.length) {
        const emptyState = document.createElement('div');
        emptyState.className = 'empty-state';
        emptyState.textContent = 'No saved users yet.';
        accountsContainer.appendChild(emptyState);
      }
    }

    // Load saved data (migrate legacy single username/password if present)
    chrome.storage.local.get(["accounts", "selectedId", "enabled", "username", "password"], (data) => {
      try {
        if (Array.isArray(data.accounts) && data.accounts.length) {
          accounts = data.accounts.map(normalizeAccount);
          selectedId = data.selectedId || (accounts[0] && accounts[0].id);
        } else if (data.username || data.password) {
          // migrate old keys into accounts
          const id = makeId();
          accounts = [normalizeAccount({
            id,
            displayName: getFallbackDisplayName(data.username || ''),
            username: data.username || '',
            password: data.password || ''
          })];
          selectedId = id;
        } else {
          accounts = [];
          selectedId = null;
        }

        if (enabled) enabled.checked = data.enabled || false;
        if (statusText) statusText.innerText = "Auto Login Ready";
        renderAccounts();
      } catch (e) {
        console.error('Error applying stored data', e);
        if (statusText) statusText.innerText = "Error loading settings";
      }
    });

    if (addAccountBtn) {
      addAccountBtn.addEventListener('click', () => {
        if (addUserForm && !addUserForm.classList.contains('hidden')) {
          hideAddForm();
          return;
        }
        showAddForm();
      });
    }

    if (cancelAddBtn) {
      cancelAddBtn.addEventListener('click', () => {
        hideAddForm();
      });
    }

    if (submitAddBtn) {
      submitAddBtn.addEventListener('click', () => {
        const username = String(usernameInput ? usernameInput.value : '').trim();
        const password = String(passwordInput ? passwordInput.value : '').trim();
        const rawName = String(nameInput ? nameInput.value : '').trim();

        if (!username || !password) {
          if (statusText) statusText.innerText = 'Username and password are required';
          return;
        }

        const acc = normalizeAccount({
          id: makeId(),
          displayName: rawName || getFallbackDisplayName(username),
          username,
          password
        });

        accounts = [acc, ...accounts.filter(item => item.username !== username)];
        selectedId = acc.id;

        if (nameInput) nameInput.value = '';
        if (usernameInput) usernameInput.value = '';
        if (passwordInput) passwordInput.value = '';

        persistSettings();

        renderAccounts();
        if (statusText) statusText.innerText = `Added ${acc.displayName}`;
        hideAddForm();
        setTimeout(() => {
          if (statusText) statusText.innerText = 'Auto Login Ready';
        }, 1800);
      });
    }

    // Save settings
    if (saveBtn) {
      saveBtn.addEventListener("click", () => {
        try {
          persistSettings();
          if (statusText) statusText.innerText = "Settings Saved Successfully";
          setTimeout(() => {
            if (statusText) statusText.innerText = "Auto Login Ready";
          }, 2000);
        } catch (e) {
          console.error('Error saving settings', e);
          if (statusText) statusText.innerText = "Error saving settings";
        }
      });
    } else {
      console.warn('popup: saveBtn not found');
    }
  } catch (err) {
    console.error('popup initialization failed', err);
  }
});