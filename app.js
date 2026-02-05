// RecipeJS – Final Version (Part 4)

const RecipeApp = (() => {
  // ======================
  // STATE
  // ======================
  let searchQuery = "";
  let debounceTimer = null;

  let favorites = JSON.parse(
    localStorage.getItem("recipeFavorites")
  ) || [];

  let showFavoritesOnly = false;

  // ======================
  // DATA
  // ======================
  const recipes = [
    {
      id: 1,
      title: "Classic Spaghetti Carbonara",
      time: 25,
      difficulty: "easy",
      description: "A creamy Italian pasta dish",
      category: "pasta",
      ingredients: [
        "Spaghetti",
        "Eggs",
        "Parmesan cheese",
        "Garlic",
        "Black pepper",
        "Olive oil"
      ],
      steps: [
        "Boil water and cook spaghetti",
        {
          text: "Prepare the sauce",
          substeps: [
            "Crack eggs into a bowl",
            "Add grated parmesan",
            {
              text: "Season the mixture",
              substeps: ["Add black pepper", "Mix well"]
            }
          ]
        },
        "Mix pasta with sauce",
        "Serve hot"
      ]
    },
    {
      id: 2,
      title: "Chicken Tikka Masala",
      time: 45,
      difficulty: "medium",
      description: "Tender chicken cooked in a creamy tomato sauce",
      category: "curry",
      ingredients: [
        "Chicken",
        "Yogurt",
        "Tomatoes",
        "Onion",
        "Garam masala",
        "Cream",
        "Garlic"
      ],
      steps: [
        "Marinate the chicken",
        {
          text: "Prepare the gravy",
          substeps: [
            "Heat oil in a pan",
            "Add onions and sauté",
            {
              text: "Add spices",
              substeps: ["Add garam masala", "Add chili powder"]
            }
          ]
        },
        "Add chicken to gravy",
        "Simmer and serve"
      ]
    },
    {
      id: 3,
      title: "Homemade Croissants",
      time: 180,
      difficulty: "hard",
      description: "Buttery, flaky French pastries.",
      category: "baking"
    },
    {
      id: 4,
      title: "Greek Salad",
      time: 15,
      difficulty: "easy",
      description: "Fresh vegetables with feta and olives.",
      category: "salad"
    },
    {
      id: 5,
      title: "Beef Wellington",
      time: 120,
      difficulty: "hard",
      description: "Beef wrapped in pastry.",
      category: "meat"
    },
    {
      id: 6,
      title: "Vegetable Stir Fry",
      time: 20,
      difficulty: "easy",
      description: "Quick mixed vegetables.",
      category: "vegetarian"
    },
    {
      id: 7,
      title: "Pad Thai",
      time: 30,
      difficulty: "medium",
      description: "Thai rice noodles.",
      category: "noodles"
    },
    {
      id: 8,
      title: "Margherita Pizza",
      time: 60,
      difficulty: "medium",
      description: "Classic Italian pizza.",
      category: "pizza"
    }
  ];

  // ======================
  // DOM
  // ======================
  const recipeContainer = document.querySelector("#recipe-container");
  const recipeCounter = document.querySelector("#recipe-counter");
  const searchInput = document.querySelector("#search-input");
  const clearSearchBtn = document.querySelector("#clear-search");
  const favoritesFilterBtn = document.querySelector("#favorites-filter");

  // ======================
  // HELPERS
  // ======================
  const renderSteps = (steps, level = 0) => {
    let html = "<ul>";
    steps.forEach(step => {
      if (typeof step === "string") {
        html += `<li style="margin-left:${level * 20}px">${step}</li>`;
      } else {
        html += `
          <li style="margin-left:${level * 20}px">
            ${step.text}
            ${renderSteps(step.substeps, level + 1)}
          </li>
        `;
      }
    });
    html += "</ul>";
    return html;
  };

  // ======================
  // FILTERS
  // ======================
  const filterBySearch = (list) => {
    if (!searchQuery) return list;

    const query = searchQuery.toLowerCase().trim();

    return list.filter(recipe => {
      const titleMatch = recipe.title.toLowerCase().includes(query);
      const descriptionMatch = recipe.description
        .toLowerCase()
        .includes(query);

      const ingredientMatch = (recipe.ingredients || []).some(item =>
        item.toLowerCase().includes(query)
      );

      return titleMatch || descriptionMatch || ingredientMatch;
    });
  };

  const applyFavoritesFilter = (list) => {
    if (!showFavoritesOnly) return list;
    return list.filter(recipe => favorites.includes(recipe.id));
  };

  // ======================
  // FAVORITES
  // ======================
  const toggleFavorite = (recipeId) => {
    if (favorites.includes(recipeId)) {
      favorites = favorites.filter(id => id !== recipeId);
    } else {
      favorites.push(recipeId);
    }

    localStorage.setItem(
      "recipeFavorites",
      JSON.stringify(favorites)
    );

    updateDisplay();
  };

  // ======================
  // UI
  // ======================
  const createRecipeCard = (recipe) => {
    const isFavorite = favorites.includes(recipe.id);

    return `
      <div class="recipe-card">
        <div class="card-header">
          <h3>${recipe.title}</h3>
          <button
            class="favorite-btn ${isFavorite ? "favorite" : ""}"
            data-recipe-id="${recipe.id}">
            ❤️
          </button>
        </div>

        <p>${recipe.description}</p>

        <div class="card-actions">
          <button class="toggle-btn" data-toggle="steps" data-recipe-id="${recipe.id}">
            Show Steps
          </button>
          <button class="toggle-btn" data-toggle="ingredients" data-recipe-id="${recipe.id}">
            Show Ingredients
          </button>
        </div>

        <div class="steps-container" data-recipe-id="${recipe.id}">
          ${recipe.steps ? renderSteps(recipe.steps) : ""}
        </div>

        <div class="ingredients-container" data-recipe-id="${recipe.id}">
          <ul>
            ${(recipe.ingredients || [])
              .map(item => `<li>${item}</li>`)
              .join("")}
          </ul>
        </div>
      </div>
    `;
  };

  const renderRecipes = (list) => {
    recipeContainer.innerHTML = list.map(createRecipeCard).join("");
  };

  const updateRecipeCounter = (shown, total) => {
    recipeCounter.textContent = `Showing ${shown} of ${total} recipes`;
  };

  // ======================
  // DISPLAY PIPELINE
  // ======================
  const updateDisplay = () => {
    let updated = [...recipes];

    updated = filterBySearch(updated);
    updated = applyFavoritesFilter(updated);

    updateRecipeCounter(updated.length, recipes.length);
    renderRecipes(updated);
  };

  // ======================
  // EVENTS
  // ======================
  const handleSearch = (e) => {
    clearTimeout(debounceTimer);

    debounceTimer = setTimeout(() => {
      searchQuery = e.target.value;
      clearSearchBtn.style.display = searchQuery ? "block" : "none";
      updateDisplay();
    }, 300);
  };

  const clearSearch = () => {
    searchQuery = "";
    searchInput.value = "";
    clearSearchBtn.style.display = "none";
    updateDisplay();
  };

  // ======================
  // INIT
  // ======================
  const init = () => {
    console.log("RecipeApp initializing...");

    searchInput.addEventListener("input", handleSearch);
    clearSearchBtn.addEventListener("click", clearSearch);

    favoritesFilterBtn.addEventListener("click", () => {
      showFavoritesOnly = !showFavoritesOnly;
      favoritesFilterBtn.classList.toggle("active");
      updateDisplay();
    });

    recipeContainer.addEventListener("click", (e) => {
      // Favorite
      if (e.target.classList.contains("favorite-btn")) {
        const id = Number(e.target.dataset.recipeId);
        toggleFavorite(id);
        return;
      }

      // Toggle steps / ingredients
      if (!e.target.classList.contains("toggle-btn")) return;

      const id = e.target.dataset.recipeId;
      const type = e.target.dataset.toggle;

      const container = document.querySelector(
        `.${type}-container[data-recipe-id="${id}"]`
      );

      container.classList.toggle("visible");

      e.target.textContent = container.classList.contains("visible")
        ? `Hide ${type}`
        : `Show ${type}`;
    });

    updateDisplay();
    console.log("RecipeApp ready 🚀");
  };

  return { init };
})();

RecipeApp.init();
