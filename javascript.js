
document.addEventListener("DOMContentLoaded", function () {

    // ELEMENTS
    const searchInput = document.getElementById("searchInput");
    const searchResults = document.getElementById("searchResults");
    const serviceCards = Array.from(document.querySelectorAll(".services .card"));
    const themeToggle = document.getElementById("themeToggle");
    const showFavorites = document.getElementById("showFavorites");
    const backToTop = document.getElementById("backToTop");
    const dateTime = document.getElementById("dateTime");
    const currentYear = document.getElementById("currentYear");

    // STORAGE
    let favorites = JSON.parse(localStorage.getItem("cscFavorites") || "[]");
    let favoritesMode = false;

    // UNIQUE SERVICE ID
    serviceCards.forEach((card, index) => {
        card.dataset.serviceId = String(index);
    });

    // SAVE FAVORITES
    function saveFavorites() {
        localStorage.setItem("cscFavorites", JSON.stringify(favorites));
    }

    // CHECK FAVORITE
    function isFavorite(id) {
        return favorites.includes(String(id));
    }

    // ADD FAVORITE BUTTONS
    function addFavoriteButtons() {
        serviceCards.forEach(card => {
            if (card.querySelector(".favorite-btn")) return;

            const button = document.createElement("button");
            button.type = "button";
            button.className = "favorite-btn";
            button.setAttribute("aria-label", "Add to favorites");

            button.addEventListener("click", function () {
                toggleFavorite(card.dataset.serviceId);
            });

            card.prepend(button);
        });

        updateFavoriteButtons();
    }

    // UPDATE FAVORITE ICONS
    function updateFavoriteButtons() {
        serviceCards.forEach(card => {
            const button = card.querySelector(".favorite-btn");
            if (!button) return;

            const active = isFavorite(card.dataset.serviceId);

            button.textContent = active ? "⭐" : "☆";
            button.classList.toggle("active", active);
            button.setAttribute(
                "aria-label",
                active ? "Remove from favorites" : "Add to favorites"
            );
        });
    }

    // TOGGLE FAVORITE
    function toggleFavorite(id) {
        id = String(id);

        if (isFavorite(id)) {
            favorites = favorites.filter(item => item !== id);
        } else {
            favorites.push(id);
        }

        saveFavorites();
        updateFavoriteButtons();

        if (favoritesMode) {
            showFavoriteCards();
        }

        if (searchInput.value.trim()) {
            searchServices(searchInput.value);
        }
    }

    // SHOW ALL SERVICES
    function showAllCards() {
        favoritesMode = false;

        serviceCards.forEach(card => {
            card.style.display = "";
        });

        if (showFavorites) {
            showFavorites.textContent = "⭐ Favorites";
        }
    }

    // SHOW FAVORITES
    function showFavoriteCards() {
        serviceCards.forEach(card => {
            card.style.display = isFavorite(card.dataset.serviceId)
                ? ""
                : "none";
        });
    }

    // FAVORITES VIEW BUTTON
    if (showFavorites) {
        showFavorites.addEventListener("click", function () {

            if (favoritesMode) {
                showAllCards();
            } else {
                favoritesMode = true;
                showFavoriteCards();
                searchResults.innerHTML = "";
                searchResults.style.display = "none";

                showFavorites.textContent = "📋 All Services";
            }

        });
    }

    // SEARCH
    function searchServices(value) {
        const query = value.trim().toLowerCase();

        searchResults.innerHTML = "";

        if (!query) {
            searchResults.style.display = "none";
            serviceCards.forEach(card => {
                card.style.display = favoritesMode
                    ? (isFavorite(card.dataset.serviceId) ? "" : "none")
                    : "";
            });
            return;
        }

        favoritesMode = false;
        serviceCards.forEach(card => card.style.display = "none");

        const matches = serviceCards.filter(card => {
            return card.innerText.toLowerCase().includes(query);
        });

        if (matches.length === 0) {
            searchResults.innerHTML =
                '<p class="search-result">No service found. Try another keyword.</p>';
            searchResults.style.display = "block";
            return;
        }

        matches.forEach(card => {
            const result = document.createElement("div");
            result.className = "search-result";

            const title = document.createElement("strong");
            title.textContent = card.querySelector("h3").textContent;

            const description = document.createElement("p");
            description.textContent =
                card.querySelector("p")?.textContent || "";

            const favoriteButton = document.createElement("button");
            favoriteButton.type = "button";
            favoriteButton.className = "favorite-btn";

            function updateResultFavorite() {
                const active = isFavorite(card.dataset.serviceId);
                favoriteButton.textContent = active ? "⭐" : "☆";
                favoriteButton.classList.toggle("active", active);
            }

            updateResultFavorite();

            favoriteButton.addEventListener("click", function () {
                toggleFavorite(card.dataset.serviceId);
            });

            const visitLink = card.querySelector("a").cloneNode(true);

            result.appendChild(title);
            result.appendChild(favoriteButton);
            result.appendChild(description);
            result.appendChild(visitLink);

            searchResults.appendChild(result);
        });

        searchResults.style.display = "block";
    }

    if (searchInput) {
        searchInput.addEventListener("input", function () {
            searchServices(this.value);
        });
    }

    // DARK MODE
    const savedTheme = localStorage.getItem("cscTheme");

    if (savedTheme === "dark") {
        document.body.classList.add("dark-mode");
    }

    function updateThemeButton() {
        if (!themeToggle) return;

        themeToggle.textContent =
            document.body.classList.contains("dark-mode")
                ? "☀️ Light Mode"
                : "🌙 Dark Mode";
    }

    updateThemeButton();

    if (themeToggle) {
        themeToggle.addEventListener("click", function () {
            document.body.classList.toggle("dark-mode");

            localStorage.setItem(
                "cscTheme",
                document.body.classList.contains("dark-mode")
                    ? "dark"
                    : "light"
            );

            updateThemeButton();
        });
    }

    // DATE AND TIME
    function updateDateTime() {
        if (!dateTime) return;

        const now = new Date();

        dateTime.textContent = now.toLocaleString("en-IN", {
            dateStyle: "full",
            timeStyle: "medium"
        });
    }

    updateDateTime();
    setInterval(updateDateTime, 1000);

    // CURRENT YEAR
    if (currentYear) {
        currentYear.textContent = new Date().getFullYear();
    }

    // BACK TO TOP
    if (backToTop) {
        window.addEventListener("scroll", function () {
            backToTop.style.display =
                window.scrollY > 300 ? "block" : "none";
        });

        backToTop.addEventListener("click", function () {
            window.scrollTo({
                top: 0,
                behavior: "smooth"
            });
        });
    }

    // INITIALIZE
    addFavoriteButtons();

});

