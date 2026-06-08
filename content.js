function autoLogin() {
    chrome.storage.local.get(["username", "password", "enabled"], (data) => {
        if (!data || !data.enabled) {
            return;
        }

        const usernameInput = document.querySelector('input[name="username"]');
        const passwordInput = document.querySelector('input[name="password"]');

        // LOGIN FORM EXISTS
        if (usernameInput && passwordInput) {
            console.log("Login Form Found");

            // FILL FORM
            usernameInput.value = data.username || "";
            passwordInput.value = data.password || "";

            // TERMS CHECKBOX
            const checkbox = document.querySelector('input[type="checkbox"]');
            if (checkbox && !checkbox.checked) {
                checkbox.click();
            }

            // LOGIN BUTTON
            const loginBtn = document.querySelector("#loginbtn");
            if (loginBtn) {
                loginBtn.disabled = false;
                console.log("Logging In");

                setTimeout(() => {
                    loginBtn.click();

                    let attempts = 0;

                    const waitForSuccess = setInterval(() => {
                        attempts += 1;

                        const usernameStillExists = document.querySelector('input[name="username"]');
                        const passwordStillExists = document.querySelector('input[name="password"]');

                        if (!usernameStillExists && !passwordStillExists) {
                            clearInterval(waitForSuccess);
                            window.close();
                            return;
                        }

                        if (attempts >= 10) {
                            clearInterval(waitForSuccess);
                        }
                    }, 1000);
                }, 1000);
            }
        } else {
            console.log("Already Connected");
        }
    });
}

// START
window.addEventListener("load", () => {
    setTimeout(() => {
        autoLogin();
    }, 2000);
});