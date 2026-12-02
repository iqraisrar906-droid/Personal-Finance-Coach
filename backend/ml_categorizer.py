
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.naive_bayes import MultinomialNB
from sklearn.pipeline import Pipeline

# Training data
transactions = [
    "KFC chicken meal",
    "McDonald burger",
    "Pizza restaurant",
    "Grocery shopping",
    "Food delivery",
    "Buy vegetables",
    "Petrol station",
    "Fuel for car",
    "Uber ride",
    "Careem taxi",
    "Bus ticket",
    "Electricity bill",
    "Gas bill payment",
    "Water bill",
    "Internet bill",
    "School fee",
    "University fee",
    "Buy books",
    "Online course",
    "Netflix subscription",
    "Cinema movie ticket",
    "Video game",
    "House rent",
    "Apartment rent"
]

categories = [
    "Food", "Food", "Food", "Food", "Food", "Food",
    "Transport", "Transport", "Transport", "Transport", "Transport",
    "Bills", "Bills", "Bills", "Bills",
    "Education", "Education", "Education", "Education",
    "Entertainment", "Entertainment", "Entertainment",
    "Rent", "Rent"
]

# Create ML model
model = Pipeline([
    ("tfidf", TfidfVectorizer(ngram_range=(1, 2))),
    ("classifier", MultinomialNB())
])

# Train the model
model.fit(transactions, categories)


# Predict transaction category
def predict_category(description):

    prediction = model.predict([description])[0]

    probabilities = model.predict_proba([description])[0]
    confidence = max(probabilities)

    if confidence < 0.35:
        return "Other"

    return prediction


# Test the model
if __name__ == "__main__":

    test_transactions = [
        "KFC 850",
        "Petrol 2000",
        "Electricity Bill 3000",
        "School Fee 5000",
        "Netflix 1500",
        "Unknown Purchase 500"
    ]

    for item in test_transactions:
        category = predict_category(item)
        print(item, "→", category)