/* =================================
   IMAGE TO PDF CONVERTER
================================= */

document.addEventListener("DOMContentLoaded", function () {

    const fileInput = document.getElementById("imageFiles");
    const previewArea = document.getElementById("imagePreview");
    const convertButton = document.getElementById("convertToPdf");
    const message = document.getElementById("converterMessage");

    if (!fileInput || !previewArea || !convertButton || !message) {
        return;
    }

    let selectedImages = [];

    convertButton.disabled = true;

    // IMAGE SELECTION
    fileInput.addEventListener("change", function () {

        selectedImages = [];
        previewArea.innerHTML = "";
        message.textContent = "";

        const files = Array.from(fileInput.files || []);

        files.forEach(file => {

            if (!["image/jpeg", "image/png"].includes(file.type)) {
                return;
            }

            selectedImages.push(file);

            const reader = new FileReader();

            reader.onload = function (event) {

                const item = document.createElement("div");
                item.className = "preview-item";

                const image = document.createElement("img");
                image.src = event.target.result;
                image.alt = file.name;

                const name = document.createElement("p");
                name.textContent = file.name;

                item.appendChild(image);
                item.appendChild(name);

                previewArea.appendChild(item);
            };

            reader.readAsDataURL(file);

        });

        if (selectedImages.length === 0) {
            message.textContent = "Please select JPG, JPEG or PNG images.";
            convertButton.disabled = true;
        } else {
            message.textContent =
                selectedImages.length + " image(s) selected.";

            convertButton.disabled = false;
        }

    });

    // LOAD IMAGE
    function loadImage(file) {
        return new Promise((resolve, reject) => {

            const url = URL.createObjectURL(file);
            const image = new Image();

            image.onload = function () {
                URL.revokeObjectURL(url);
                resolve(image);
            };

            image.onerror = function () {
                URL.revokeObjectURL(url);
                reject(new Error("Unable to load " + file.name));
            };

            image.src = url;

        });
    }

    // CONVERT IMAGES INTO PDF
    convertButton.addEventListener("click", async function () {

        if (selectedImages.length === 0) {
            message.textContent = "Please select images first.";
            return;
        }

        if (!window.jspdf || !window.jspdf.jsPDF) {
            message.textContent =
                "PDF library not loaded. Check your internet connection.";
            return;
        }

        convertButton.disabled = true;
        message.textContent = "Creating your PDF... Please wait.";

        try {

            const { jsPDF } = window.jspdf;
            let pdf = null;

            for (let i = 0; i < selectedImages.length; i++) {

                const image = await loadImage(selectedImages[i]);

                const orientation =
                    image.width > image.height ? "landscape" : "portrait";

                if (i === 0) {
                    pdf = new jsPDF({
                        orientation: orientation,
                        unit: "mm",
                        format: "a4"
                    });
                } else {
                    pdf.addPage("a4", orientation);
                }

                const canvas = document.createElement("canvas");

                const maxDimension = 3000;
                const scale = Math.min(
                    1,
                    maxDimension / Math.max(image.width, image.height)
                );

                canvas.width = Math.round(image.width * scale);
                canvas.height = Math.round(image.height * scale);

                const context = canvas.getContext("2d");

                context.fillStyle = "#ffffff";
                context.fillRect(0, 0, canvas.width, canvas.height);

                context.drawImage(
                    image,
                    0,
                    0,
                    canvas.width,
                    canvas.height
                );

                const imageData = canvas.toDataURL("image/jpeg", 0.92);

                const pageWidth = pdf.internal.pageSize.getWidth();
                const pageHeight = pdf.internal.pageSize.getHeight();

                const margin = 10;
                const availableWidth = pageWidth - margin * 2;
                const availableHeight = pageHeight - margin * 2;

                const ratio = Math.min(
                    availableWidth / canvas.width,
                    availableHeight / canvas.height
                );

                const finalWidth = canvas.width * ratio;
                const finalHeight = canvas.height * ratio;

                const x = (pageWidth - finalWidth) / 2;
                const y = (pageHeight - finalHeight) / 2;

                pdf.addImage(
                    imageData,
                    "JPEG",
                    x,
                    y,
                    finalWidth,
                    finalHeight
                );

            }

            pdf.save("CSC-Digital-Hub-Images.pdf");

            message.textContent =
                "Success! Your PDF has been downloaded.";

        } catch (error) {

            console.error(error);

            message.textContent =
                "Something went wrong. Please try smaller images.";

        } finally {

            convertButton.disabled = false;

        }

    });

});
