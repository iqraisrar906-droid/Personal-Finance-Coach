
const API_URL = "http://127.0.0.1:8000";

// Get Categories
async function getCategories() {
    try {
        const response = await fetch(`${API_URL}/categories`);
        const categories = await response.json();
        console.log("Categories:", categories);
    } catch (error) {
        console.error("Error:", error);
    }
}

// Add Transaction
document.getElementById("transactionForm").addEventListener("submit", async function(event) {
    event.preventDefault();

    const description = document.getElementById("description").value;
    const amount = parseFloat(document.getElementById("amount").value);
    const type = document.getElementById("type").value;

    const transaction = {
        description: description,
        amount: amount,
        type: type
    };

    console.log("Transaction:", transaction);

    alert("Transaction form submitted successfully!");

    document.getElementById("transactionForm").reset();
});

getCategories();
