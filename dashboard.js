if (!ensureAuth()) {
    // ensureAuth will redirect when no token exists
} else {
    document.addEventListener("DOMContentLoaded", () => {
        updateDate();
        loadDashboard();
    });
}

async function loadDashboard() {
    try {
        const result = await apiFetch("/dashboard");
        const data = result.data || result;

        const totalRevenue = Number(data.total_revenue || 0);
        const occupiedRooms = Number(data.occupied_rooms || 0);
        const totalRooms = Number(data.total_rooms || 0);
        const todayGuests = Number(data.today_guests || 0);
        const pendingPayments = Number(data.pending_payments || 0);
        const pendingBookings = Number(data.pending_bookings || 0);

        document.getElementById("totalRevenue").textContent = `${formatMoney(totalRevenue)} RWF`;
        document.getElementById("occupiedRooms").textContent = `${occupiedRooms} / ${totalRooms}`;
        document.getElementById("todaysGuests").textContent = todayGuests;
        document.getElementById("pendingPayments").textContent = `${formatMoney(pendingPayments)} RWF`;

        const occupancyPercent = totalRooms > 0 ? Math.round((occupiedRooms / totalRooms) * 100) : 0;
        document.getElementById("occupancyPercent").textContent = `${occupancyPercent}%`;
        document.getElementById("occupancyLabel").textContent = "Occupied";
        document.getElementById("occupancySummary").textContent = `${occupiedRooms} occupied · ${Math.max(totalRooms - occupiedRooms, 0)} available`;
    } catch (err) {
        console.error("Dashboard load error:", err);
        document.getElementById("totalRevenue").textContent = "N/A";
        document.getElementById("occupiedRooms").textContent = "N/A";
        document.getElementById("todaysGuests").textContent = "N/A";
        document.getElementById("pendingPayments").textContent = "N/A";
        document.getElementById("occupancyPercent").textContent = "N/A";
        document.getElementById("occupancySummary").textContent = "Unable to load occupancy details.";
    }
}

function updateDate() {
    const date = new Date();
    document.getElementById("currentDate").innerHTML = date.toLocaleDateString("en-US", {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric"
    });
}

function toggleSidebar() {
    document.getElementById("sidebar").classList.toggle("show");
}

function toggleDarkMode() {
    document.body.classList.toggle("dark");
}

function showNotifications() {
    alert(
        "You have 4 notifications:\n\n" +
        "• New booking received\n" +
        "• Payment pending\n" +
        "• Room 103 needs cleaning\n" +
        "• New guest checked in"
    );
}

function quickAction(type) {
    if (type === "booking") {
        alert("Opening New Booking...");
    } else if (type === "guest") {
        alert("Opening Add Guest...");
    } else if (type === "payment") {
        alert("Opening Payment...");
    } else if (type === "report") {
        alert("Opening Reports...");
    }
}
