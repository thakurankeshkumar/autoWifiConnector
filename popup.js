const username = document.getElementById("username");
const password = document.getElementById("password");
const enabled = document.getElementById("enabled");
const statusText = document.getElementById("statusText");
/* LOAD SAVED DATA */

chrome.storage.local.get(["username", "password", "enabled"], (data) => {
  if (data.username) {
    username.value = data.username;
  }
  if (data.password) {
    password.value = data.password;
  }
  enabled.checked = data.enabled || false;
  statusText.innerText = "Auto Login Ready";
});

/* SAVE SETTINGS */

document.getElementById("saveBtn").addEventListener("click", () => {
  chrome.storage.local.set({
    username: username.value,
    password: password.value,
    enabled: enabled.checked
  });
  statusText.innerText = "Settings Saved Successfully";
  setTimeout(() => {
    statusText.innerText = "Auto Login Ready";
  }, 2000);
});