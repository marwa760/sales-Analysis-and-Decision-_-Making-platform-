/**
 * App JS for MIG Corporation UI
 * Handles Chart initialization and Page specific logic
 */

// Placeholder for Chart.js initialization logic
// We will implement this once the dashboard page is ready and Chart.js is loaded.

const App = {
    initDashboard: function () {
        console.log('Dashboard Initialized');
        // Initialize Charts here
    },
    initSales: function () {
        console.log('Sales Page Initialized');
    },
    initProducts: function () {
        console.log('Products Page Initialized');
    }
};
// ===============================
// DUSTER SALES DATA (AUTO GENERATED)
// ===============================

const salesData = [];

function random(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
}

function generateSales() {

    let id = 1;

    for (let year = 2019; year <= 2024; year++) {

        // حجم المبيعات حسب السنة
        let count = 0;

        if (year === 2019) count = 60;
        if (year === 2020) count = 45;
        if (year === 2021) count = 70;
        if (year === 2022) count = 65;
        if (year === 2023) count = 35; // منخفضة
        if (year === 2024) count = 80; // عالية

        for (let i = 0; i < count; i++) {

            let region = year <= 2022 ? "Khartoum" : "Port Sudan";

            let basePrice = 0;

            if (year === 2019) basePrice = 18000;
            if (year === 2020) basePrice = 16000;
            if (year === 2021) basePrice = 21000;
            if (year === 2022) basePrice = 22000;
            if (year === 2023) basePrice = 15000;
            if (year === 2024) basePrice = 24000;

            salesData.push({
                id: id++,
                car: "Renault Duster",
                year: year,
                date: `${year}-${String(Math.floor(Math.random() * 12 + 1)).padStart(2, '0')}-${String(Math.floor(Math.random() * 28 + 1)).padStart(2, '0')}`,
                region: region,
                fuel: random(["Petrol", "Diesel"]),
                transmission: random(["Manual", "Automatic"]),
                kms: Math.floor(10000 + Math.random() * 90000),
                price: Math.floor(basePrice + Math.random() * 3000),
                status: "Completed"
            });
        }
    }
}

generateSales();

const manualData = JSON.parse(localStorage.getItem('manualSalesData') || '[]');
manualData.forEach(item => salesData.push(item));

console.log("Total Sales Records:", salesData.length);

