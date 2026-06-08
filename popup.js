document.addEventListener("DOMContentLoaded", () => {
  try {
    const username = document.getElementById("username");
    const password = document.getElementById("password");
    const enabled = document.getElementById("enabled");
    const statusText = document.getElementById("statusText");
    const saveBtn = document.getElementById("saveBtn");

    if (!statusText) {
      console.warn('popup: statusText element not found');
    }

    // Load saved data
    chrome.storage.local.get(["username", "password", "enabled"], (data) => {
      try {
        if (username && data.username) username.value = data.username;
        if (password && data.password) password.value = data.password;
        if (enabled) enabled.checked = data.enabled || false;
        if (statusText) statusText.innerText = "Auto Login Ready";
      } catch (e) {
        console.error('Error applying stored data', e);
        if (statusText) statusText.innerText = "Error loading settings";
      }
    });

    // Save settings
    if (saveBtn) {
      saveBtn.addEventListener("click", () => {
        try {
          chrome.storage.local.set({
            username: username ? username.value : '',
            password: password ? password.value : '',
            enabled: enabled ? enabled.checked : false
          });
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