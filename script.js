
/* =========================================
   CHASING EMPTY TABLES
   Main JavaScript
   ========================================= */

const WEBSITE_EDITOR_URL =
    "https://script.google.com/macros/s/AKfycbxdeePbVN9myO5wV7F57-naMw9N9HOzql3Tz9xOe3u2NOHwuJNdMwYQoZx1ZJTDwjIpCA/exec";


/* =========================================
   WEBSITE EDITOR CONTENT
   ========================================= */

function loadWebsiteContent() {
    const callbackName = "receiveWebsiteContent";

    window[callbackName] = function (content) {
        if (!content || typeof content !== "object") return;

        /* HOME HEADING */
        const homeHeading = document.querySelector("[data-home-heading]");

        if (homeHeading && content.home_heading !== undefined) {
            const headingText = String(content.home_heading)
                .replace(/^\s*#\s*/, "")
                .trim();

            const headingParts = headingText.split("|");

            const normalElement =
                homeHeading.querySelector(".heading-normal");

            const highlightElement =
                homeHeading.querySelector(".heading-highlight");

            if (normalElement) {
                normalElement.textContent = headingParts[0].trim();
                normalElement.style.setProperty(
                    "color",
                    "#343033",
                    "important"
                );
            }

            if (highlightElement) {
                highlightElement.textContent =
                    headingParts.slice(1).join("|").trim();

                highlightElement.style.setProperty(
                    "color",
                    "#9F2638",
                    "important"
                );
            }
        }

        /* OTHER EDITABLE TEXT */
        document.querySelectorAll("[data-content-key]").forEach(element => {
            const key = element.dataset.contentKey;

            if (key === "home_heading") return;
            if (content[key] === undefined || content[key] === null) return;

            // Keep the original HTML text if the editor field is empty
            const savedText = String(content[key]).trim();

            if (savedText === "") return;

            if (
                element.tagName === "INPUT" ||
                element.tagName === "TEXTAREA"
            ) {
                element.value = content[key];

            } else if (key === "home_campaign") {
                const campaignText = String(content[key]);
                const parts = campaignText.split("|");

                element.textContent = "";

                element.appendChild(
                    document.createTextNode((parts[0] || "").trim())
                );

                if (parts.length > 1) {
                    const lineBreak = document.createElement("br");
                    const secondLine = document.createElement("span");

                    secondLine.textContent =
                        parts.slice(1).join("|").trim();

                    element.appendChild(lineBreak);
                    element.appendChild(secondLine);
                }

            } else {
                element.textContent = content[key];
            }
        });

        /* EDITABLE BACKGROUND IMAGES */
        document.querySelectorAll("[data-image-key]").forEach(element => {
            const key = element.dataset.imageKey;
            const imageUrl = content[key];

            if (imageUrl && String(imageUrl).trim() !== "") {
                element.style.backgroundImage =
                    `url("${String(imageUrl).trim()}")`;
            } else {
                // Clear previously saved image when the editor removes it
                element.style.removeProperty("background-image");
            }
        });

        /* EDITABLE QR CODE IMAGE */
        document.querySelectorAll("[data-content-image-key]").forEach(img => {
            const key = img.dataset.contentImageKey;
            const imageUrl = content[key];

            const wrapper = img.parentElement;
            const fallback = wrapper
                ? wrapper.querySelector("[data-qr-fallback]")
                : null;

            if (imageUrl && String(imageUrl).trim() !== "") {
                img.src = String(imageUrl).trim();
                img.hidden = false;

                if (fallback) {
                    fallback.hidden = true;
                }

            } else {
                img.removeAttribute("src");
                img.hidden = true;

                if (fallback) {
                    fallback.hidden = false;
                }
            }
        });
    };

    const script = document.createElement("script");

    script.src =
        WEBSITE_EDITOR_URL +
        "?action=content&callback=" +
        callbackName +
        "&_=" +
        Date.now();

    script.onerror = function () {
        console.warn("Website Editor content could not be loaded.");
    };

    document.head.appendChild(script);
}


/* =========================================
   MOBILE NAVIGATION
   ========================================= */

document.addEventListener("DOMContentLoaded", function () {

    loadWebsiteContent();

    const menuToggle = document.getElementById("menuToggle");
    const navLinks = document.getElementById("navLinks");

    if (menuToggle && navLinks) {
        menuToggle.addEventListener("click", function () {
            navLinks.classList.toggle("show");

            menuToggle.textContent =
                navLinks.classList.contains("show") ? "✕" : "☰";
        });
    }


    /* ACTIVE NAVIGATION LINK */

    const currentPage =
        window.location.pathname.split("/").pop() || "index.html";

    document.querySelectorAll(".nav-links a").forEach(link => {
        const linkPage = link.getAttribute("href");

        if (linkPage === currentPage) {
            link.classList.add("active");
        } else if (!link.classList.contains("nav-tracker")) {
            link.classList.remove("active");
        }
    });


    /* CLICKABLE TABS */

    document.querySelectorAll("[data-tab-group]").forEach(group => {

        const buttons = group.querySelectorAll("[data-tab]");

        const panels = document.querySelectorAll(
            `[data-tab-panel-group="${group.dataset.tabGroup}"]`
        );

        buttons.forEach(button => {
            button.addEventListener("click", function () {

                const selectedTab = button.dataset.tab;

                buttons.forEach(item => {
                    item.classList.remove("active");
                });

                button.classList.add("active");

                panels.forEach(panel => {
                    panel.hidden =
                        panel.dataset.tabPanel !== selectedTab;
                });

            });
        });

    });


    /* CHART / TABLE SWITCHING */

    document.querySelectorAll("[data-view-switch]").forEach(group => {

        const buttons = group.querySelectorAll("[data-view]");
        const target = document.getElementById(group.dataset.viewSwitch);

        if (!target) return;

        buttons.forEach(button => {

            button.addEventListener("click", function () {

                const selectedView = button.dataset.view;

                buttons.forEach(item => {
                    item.classList.remove("active");
                });

                button.classList.add("active");

                target.querySelectorAll("[data-content-view]").forEach(view => {
                    view.hidden =
                        view.dataset.contentView !== selectedView;
                });

            });

        });

    });


    /* REVEAL ANIMATIONS */

    const revealElements = document.querySelectorAll(
        ".stat-card, .feature-card, .info-card, .data-panel"
    );

    if ("IntersectionObserver" in window) {

        const observer = new IntersectionObserver(entries => {

            entries.forEach(entry => {

                if (entry.isIntersecting) {
                    entry.target.classList.add("visible");
                    observer.unobserve(entry.target);
                }

            });

        }, {
            threshold: 0.12
        });

        revealElements.forEach(element => {
            element.classList.add("reveal");
            observer.observe(element);
        });

    }


    /* CURRENT YEAR */

    document.querySelectorAll("[data-current-year]").forEach(element => {
        element.textContent = new Date().getFullYear();
    });

});


/* =========================================
   TABLE OCCUPANCY DATA
   ========================================= */

const occupancyData = [
    { time: "11:00 AM", days: [14, 17, 22, 20], mean: 18.25, median: 18.5, mode: "None", frequency: 0, range: 8, sd: 3.03 },
    { time: "11:10 AM", days: [19, 23, 27, 18], mean: 21.75, median: 21, mode: "None", frequency: 0, range: 9, sd: 3.56 },
    { time: "11:20 AM", days: [28, 25, 25, 24], mean: 25.5, median: 25, mode: "25", frequency: 2, range: 4, sd: 1.50 },
    { time: "11:30 AM", days: [35, 28, 33, 33], mean: 32.25, median: 33, mode: "33", frequency: 2, range: 7, sd: 2.59 },
    { time: "11:40 AM", days: [37, 35, 37, 37], mean: 36.5, median: 37, mode: "37", frequency: 3, range: 2, sd: 0.87 },
    { time: "11:50 AM", days: [37, 36, 35, 37], mean: 36.25, median: 36.5, mode: "37", frequency: 2, range: 2, sd: 0.83 },
    { time: "12:00 PM", days: [37, 37, 36, 37], mean: 36.75, median: 37, mode: "37", frequency: 3, range: 1, sd: 0.43 },
    { time: "12:10 PM", days: [37, 36, 37, 36], mean: 36.5, median: 36.5, mode: "36, 37", frequency: 2, range: 1, sd: 0.50 },
    { time: "12:20 PM", days: [37, 37, 34, 34], mean: 35.5, median: 35.5, mode: "34, 37", frequency: 2, range: 3, sd: 1.50 },
    { time: "12:30 PM", days: [37, 35, 37, 30], mean: 34.75, median: 36, mode: "37", frequency: 2, range: 7, sd: 2.86 },
    { time: "12:40 PM", days: [30, 30, 35, 28], mean: 30.75, median: 30, mode: "30", frequency: 2, range: 7, sd: 2.59 },
    { time: "12:50 PM", days: [28, 24, 31, 30], mean: 28.25, median: 29, mode: "None", frequency: 0, range: 7, sd: 2.68 },
    { time: "1:00 PM", days: [25, 23, 28, 28], mean: 26, median: 26.5, mode: "28", frequency: 2, range: 5, sd: 2.12 }
];


/* =========================================
   DINING DURATION DATA
   ========================================= */

const diningDurationData = [
    { duration: 10, frequency: 11, percentage: 22 },
    { duration: 13, frequency: 1, percentage: 2 },
    { duration: 15, frequency: 5, percentage: 10 },
    { duration: 17, frequency: 1, percentage: 2 },
    { duration: 18, frequency: 1, percentage: 2 },
    { duration: 20, frequency: 7, percentage: 14 },
    { duration: 25, frequency: 3, percentage: 6 },
    { duration: 30, frequency: 16, percentage: 32 },
    { duration: 38, frequency: 1, percentage: 2 },
    { duration: 40, frequency: 3, percentage: 6 },
    { duration: 45, frequency: 1, percentage: 2 }
];


/* =========================================
   WAITING TIME DATA
   ========================================= */

const waitingTimeData = [
    { minutes: 1, frequency: 1, percentage: 2 },
    { minutes: 2, frequency: 6, percentage: 12 },
    { minutes: 3, frequency: 9, percentage: 18 },
    { minutes: 4, frequency: 2, percentage: 4 },
    { minutes: 5, frequency: 20, percentage: 40 },
    { minutes: 6, frequency: 1, percentage: 2 },
    { minutes: 8, frequency: 4, percentage: 8 },
    { minutes: 10, frequency: 4, percentage: 8 },
    { minutes: 13, frequency: 1, percentage: 2 },
    { minutes: 15, frequency: 1, percentage: 2 },
    { minutes: 17, frequency: 1, percentage: 2 }
];


/* =========================================
   DATA HELPERS
   ========================================= */

function getOccupancyData(day = "mean") {

    return occupancyData.map(row => {

        let value;

        if (day === "mean") {
            value = row.mean;
        } else {
            value = row.days[Number(day) - 1];
        }

        return {
            time: row.time,
            value: value
        };

    });

}


function getDiningDurationGrouped() {

    return [
        { label: "10–15 min", frequency: 12 },
        { label: "15–20 min", frequency: 7 },
        { label: "20–25 min", frequency: 7 },
        { label: "25–30 min", frequency: 3 },
        { label: "30–35 min", frequency: 16 },
        { label: "35–40 min", frequency: 1 },
        { label: "40–45 min", frequency: 4 }
    ];

}


function getWaitingTimeGrouped() {

    return [
        { label: "0–4 min", frequency: 16 },
        { label: "4–8 min", frequency: 23 },
        { label: "8–12 min", frequency: 8 },
        { label: "12–16 min", frequency: 2 },
        { label: "16–20 min", frequency: 1 }
    ];

}
