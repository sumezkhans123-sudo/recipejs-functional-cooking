const RecipeApp = (() => {
    // ============================================
    // DATA
    // ============================================
    const recipes = [
        {
            id: 1,
            title: "Classic Spaghetti Carbonara",
            time: 25,
            difficulty: "easy",
            description: "A creamy Italian pasta dish made with eggs, cheese, pancetta, and black pepper.",
            category: "pasta",
            ingredients: [
                "400g spaghetti",
                "200g pancetta",
                "4 eggs",
                "100g Pecorino Romano",
                "Black pepper",
                "Salt"
            ],
            steps: [
                "Boil salted water",
                "Cook spaghetti",
                {
                    text: "Prepare sauce",
                    substeps: ["Beat eggs", "Add cheese", "Mix well"]
                },
                "Combine pasta and sauce",
                "Serve hot"
            ]
        },
        {
            id: 2,
            title: "Chicken Tikka Masala",
            time: 45,
            difficulty: "medium",
            description: "Tender chicken pieces in a creamy, spiced tomato sauce.",
            category: "curry",
            ingredients: ["Chicken", "Yogurt", "Tomato puree", "Spices", "Cream"],
            steps: [
                "Marinate chicken",
                "Grill chicken",
                {
                    text: "Prepare masala",
                    substeps: ["Cook onions", "Add spices", "Add tomato puree"]
                },
                "Combine chicken and sauce",
                "Simmer and serve"
            ]
        },
        {
            id: 3,
            title: "Homemade Croissants",
            time: 180,
            difficulty: "hard",
            description: "Buttery, flaky French pastries.",
            category: "baking",
            ingredients: ["Flour", "Butter", "Yeast", "Milk", "Sugar"],
            steps: [
                "Prepare dough",
                {
                    text: "Laminate dough",
                    substeps: [
                        "Fold butter",
                        "Chill dough",
                        {
                            text: "Repeat folds",
                            substeps: ["Fold", "Chill", "Fold again"]
                        }
                    ]
                },
                "Shape croissants",
                "Bake"
            ]
        },
        {
            id: 4,
            title: "Greek Salad",
            time: 15,
            difficulty: "easy",
            description: "Fresh vegetables with feta and olives.",
            category: "salad",
            ingredients: ["Tomatoes", "Cucumber", "Feta", "Olives", "Olive oil"],
            steps: ["Chop vegetables", "Mix ingredients", "Add dressing", "Serve"]
        },
        {
            id: 5,
            title: "Beef Wellington",
            time: 120,
            difficulty: "hard",
            description: "Beef fillet wrapped in pastry.",
            category: "meat",
            ingredients: ["Beef", "Mushrooms", "Puff pastry", "Egg"],
            steps: ["Prepare beef", "Make duxelles", "Wrap beef", "Bake"]
        },
        {
            id: 6,
            title: "Vegetable Stir Fry",
            time: 20,
            difficulty: "easy",
            description: "Quick and healthy vegetables.",
            category: "vegetarian",
            ingredients: ["Mixed vegetables", "Soy sauce", "Garlic"],
            steps: ["Heat pan", "Add vegetables", "Stir fry", "Serve hot"]
        },
        {
            id: 7,
            title: "Pad Thai",
            time: 30,
            difficulty: "medium",
            description: "Thai rice noodles with peanuts.",
            category: "noodles",
            ingredients: ["Rice noodles", "Shrimp", "Peanuts", "Sauce"],
            steps: ["Soak noodles", "Cook shrimp", "Add noodles and sauce", "Serve"]
        },
        {
            id: 8,
            title: "Margherita Pizza",
            time: 60,
            difficulty: "medium",
            description: "Classic Italian pizza.",
            category: "pizza",
            ingredients: ["Pizza dough", "Tomato sauce", "Mozzarella", "Basil"],
            steps: ["Prepare dough", "Add toppings", "Bake pizza", "Serve"]
        }
    ];

    // ============================================
    // STATE
    // ============================================
    let currentFilter = "all";
    let currentSort = "none";
    let searchQuery = "";
    let favorites = JSON.parse(localStorage.getItem("favorites")) || [];

    // ============================================
    // DOM REFERENCES
    // ============================================
    const recipeContainer = document.querySelector("#recipe-container");
    const filterButtons = document.querySelectorAll(".filter-btn");
    const sortButtons = document.querySelectorAll(".sort-btn");
    const searchInput = document.querySelector("#search-input");
    const recipeCount = document.querySelector("#recipe-count");

    // ============================================
    // FILTERS & SORT (PURE)
    // ============================================
    const applyFilter = (list, type) => {
        if (type === "quick") return list.filter(r => r.time < 30);
        if (["easy", "medium", "hard"].includes(type))
            return list.filter(r => r.difficulty === type);
        return list;
    };

    const applySort = (list, type) => {
        const copy = [...list];
        if (type === "name") return copy.sort((a, b) => a.title.localeCompare(b.title));
        if (type === "time") return copy.sort((a, b) => a.time - b.time);
        return list;
    };

    const applySearch = (list, query) => {
        if (!query) return list;
        const q = query.toLowerCase();
        return list.filter(r =>
            r.title.toLowerCase().includes(q) ||
            r.ingredients.some(i => i.toLowerCase().includes(q))
        );
    };

    // ============================================
    // RECURSION
    // ============================================
    const renderSteps = (steps, level = 0) => {
        const cls = level === 0 ? "steps-list" : "substeps-list";
        let html = `<ol class="${cls}">`;

        steps.forEach(step => {
            if (typeof step === "string") {
                html += `<li>${step}</li>`;
            } else {
                html += `<li>${step.text}`;
                if (step.substeps) html += renderSteps(step.substeps, level + 1);
                html += `</li>`;
            }
        });

        return html + "</ol>";
    };

    // ============================================
    // CARD CREATION
    // ============================================
    const createRecipeCard = (r) => `
        <div class="recipe-card" data-id="${r.id}">
            <h3>${r.title}</h3>
            <div class="recipe-meta">
                <span>⏱️ ${r.time} min</span>
                <span class="difficulty ${r.difficulty}">${r.difficulty}</span>
            </div>
            <p>${r.description}</p>

            <div class="card-actions">
                <button class="fav-btn" data-id="${r.id}">
                    ${favorites.includes(r.id) ? "⭐" : "☆"}
                </button>
                <button class="toggle-btn" data-toggle="ingredients" data-id="${r.id}">
                    🥗 Show Ingredients
                </button>
                <button class="toggle-btn" data-toggle="steps" data-id="${r.id}">
                    📋 Show Steps
                </button>
            </div>

            <div class="ingredients-container" data-id="${r.id}">
                <h4>Ingredients</h4>
                <ul>${r.ingredients.map(i => `<li>${i}</li>`).join("")}</ul>
            </div>

            <div class="steps-container" data-id="${r.id}">
                <h4>Cooking Steps</h4>
                ${renderSteps(r.steps)}
            </div>
        </div>
    `;

    // ============================================
    // RENDER
    // ============================================
    const renderRecipes = (list) => {
        recipeContainer.innerHTML = list.map(createRecipeCard).join("");
        recipeCount.textContent = `Showing ${list.length} of ${recipes.length} recipes`;
    };

    const updateDisplay = () => {
        let result = applyFilter(recipes, currentFilter);
        result = applySearch(result, searchQuery);
        result = applySort(result, currentSort);
        renderRecipes(result);
    };

    // ============================================
    // EVENTS
    // ============================================
    const toggleFavorite = (id) => {
        favorites = favorites.includes(id)
            ? favorites.filter(f => f !== id)
            : [...favorites, id];

        localStorage.setItem("favorites", JSON.stringify(favorites));
        updateDisplay();
    };

    const handleCardClick = (e) => {
        if (e.target.classList.contains("fav-btn")) {
            toggleFavorite(Number(e.target.dataset.id));
            return;
        }

        if (!e.target.classList.contains("toggle-btn")) return;

        const id = e.target.dataset.id;
        const type = e.target.dataset.toggle;
        const box = document.querySelector(`.${type}-container[data-id="${id}"]`);

        box.classList.toggle("visible");
        e.target.textContent = box.classList.contains("visible")
            ? `Hide ${type}`
            : `Show ${type}`;
    };

    // ============================================
    // INIT
    // ============================================
    const init = () => {
        filterButtons.forEach(b =>
            b.addEventListener("click", () => {
                currentFilter = b.dataset.filter;
                updateDisplay();
            })
        );

        sortButtons.forEach(b =>
            b.addEventListener("click", () => {
                currentSort = b.dataset.sort;
                updateDisplay();
            })
        );

        searchInput.addEventListener("input", e => {
            searchQuery = e.target.value.trim();
            updateDisplay();
        });

        recipeContainer.addEventListener("click", handleCardClick);
        updateDisplay();
        console.log("RecipeApp ready 🚀");
    };

    return { init };
})();

RecipeApp.init();
