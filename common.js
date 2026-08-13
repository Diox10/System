/* =========================================================
   HOTELPRO - COMMON.JS
   Shared Authentication + API Helper
   Backend: Node.js / Express
   API: http://localhost:5000/api
   Login page: index.html
========================================================= */

"use strict";

/* =========================================================
   API CONFIGURATION
========================================================= */

const API_BASE_URL = "http://localhost:5000/api";

/* =========================================================
   AUTH STORAGE
========================================================= */

function getToken() {
    return (
        localStorage.getItem("token") ||
        localStorage.getItem("accessToken") ||
        localStorage.getItem("jwt") ||
        ""
    );
}

function getCurrentUser() {
    try {
        const user =
            localStorage.getItem("user") ||
            localStorage.getItem("currentUser");

        return user ? JSON.parse(user) : null;

    } catch (error) {
        console.error("User data error:", error);
        return null;
    }
}

/* =========================================================
   AUTH CHECK
========================================================= */

function ensureAuth() {
    const token = getToken();

    /*
      IMPORTANT:
      We use index.html because that is your login page.
    */

    if (!token) {
        console.warn("No authentication token found.");
        return false;
    }

    return true;
}

/* =========================================================
   LOGOUT
========================================================= */

function logout() {

    localStorage.removeItem("token");
    localStorage.removeItem("accessToken");
    localStorage.removeItem("jwt");
    localStorage.removeItem("user");
    localStorage.removeItem("currentUser");

    window.location.href = "./index.html";
}

/* =========================================================
   API FETCH
========================================================= */

async function apiFetch(endpoint, options = {}) {

    const token = getToken();

    const url =
        endpoint.startsWith("http://") ||
        endpoint.startsWith("https://")
            ? endpoint
            : `${API_BASE_URL}${endpoint.startsWith("/") ? endpoint : "/" + endpoint}`;

    const headers = {
        "Content-Type": "application/json",
        ...(options.headers || {})
    };

    if (token) {
        headers.Authorization = `Bearer ${token}`;
    }

    const config = {
        ...options,
        headers
    };

    try {

        console.log("API Request:", config.method || "GET", url);

        const response = await fetch(url, config);

        let data = null;

        const contentType =
            response.headers.get("content-type") || "";

        if (contentType.includes("application/json")) {

            data = await response.json();

        } else {

            const text = await response.text();

            data = text
                ? { message: text }
                : null;
        }

        /*
          401 means authentication problem.
          For now we DON'T automatically redirect.
          This prevents customer.html from opening for
          one second and then suddenly jumping to index.html.
        */

        if (response.status === 401) {

            console.error(
                "Unauthorized API request:",
                data
            );

            throw new Error(
                data?.message ||
                "Unauthorized. Please login again."
            );
        }

        if (!response.ok) {

            const message =
                data?.message ||
                data?.error ||
                `Request failed with status ${response.status}`;

            throw new Error(message);
        }

        return data;

    } catch (error) {

        console.error("API request error:", {
            url,
            method: config.method || "GET",
            error: error.message
        });

        throw error;
    }
}

/* =========================================================
   API GET
========================================================= */

async function apiGet(endpoint) {

    return apiFetch(endpoint, {
        method: "GET"
    });
}

/* =========================================================
   API POST
========================================================= */

async function apiPost(endpoint, body) {

    return apiFetch(endpoint, {
        method: "POST",
        body: JSON.stringify(body)
    });
}

/* =========================================================
   API PUT
========================================================= */

async function apiPut(endpoint, body) {

    return apiFetch(endpoint, {
        method: "PUT",
        body: JSON.stringify(body)
    });
}

/* =========================================================
   API DELETE
========================================================= */

async function apiDelete(endpoint) {

    return apiFetch(endpoint, {
        method: "DELETE"
    });
}

/* =========================================================
   NOTIFICATIONS
========================================================= */

function showNotifications() {

    alert(
        "Notifications\n\n" +
        "• Hotel system notifications\n" +
        "• Check your bookings and rooms\n" +
        "• New guest activity will appear here"
    );
}

/* =========================================================
   DARK MODE
========================================================= */

function toggleDarkMode() {

    document.body.classList.toggle("dark");

    localStorage.setItem(
        "darkMode",
        document.body.classList.contains("dark")
            ? "enabled"
            : "disabled"
    );
}

function loadDarkMode() {

    if (
        localStorage.getItem("darkMode") === "enabled"
    ) {

        document.body.classList.add("dark");
    }
}

/* =========================================================
   SIDEBAR
========================================================= */

function toggleSidebar() {

    const sidebar =
        document.getElementById("sidebar");

    if (sidebar) {

        sidebar.classList.toggle("show");
    }
}

/* =========================================================
   FORMAT MONEY
========================================================= */

function formatMoney(value) {

    const amount =
        Number(value) || 0;

    return (
        new Intl.NumberFormat("en-RW").format(amount) +
        " RWF"
    );
}

/* =========================================================
   ESCAPE HTML
========================================================= */

function escapeHTML(value) {

    if (
        value === null ||
        value === undefined
    ) {
        return "";
    }

    return String(value)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}

/* =========================================================
   DOM READY
========================================================= */

document.addEventListener(
    "DOMContentLoaded",
    () => {

        loadDarkMode();

        const logoutLinks =
            document.querySelectorAll(
                "[data-logout]"
            );

        logoutLinks.forEach(link => {

            link.addEventListener(
                "click",
                event => {

                    event.preventDefault();

                    logout();
                }
            );
        });

    }
);

/* =========================================================
   DEBUG
========================================================= */

console.log(
    "HotelPro common.js loaded successfully"
);

console.log(
    "API Base URL:",
    API_BASE_URL
);
