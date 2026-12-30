"""Stichwortlisten zum Raten von Kategorie und Einheit (de/en). Bewusst klein; wächst mit den Tests."""

from __future__ import annotations

# Kategorie-Schlüssel (default_key) → Stichwörter (kleingeschrieben, auch als Wortende bei Komposita)
SHOPPING_CATEGORY_KEYWORDS: dict[str, list[str]] = {
    "produce": [
        "banane", "apfel", "äpfel", "birne", "orange", "zitrone", "traube", "erdbeere", "himbeere", "kiwi", "mango",
        "tomate", "gurke", "paprika", "zwiebel", "knoblauch", "kartoffel", "karotte", "möhre", "salat", "spinat",
        "brokkoli", "zucchini", "pilz", "champignon", "lauch", "kohl", "avocado", "ingwer", "petersilie", "basilikum",
        "obst", "gemüse", "banana", "apple", "pear", "lemon", "grape", "strawberry", "tomato", "cucumber", "onion",
        "garlic", "potato", "carrot", "lettuce", "spinach", "broccoli", "mushroom",
    ],
    "bakery": ["brot", "brötchen", "semmel", "toast", "croissant", "kuchen", "baguette", "bread", "bun", "bagel"],
    "dairy": [
        "milch", "käse", "joghurt", "butter", "sahne", "quark", "ei", "eier", "mozzarella", "frischkäse", "skyr",
        "milk", "cheese", "yogurt", "yoghurt", "cream", "egg", "eggs",
    ],
    "meat_fish": [
        "fleisch", "hack", "hähnchen", "huhn", "rind", "schwein", "wurst", "schinken", "speck", "salami", "lachs",
        "fisch", "thunfisch", "garnele", "steak", "schnitzel", "chicken", "beef", "pork", "ham", "bacon", "salmon",
        "fish", "sausage",
    ],
    "frozen": ["tiefkühl", "tk-", "pizza", "eis", "pommes", "fischstäbchen", "frozen", "ice cream"],
    "drinks": [
        "wasser", "saft", "cola", "limo", "bier", "wein", "sekt", "tee", "kaffee", "sprudel", "schorle", "water",
        "juice", "beer", "wine", "tea", "coffee", "soda",
    ],
    "pantry": [
        "nudel", "pasta", "spaghetti", "reis", "mehl", "zucker", "salz", "pfeffer", "öl", "essig", "konserve", "dose",
        "soße", "sauce", "müsli", "haferflocken", "linsen", "bohnen", "gewürz", "honig", "marmelade", "rice", "flour",
        "sugar", "salt", "oil", "vinegar", "cereal", "beans",
    ],
    "snacks": ["schokolade", "chips", "keks", "gummibär", "riegel", "nuss", "nüsse", "popcorn", "chocolate", "cookie", "candy"],
    "household": [
        "spülmittel", "waschmittel", "müllbeutel", "müllsack", "küchenrolle", "klopapier", "toilettenpapier", "schwamm",
        "putzmittel", "batterie", "glühbirne", "alufolie", "backpapier", "detergent", "trash bag", "paper towel",
    ],
    "drugstore": [
        "zahnpasta", "zahnbürste", "shampoo", "duschgel", "seife", "deo", "creme", "tampon", "binde", "taschentuch",
        "rasierer", "watte", "toothpaste", "toothbrush", "soap", "tissue",
    ],
}

# Einheit → Stichwörter
UNIT_KEYWORDS: dict[str, list[str]] = {
    "g": ["hack", "fleisch", "schinken", "wurst", "käse", "speck", "lachs", "aufschnitt", "butter", "mehl", "zucker", "nudel", "reis"],
    "kg": ["kartoffel", "zwiebel", "karotte", "möhre"],
    "l": ["milch", "saft", "wasser", "sprudel", "öl", "cola", "limo", "bier", "wein", "milk", "juice", "water"],
}

PACKING_CATEGORY_KEYWORDS: dict[str, list[str]] = {
    "clothing": [
        "shirt", "t-shirt", "hose", "short", "socke", "unterwäsche", "unterhose", "jacke", "pullover", "pulli", "kleid",
        "rock", "schuh", "sandale", "stiefel", "mütze", "schal", "handschuh", "badehose", "bikini", "badeanzug",
        "pyjama", "schlafanzug", "regenjacke", "gürtel", "hemd", "bluse", "sweater", "hoodie", "sock", "underwear",
        "jacket", "dress", "shoe", "swimsuit", "hat", "gloves",
    ],
    "hygiene": [
        "zahnbürste", "zahnpasta", "shampoo", "duschgel", "seife", "deo", "sonnencreme", "creme", "kamm", "bürste",
        "rasierer", "handtuch", "kontaktlinse", "medikament", "tablette", "pflaster", "tampon", "toothbrush",
        "toothpaste", "sunscreen", "towel", "razor", "medicine",
    ],
    "electronics": [
        "ladekabel", "ladegerät", "kabel", "handy", "smartphone", "powerbank", "kamera", "adapter", "kopfhörer",
        "laptop", "tablet", "ladestecker", "steckdose", "akku", "e-reader", "kindle", "charger", "cable", "phone",
        "camera", "headphone",
    ],
    "documents": [
        "reisepass", "pass", "personalausweis", "ausweis", "führerschein", "ticket", "buchung", "versicherung",
        "impfpass", "visum", "kreditkarte", "bargeld", "geld", "passport", "license", "insurance", "booking",
    ],
}
