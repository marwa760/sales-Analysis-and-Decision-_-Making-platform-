// Supabase client setup
const SUPABASE_URL = 'YOUR_SUPABASE_URL';
const SUPABASE_ANON_KEY = 'YOUR_SUPABASE_ANON_KEY';

// Initialize the Supabase client
// Make sure to include the Supabase JS library in your HTML: <script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2"></script>
// export const supabase = supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

/**
 * Utility function to seed the Supabase database with the generated dashboard data.
 * Call this function once to populate your database tables.
 */
async function seedDatabase(supabaseClient) {
    console.log("Starting database seeding...");

    // 1. Seed Products
    const productsData = [
        {
            product_name: 'Renault Duster',
            product_category: 'Renault',
            product_price: 18000,
            stock_quantity: 150
        },
        {
            product_name: 'Skoda Octavia',
            product_category: 'Skoda',
            product_price: 22000,
            stock_quantity: 80
        }
    ];

    const { data: insertedProducts, error: prodError } = await supabaseClient
        .from('Products')
        .insert(productsData)
        .select();

    if (prodError) {
        console.error("Error inserting products:", prodError);
        return;
    }
    console.log("Products seeded:", insertedProducts);

    // 2. Seed Branches
    const branchesData = [
        { branch_name: 'Main Branch', branch_location: 'Khartoum' },
        { branch_name: 'Port Branch', branch_location: 'Port Sudan' }
    ];

    const { data: insertedBranches, error: branchError } = await supabaseClient
        .from('Branches')
        .insert(branchesData)
        .select();

    if (branchError) {
        console.error("Error inserting branches:", branchError);
        return;
    }
    console.log("Branches seeded:", insertedBranches);

    // 3. Seed Customers (Sample)
    const customersData = [
        { customer_name: 'Acme Corp', city: 'Khartoum', contact_information: 'contact@acme.com' },
        { customer_name: 'Globex Inc', city: 'Port Sudan', contact_information: 'info@globex.com' }
    ];

    const { data: insertedCustomers, error: custError } = await supabaseClient
        .from('Customers')
        .insert(customersData)
        .select();

    if (custError) {
        console.error("Error inserting customers:", custError);
        return;
    }
    console.log("Customers seeded:", insertedCustomers);

    // 4. Generate and Seed Sales Data
    function random(arr) {
        return arr[Math.floor(Math.random() * arr.length)];
    }

    const salesToInsert = [];
    const productId = insertedProducts[0].product_id || 1; // Assuming primary key is product_id

    for (let year = 2019; year <= 2024; year++) {
        let count = 0;
        if (year === 2019) count = 60;
        if (year === 2020) count = 45;
        if (year === 2021) count = 70;
        if (year === 2022) count = 65;
        if (year === 2023) count = 35;
        if (year === 2024) count = 80;

        for (let i = 0; i < count; i++) {
            let region = year <= 2022 ? "Khartoum" : "Port Sudan";
            let basePrice = 0;

            if (year === 2019) basePrice = 18000;
            if (year === 2020) basePrice = 16000;
            if (year === 2021) basePrice = 21000;
            if (year === 2022) basePrice = 22000;
            if (year === 2023) basePrice = 15000;
            if (year === 2024) basePrice = 24000;

            const finalPrice = Math.floor(basePrice + Math.random() * 3000);
            const saleDate = `${year}-${String(Math.floor(Math.random() * 12 + 1)).padStart(2, '0')}-${String(Math.floor(Math.random() * 28 + 1)).padStart(2, '0')}`;

            // Match branch ID based on region
            const branchId = insertedBranches.find(b => b.branch_location === region)?.branch_id || insertedBranches[0].branch_id;
            // Pick a random customer
            const customerId = random(insertedCustomers).customer_id || insertedCustomers[0].customer_id;

            salesToInsert.push({
                product_id: productId,
                customer_id: customerId,
                branch_id: branchId,
                quantity_sold: 1,
                total_amount: finalPrice,
                sale_date: saleDate
            });
        }
    }

    // Insert sales in chunks to avoid request size limits
    const chunkSize = 100;
    for (let i = 0; i < salesToInsert.length; i += chunkSize) {
        const chunk = salesToInsert.slice(i, i + chunkSize);
        const { error: salesError } = await supabaseClient
            .from('Sales')
            .insert(chunk);

        if (salesError) {
            console.error("Error inserting sales chunk:", salesError);
            return;
        }
    }

    console.log(`Successfully seeded ${salesToInsert.length} sales records!`);
}

// Export the function so it can be called from the console or an admin panel
window.seedDatabase = seedDatabase;
