document.addEventListener("DOMContentLoaded", function () {
    // Update the copyright year on every page.
    document.querySelectorAll(".year").forEach(function (element) {
        element.textContent = new Date().getFullYear();
    });

    // Mobile navigation menu.
    const menuButton = document.querySelector(".menu-toggle");
    const navigation = document.querySelector(".nav-links");

    if (menuButton && navigation) {
        menuButton.addEventListener("click", function () {
            const isOpen = navigation.classList.toggle("open");

            menuButton.setAttribute("aria-expanded", String(isOpen));
            menuButton.textContent = isOpen ? "✕" : "☰";
        });
    }

    // Password generator elements (only available on generator.html).
    const output = document.getElementById("passwordOutput");

    if (output) {
        const slider = document.getElementById("lengthSlider");
        const lengthValue = document.getElementById("lengthValue");
        const generateButton = document.getElementById("generateBtn");
        const copyButton = document.getElementById("copyBtn");
        const errorMessage = document.getElementById("generatorError");
        const strengthLabel = document.getElementById("strengthLabel");
        const strengthText = document.getElementById("strengthText");
        const strengthBar = document.getElementById("strengthBar");
        const toast = document.getElementById("toast");

        let toastTimer;

        // Available character groups.
        const characterGroups = [
            {
                id: "uppercase",
                characters: "ABCDEFGHIJKLMNOPQRSTUVWXYZ"
            },
            {
                id: "lowercase",
                characters: "abcdefghijklmnopqrstuvwxyz"
            },
            {
                id: "numbers",
                characters: "0123456789"
            },
            {
                id: "symbols",
                characters: "!@#$%^&*()-_=+[]{};:,.?/~"
            }
        ];

        // Return a secure random integer without modulo bias.
        function secureRandomIndex(maximum) {
            if (!window.crypto || !window.crypto.getRandomValues) {
                throw new Error("Secure random generation is not supported by this browser.");
            }

            const randomByte = new Uint8Array(1);
            const limit = Math.floor(256 / maximum) * maximum;

            do {
                window.crypto.getRandomValues(randomByte);
            } while (randomByte[0] >= limit);

            return randomByte[0] % maximum;
        }

        // Securely shuffle an array using Fisher-Yates.
        function secureShuffle(items) {
            for (let index = items.length - 1; index > 0; index--) {
                const randomPosition = secureRandomIndex(index + 1);

                [items[index], items[randomPosition]] =
                    [items[randomPosition], items[index]];
            }

            return items;
        }

        // Update the password length shown beside the slider.
        slider.addEventListener("input", function () {
            lengthValue.textContent = slider.value;
        });

        // Update the visual strength indicator.
        function updateStrength(length, selectedCount) {
            let score = 0;

            if (length >= 12) score++;
            if (length >= 16) score++;
            if (selectedCount >= 3) score++;
            if (selectedCount === 4 && length >= 20) score++;

            const strengthNames = [
                "Weak",
                "Fair",
                "Good",
                "Strong",
                "Very Strong"
            ];

            const barWidths = [15, 35, 58, 80, 100];

            strengthLabel.textContent = strengthNames[score];
            strengthText.textContent =
                length + " characters · " + selectedCount + " character sets";

            strengthBar.style.width = barWidths[score] + "%";
        }

        // Generate a password from the selected character groups.
        function generatePassword() {
            errorMessage.textContent = "";

            const selectedGroups = characterGroups.filter(function (group) {
                return document.getElementById(group.id).checked;
            });

            const passwordLength = Number(slider.value);

            if (selectedGroups.length === 0) {
                errorMessage.textContent =
                    "Please select at least one character type.";
                return;
            }

            if (passwordLength < selectedGroups.length) {
                errorMessage.textContent =
                    "Increase the length to include all selected character types.";
                return;
            }

            try {
                const allCharacters = selectedGroups
                    .map(function (group) {
                        return group.characters;
                    })
                    .join("");

                const passwordCharacters = [];

                // Add at least one character from every selected group.
                selectedGroups.forEach(function (group) {
                    const randomPosition =
                        secureRandomIndex(group.characters.length);

                    passwordCharacters.push(
                        group.characters[randomPosition]
                    );
                });

                // Fill the remaining password positions.
                while (passwordCharacters.length < passwordLength) {
                    const randomPosition =
                        secureRandomIndex(allCharacters.length);

                    passwordCharacters.push(
                        allCharacters[randomPosition]
                    );
                }

                // Shuffle the characters securely.
                secureShuffle(passwordCharacters);

                output.value = passwordCharacters.join("");

                updateStrength(passwordLength, selectedGroups.length);
            } catch (error) {
                errorMessage.textContent =
                    error.message || "Unable to generate a secure password.";
            }
        }

        // Display a temporary toast message.
        function showToast(message) {
            toast.textContent = message;
            toast.classList.add("show");

            window.clearTimeout(toastTimer);

            toastTimer = window.setTimeout(function () {
                toast.classList.remove("show");
            }, 2200);
        }

        // Generate a password when the button is clicked.
        generateButton.addEventListener("click", generatePassword);

        // Copy the generated password to the clipboard.
        copyButton.addEventListener("click", async function () {
            if (!output.value) {
                showToast("Generate a password first.");
                return;
            }

            try {
                if (!navigator.clipboard || !window.isSecureContext) {
                    throw new Error("Clipboard API unavailable");
                }

                await navigator.clipboard.writeText(output.value);
                showToast("✓ Password copied!");
            } catch (error) {
                // Fallback for browsers where Clipboard API is unavailable.
                output.focus();
                output.select();

                const copied = document.execCommand("copy");

                showToast(
                    copied
                        ? "✓ Password copied!"
                        : "Please select and copy the password."
                );
            }
        });

        // Generate the first password when the generator page loads.
        generatePassword();
    }

    // Contact form demonstration. No server or email service is connected.
    const contactForm = document.getElementById("contactForm");

    if (contactForm) {
        contactForm.addEventListener("submit", function (event) {
            event.preventDefault();

            const feedback = document.getElementById("contactFeedback");

            feedback.textContent =
                "Thank you! This demo form works locally, but no message was sent to a server.";

            contactForm.reset();
        });
    }
});
