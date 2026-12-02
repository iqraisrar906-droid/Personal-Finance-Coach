
def categorize_expense(description):

    text = description.lower()

    categories = {
        "Food": [
            "kfc", "mcdonald", "restaurant",
            "pizza", "burger", "food", "grocery",
            "groceries", "supermarket", "vegetables",
            "fruits", "milk", "bread", "meat",
            "chicken", "rice", "flour"
        ],

        "Transport": [
            "petrol", "fuel", "uber",
            "careem", "bus", "taxi", "rickshaw",
            "train", "fare"
        ],

        "Bills": [
            "electricity", "water", "gas",
            "internet", "bill", "mobile package"
        ],

        "Education": [
            "school", "college", "university",
            "books", "fee", "course", "tuition"
        ],

        "Entertainment": [
            "netflix", "movie", "cinema",
            "game", "subscription"
        ],

        "Rent": [
            "house rent", "room rent",
            "apartment rent", "monthly rent"
        ],

        "Shopping": [
            "clothes", "shoes", "dress",
            "shopping", "bag", "watch"
        ],

        "Health": [
            "medicine", "hospital", "doctor",
            "pharmacy", "medical"
        ]
    }

    for category, keywords in categories.items():
        for keyword in keywords:
            if keyword in text:
                return category

    return "Other"


if __name__ == "__main__":

    transactions = [
        "Bought groceries from supermarket",
        "Petrol 2000",
        "Electricity Bill 3000",
        "School Fee 5000",
        "Netflix 1500",
        "Bought new shoes",
        "Medicine from pharmacy",
        "Unknown Purchase 500"
    ]

    for transaction in transactions:
        result = categorize_expense(transaction)
        print(transaction, "→", result)
