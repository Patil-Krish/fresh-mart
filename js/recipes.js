/* ============================================================
   FreshMart — Interactive Recipe Hub & AI Cooking Engine (recipes.js)
   Contains 50+ step-by-step recipes with 1-click Cart Integration,
   Dietary Tags, Macro Nutrition, and AI "Cook with Your Cart".
   ============================================================ */

const RECIPES = [
  {
    id: "palak-paneer",
    title: "Classic Palak Paneer",
    category: "main",
    emoji: "🥬",
    image: "image/Palak-paneer.png",
    prepTime: "15 min",
    cookTime: "20 min",
    servings: "3-4",
    calories: 280,
    difficulty: "Medium",
    diet: ["Vegetarian", "High Protein", "Indian Classic"],
    ingredients: [
      { name: "Spinach", qty: "2 bunches", productId: "Spinach" },
      { name: "Paneer Fresh", qty: "200g", productId: "Paneer Fresh" },
      { name: "Onion", qty: "1 large chopped", productId: "Onion" },
      { name: "Tomato", qty: "2 medium", productId: "Tomato" },
      { name: "Garlic", qty: "6 cloves", productId: "Garlic" },
      { name: "Ginger", qty: "1 inch piece", productId: "Ginger" },
      { name: "Butter", qty: "2 tbsp", productId: "Butter" }
    ],
    steps: [
      "Blanch fresh spinach leaves in boiling water for 2 minutes, then plunge into ice water to preserve bright green color.",
      "Puree the spinach into a smooth paste using a blender.",
      "Heat butter in a pan, sauté minced garlic, ginger, and chopped onions until golden brown.",
      "Add tomato puree and Indian spices (turmeric, cumin, garam masala) and cook until butter separates.",
      "Stir in the spinach puree and simmer for 5 minutes. Gently fold in fresh cube paneer.",
      "Finish with a splash of fresh cream and serve hot with naan or rice."
    ],
    tip: "Add a squeeze of lemon juice at the end to enhance flavor and boost iron absorption!"
  },
  {
    id: "mango-lassi",
    title: "Royal Mango Lassi",
    category: "smoothie",
    emoji: "🥭",
    image: "image/mango-lassi.png",
    prepTime: "5 min",
    cookTime: "0 min",
    servings: "2",
    calories: 210,
    difficulty: "Easy",
    diet: ["Vegetarian", "Refreshing", "Kids Choice"],
    ingredients: [
      { name: "Mango", qty: "2 ripe sliced", productId: "Mango" },
      { name: "Curd Dahi", qty: "1 cup chilled", productId: "Curd Dahi" },
      { name: "Amul Milk", qty: "1/2 cup", productId: "Amul Milk" },
      { name: "Cardamom Elaichi", qty: "1 pinch", productId: "Elaichi Shrikhand" }
    ],
    steps: [
      "Peel and chop ripe fresh mangoes into cubes.",
      "In a blender, combine mango cubes, chilled thick curd, milk, and sugar or honey to taste.",
      "Blend on high speed until thick, creamy, and velvety smooth.",
      "Pour into tall chilled glasses and garnish with crushed cardamom and saffron strands."
    ],
    tip: "Use chilled ingredients so you don't need ice cubes which dilute the creamy flavor!"
  },
  {
    id: "avocado-toast",
    title: "Creamy Avocado & Egg Toast",
    category: "breakfast",
    emoji: "🥑",
    image: "image/avocado-toast.png",
    prepTime: "10 min",
    cookTime: "5 min",
    servings: "2",
    calories: 340,
    difficulty: "Easy",
    diet: ["High Protein", "Keto Friendly", "Quick & Easy"],
    ingredients: [
      { name: "Avocado", qty: "1 ripe mashed", productId: "Avocado" },
      { name: "Farm Fresh White Eggs", qty: "2 poached or fried", productId: "Farm Fresh White Eggs" },
      { name: "Lemon", qty: "1 tbsp juice", productId: "Lemon" },
      { name: "Garlic", qty: "1 clove minced", productId: "Garlic" }
    ],
    steps: [
      "Cut ripe avocado in half, scoop flesh into a bowl, and mash with lemon juice, salt, pepper, and minced garlic.",
      "Toast slices of your favorite bread until golden crisp.",
      "Poach or fry eggs to your preference (runny yolk recommended!).",
      "Spread thick layer of mashed avocado over warm toast and top with warm egg.",
      "Garnish with chilli flakes and fresh coriander."
    ],
    tip: "A pinch of sea salt on top elevates the creamy avocado flavor exponentially."
  },
  {
    id: "beetroot-detox-salad",
    title: "Beetroot & Carrot Glow Salad",
    category: "salad",
    emoji: "🥗",
    image: "image/beetroot-detox-salad.png",
    prepTime: "12 min",
    cookTime: "0 min",
    servings: "2",
    calories: 140,
    difficulty: "Easy",
    diet: ["Vegan", "Detox", "Superfood", "Low Calorie"],
    ingredients: [
      { name: "Beetroot", qty: "1 grated", productId: "Beetroot" },
      { name: "Carrot", qty: "2 grated", productId: "Carrot" },
      { name: "Lemon", qty: "2 tbsp juice", productId: "Lemon" },
      { name: "Healthy Trail Mix", qty: "2 tbsp nuts", productId: "Healthy Trail Mix" }
    ],
    steps: [
      "Wash, peel, and coarsely grate beetroot and carrots into a salad bowl.",
      "Whisk lemon juice, olive oil, salt, black pepper, and roasted cumin powder.",
      "Toss grated vegetables with dressing until thoroughly coated.",
      "Top with crunchy nuts & seeds trail mix for texture contrast."
    ],
    tip: "Let the salad sit for 10 minutes before serving so the flavors meld together!"
  },
  {
    id: "zoodle-pasta",
    title: "Zucchini Noodle Garlic Pasta",
    category: "main",
    emoji: "🥒",
    image: "image/zoodle-pasta.png",
    prepTime: "10 min",
    cookTime: "5 min",
    servings: "2",
    calories: 160,
    difficulty: "Easy",
    diet: ["Keto", "Low Carb", "Vegan", "Gluten Free"],
    ingredients: [
      { name: "Zucchini", qty: "2 spiraled", productId: "Zucchini" },
      { name: "Garlic", qty: "4 cloves sliced", productId: "Garlic" },
      { name: "Green Bell Pepper", qty: "1 diced", productId: "Green Bell Pepper" },
      { name: "Butter", qty: "1 tbsp", productId: "Butter" }
    ],
    steps: [
      "Spiralize zucchini into long noodle strands using a spiralizer or julienne peeler.",
      "Sauté sliced garlic and diced bell peppers in melted butter or olive oil for 2 minutes until fragrant.",
      "Toss zucchini noodles in the pan for only 1-2 minutes until tender crisp (do not overcook).",
      "Season with salt, black pepper, oregano, and grated parmesan cheese."
    ],
    tip: "Pat zoodles with paper towel before cooking to remove excess moisture!"
  },
  {
    id: "shahi-paneer",
    title: "Royal Shahi Paneer",
    category: "main",
    emoji: "🍲",
    image: "image/shahi-paneer.png",
    prepTime: "20 min",
    cookTime: "25 min",
    servings: "4",
    calories: 360,
    difficulty: "Chef Special",
    diet: ["Vegetarian", "Rich & Creamy", "Indian Special"],
    ingredients: [
      { name: "Paneer Fresh", qty: "300g cubed", productId: "Paneer Fresh" },
      { name: "Tomato", qty: "4 pureed", productId: "Tomato" },
      { name: "Onion", qty: "2 boiled & pureed", productId: "Onion" },
      { name: "Roasted Salted Cashews", qty: "10 soak & blend", productId: "Roasted Salted Cashews" },
      { name: "Fresh Cream", qty: "4 tbsp", productId: "Fresh Cream" },
      { name: "Desi Ghee", qty: "2 tbsp", productId: "Desi Ghee" }
    ],
    steps: [
      "Soak cashew nuts in warm water for 15 minutes, then blend into a smooth velvety paste.",
      "Melt Desi Ghee in a wok, add whole spices (cardamom, cinnamon, cloves, bay leaf).",
      "Stir in onion puree and cook until translucent, followed by tomato puree and cashew paste.",
      "Simmer the gravy on low flame until creaminess develops. Add saffron water and cardamom powder.",
      "Add fresh soft paneer cubes and gently coat in gravy. Finish with fresh cream and butter."
    ],
    tip: "Strain the boiled onion and cashew paste through a mesh sieve for restaurant-style silky gravy."
  },
  {
    id: "dragon-smoothie-bowl",
    title: "Tropical Dragon Fruit Smoothie Bowl",
    category: "smoothie",
    emoji: "🍧",
    image: "image/dragon-smoothie-bowl.png",
    prepTime: "8 min",
    cookTime: "0 min",
    servings: "1-2",
    calories: 250,
    difficulty: "Easy",
    diet: ["Vegan", "Superfood", "Antioxidant", "Insta-Worthy"],
    ingredients: [
      { name: "Dragon Fruit", qty: "1 frozen", productId: "Dragon Fruit" },
      { name: "Banana", qty: "1 frozen", productId: "Banana" },
      { name: "Fresh Kiwi", qty: "1 sliced", productId: "Fresh Kiwi" },
      { name: "Coconut Water", qty: "1/4 cup", productId: "Coconut Water" },
      { name: "Blueberries", qty: "1/4 cup", productId: "Blueberries" }
    ],
    steps: [
      "Blend frozen dragon fruit cubes, frozen banana, and coconut water into a thick ice-cream-like smoothie.",
      "Scoop vibrant pink smoothie into a serving bowl.",
      "Artistically arrange kiwi slices, fresh blueberries, banana coins, and coconut flakes on top.",
      "Enjoy immediately with a spoon!"
    ],
    tip: "Keep fruit thick by using as little liquid as possible when blending!"
  },
  {
    id: "gajar-halwa",
    title: "Desi Ghee Gajar Ka Halwa",
    category: "dessert",
    emoji: "🥕",
    image: "image/gajar-halwa.png",
    prepTime: "15 min",
    cookTime: "30 min",
    servings: "4",
    calories: 320,
    difficulty: "Medium",
    diet: ["Vegetarian", "Winter Warmth", "Festive Sweet"],
    ingredients: [
      { name: "Carrot", qty: "500g grated", productId: "Carrot" },
      { name: "Amul Milk", qty: "2 cups full cream", productId: "Amul Milk" },
      { name: "Desi Ghee", qty: "3 tbsp", productId: "Desi Ghee" },
      { name: "Mawa Fresh Khoya", qty: "100g crumbled", productId: "Mawa Fresh Khoya" },
      { name: "Roasted Salted Cashews", qty: "2 tbsp chopped", productId: "Roasted Salted Cashews" }
    ],
    steps: [
      "In a heavy-bottom pan, combine finely grated juicy carrots and milk. Bring to a boil and simmer.",
      "Cook down until milk evaporates completely and carrots turn soft and tender.",
      "Add sugar to taste and cook until moisture reduces. Stir in Desi Ghee and roast carrots until aromatic.",
      "Fold in crumbled Mawa (Khoya) and chopped cashews & raisins.",
      "Serve warm garnished with silver foil and chopped nuts."
    ],
    tip: "Use red sweet winter carrots for natural deep red color and rich sweetness!"
  },
  {
    id: "strawberry-shake",
    title: "Fresh Strawberry Thick Shake",
    category: "smoothie",
    emoji: "🍓",
    image: "image/strawberry-shake.png",
    prepTime: "5 min",
    cookTime: "0 min",
    servings: "2",
    calories: 230,
    difficulty: "Easy",
    diet: ["Vegetarian", "Berry Delight", "Kids Choice"],
    ingredients: [
      { name: "Strawberry", qty: "1 cup fresh", productId: "Strawberry" },
      { name: "Amul Milk", qty: "1 cup chilled", productId: "Amul Milk" },
      { name: "Strawberry Ice Cream Tub", qty: "2 scoops", productId: "Strawberry Ice Cream Tub" }
    ],
    steps: [
      "Wash strawberries and remove stems.",
      "Blend strawberries, chilled milk, sugar, and one scoop strawberry ice cream until velvety smooth.",
      "Pour into glass, top with a second scoop of ice cream and fresh strawberry slices."
    ],
    tip: "Rim the glass with strawberry syrup for a café presentation!"
  },
  {
    id: "aloo-matar",
    title: "Homestyle Aloo Matar Curry",
    category: "main",
    emoji: "🥔",
    image: "image/aloo-matar.png",
    prepTime: "10 min",
    cookTime: "18 min",
    servings: "3",
    calories: 220,
    difficulty: "Easy",
    diet: ["Vegan", "Comfort Food", "Quick Meal"],
    ingredients: [
      { name: "Potato", qty: "3 diced", productId: "Potato" },
      { name: "Green Peas", qty: "1 cup fresh", productId: "Green Peas" },
      { name: "Onion", qty: "1 finely chopped", productId: "Onion" },
      { name: "Tomato", qty: "2 pureed", productId: "Tomato" },
      { name: "Ginger", qty: "1 tsp minced", productId: "Ginger" }
    ],
    steps: [
      "Sauté chopped onions and minced ginger-garlic in oil until light golden.",
      "Add tomato puree, turmeric, coriander powder, cumin, and chilli powder.",
      "Add potato cubes and sweet green peas. Stir well to coat in spice gravy.",
      "Add 1 cup water, cover pan, and cook until potatoes are fork tender (about 12-15 mins).",
      "Garnish with chopped fresh coriander leaves."
    ],
    tip: "Pressure cook for 2 whistles for an ultra-fast 10-minute dinner!"
  },
  {
    id: "mushroom-pasta",
    title: "Creamy Garlic Mushroom Pasta",
    category: "main",
    emoji: "🍄",
    image: "image/mushroom-pasta.png",
    prepTime: "10 min",
    cookTime: "15 min",
    servings: "2",
    calories: 380,
    difficulty: "Medium",
    diet: ["Vegetarian", "Gourmet", "Italian"],
    ingredients: [
      { name: "Button Mushroom", qty: "200g sliced", productId: "Button Mushroom" },
      { name: "Fresh Cream", qty: "1/2 cup", productId: "Fresh Cream" },
      { name: "Garlic", qty: "5 cloves minced", productId: "Garlic" },
      { name: "Butter", qty: "2 tbsp", productId: "Butter" },
      { name: "Cheddar Cheese Block", qty: "1/4 cup grated", productId: "Cheddar Cheese Block" }
    ],
    steps: [
      "Sauté sliced mushrooms in butter over high heat until golden brown.",
      "Add minced garlic and cook for 1 minute until aromatic.",
      "Pour in fresh cream, grated cheese, black pepper, and pasta boiling water.",
      "Toss cooked penne or fettuccine pasta in sauce until completely coated.",
      "Garnish with chopped parsley and cracked pepper."
    ],
    tip: "Don't overcrowd mushrooms in the pan so they sear nicely instead of steaming!"
  },
  {
    id: "watermelon-cooler",
    title: "Minty Watermelon Hydrator",
    category: "smoothie",
    emoji: "🍉",
    image: "image/watermelon-cooler.png",
    prepTime: "5 min",
    cookTime: "0 min",
    servings: "2",
    calories: 90,
    difficulty: "Easy",
    diet: ["Vegan", "Hydrating", "Low Calorie", "Summer Cooler"],
    ingredients: [
      { name: "Watermelon", qty: "3 cups cubed", productId: "Watermelon" },
      { name: "Mint Leaves", qty: "10 fresh leaves", productId: "Mint Leaves" },
      { name: "Lemon", qty: "1 tbsp juice", productId: "Lemon" }
    ],
    steps: [
      "Remove seeds from fresh chilled watermelon cubes.",
      "Blend watermelon with fresh mint leaves, lemon juice, and black salt.",
      "Strain through mesh filter or serve unstrained for extra fiber.",
      "Serve chilled over crushed ice cubes."
    ],
    tip: "Add a pinch of chaat masala for a savory Indian street-style punch!"
  },
  {
    id: "gulab-jamun-special",
    title: "Warm Saffron Gulab Jamun",
    category: "dessert",
    emoji: "🟡",
    image: "image/gulab-jamun.png",
    prepTime: "15 min",
    cookTime: "20 min",
    servings: "4",
    calories: 290,
    difficulty: "Medium",
    diet: ["Vegetarian", "Royal Sweet", "Festival Classic"],
    ingredients: [
      { name: "Mawa Fresh Khoya", qty: "200g", productId: "Mawa Fresh Khoya" },
      { name: "Paneer Fresh", qty: "50g grated", productId: "Paneer Fresh" },
      { name: "Desi Ghee", qty: "For deep frying", productId: "Desi Ghee" },
      { name: "Cardamom Elaichi", qty: "4 crushed", productId: "Elaichi Shrikhand" }
    ],
    steps: [
      "Knead fresh Mawa (Khoya), grated paneer, and a spoonful of flour into a smooth soft dough.",
      "Roll into small seamless crack-free balls.",
      "Prepare sugar syrup flavored with cardamom pods, rose water, and saffron strands.",
      "Fry balls in low heat Desi Ghee until deep golden brown.",
      "Soak warm fried balls in warm sugar syrup for 2 hours before serving."
    ],
    tip: "Always fry on low flame so the jamuns cook thoroughly to the core without burning!"
  },
  {
    id: "greek-yogurt-bowl",
    title: "High-Protein Greek Berry Bowl",
    category: "breakfast",
    emoji: "🫐",
    image: "image/greek-yogurt-bowl.png",
    prepTime: "5 min",
    cookTime: "0 min",
    servings: "1",
    calories: 240,
    difficulty: "Easy",
    diet: ["High Protein", "Fitness Fuel", "Probiotic"],
    ingredients: [
      { name: "Greek Yogurt Plain", qty: "1 cup", productId: "Greek Yogurt Plain" },
      { name: "Blueberries", qty: "1/4 cup", productId: "Blueberries" },
      { name: "Strawberry", qty: "4 sliced", productId: "Strawberry" },
      { name: "Healthy Trail Mix", qty: "2 tbsp", productId: "Healthy Trail Mix" }
    ],
    steps: [
      "Scoop thick Greek yogurt into a chilled bowl.",
      "Top with fresh blueberries, sliced strawberries, and crunchy nut trail mix.",
      "Drizzle with raw honey or maple syrup."
    ],
    tip: "Greek yogurt provides over 15g of pure protein per serving for muscle recovery!"
  },
  {
    id: "paneer-tikka-skewers",
    title: "Tandoori Paneer Tikka",
    category: "snack",
    emoji: "🍢",
    image: "image/paneer-tikka-skewers.png",
    prepTime: "20 min",
    cookTime: "12 min",
    servings: "3",
    calories: 310,
    difficulty: "Medium",
    diet: ["Vegetarian", "High Protein", "Party Starter"],
    ingredients: [
      { name: "Paneer Fresh", qty: "250g large cubes", productId: "Paneer Fresh" },
      { name: "Green Bell Pepper", qty: "1 cubed", productId: "Green Bell Pepper" },
      { name: "Onion", qty: "1 cubed", productId: "Onion" },
      { name: "Curd Dahi", qty: "1/2 cup hung", productId: "Curd Dahi" },
      { name: "Butter", qty: "2 tbsp melted", productId: "Butter" }
    ],
    steps: [
      "In a bowl, mix hung curd, mustard oil, tikka masala, ginger-garlic paste, lemon, and salt.",
      "Add paneer, bell pepper, and onion cubes. Marinate for 30 minutes.",
      "Thread veggies and paneer onto skewers alternately.",
      "Grill on a hot pan or oven at 220°C for 10-12 minutes, basting with butter.",
      "Serve sizzling hot sprinkled with chaat masala and mint chutney."
    ],
    tip: "Soak wooden skewers in water for 20 minutes before griddling to prevent charring!"
  },
  {
    id: "veg-pakora",
    title: "Crispy Vegetable Pakora Platter",
    category: "snack",
    emoji: "🧆",
    image: "image/veg-pakora.png",
    prepTime: "15 min",
    cookTime: "15 min",
    servings: "4",
    calories: 260,
    difficulty: "Easy",
    diet: ["Vegetarian", "Monsoon Special", "Tea Time Snack"],
    ingredients: [
      { name: "Potato", qty: "2 sliced thin", productId: "Potato" },
      { name: "Onion", qty: "2 sliced thin", productId: "Onion" },
      { name: "Spinach", qty: "1/2 cup chopped", productId: "Spinach" },
      { name: "Green Chillies", qty: "2 chopped", productId: "Green Chillies" }
    ],
    steps: [
      "In a mixing bowl, combine sliced potatoes, onions, spinach leaves, and green chillies.",
      "Add gram flour (besan), carom seeds (ajwain), red chilli, turmeric, and salt.",
      "Sprinkle water gradually to form a thick batter coating the veggies.",
      "Deep fry small spoonfuls in hot oil until crispy golden brown.",
      "Serve hot with coriander chutney and hot tea!"
    ],
    tip: "Adding a pinch of baking soda or rice flour makes pakoras extra light and crispy!"
  },
  {
    id: "tomato-basil-soup",
    title: "Creamy Roasted Tomato Soup",
    category: "main",
    emoji: "🍅",
    image: "image/tomato-basil-soup.png",
    prepTime: "10 min",
    cookTime: "25 min",
    servings: "3",
    calories: 180,
    difficulty: "Easy",
    diet: ["Vegetarian", "Comfort Soup", "Low Calorie"],
    ingredients: [
      { name: "Tomato", qty: "6 ripe halved", productId: "Tomato" },
      { name: "Garlic", qty: "6 cloves whole", productId: "Garlic" },
      { name: "Onion", qty: "1 chopped", productId: "Onion" },
      { name: "Fresh Cream", qty: "2 tbsp", productId: "Fresh Cream" },
      { name: "Butter", qty: "1 tbsp", productId: "Butter" }
    ],
    steps: [
      "Roast halved tomatoes, garlic cloves, and onions with olive oil at 200°C for 20 minutes.",
      "Blend roasted vegetables into a smooth velvety puree.",
      "Simmer puree in a saucepan with butter, vegetable stock, black pepper, and fresh basil.",
      "Stir in fresh cream and serve warm with toasted garlic bread."
    ],
    tip: "Roasting tomatoes concentrates their natural sugars for superior depth of flavor!"
  },
  {
    id: "rice-kheer",
    title: "Saffron Rice Kheer Pudding",
    category: "dessert",
    emoji: "🍚",
    image: "image/rice-kheer.png",
    prepTime: "10 min",
    cookTime: "35 min",
    servings: "4",
    calories: 270,
    difficulty: "Medium",
    diet: ["Vegetarian", "Indian Sweet", "Classic Dessert"],
    ingredients: [
      { name: "Amul Milk", qty: "1 Liter", productId: "Amul Milk" },
      { name: "Condensed Milk", qty: "1/2 cup", productId: "Condensed Milk" },
      { name: "Cardamom Elaichi", qty: "4 crushed", productId: "Elaichi Shrikhand" },
      { name: "Roasted Salted Cashews", qty: "2 tbsp chopped", productId: "Roasted Salted Cashews" }
    ],
    steps: [
      "Soak basmati rice for 30 minutes, then coarsely crush with your fingers.",
      "Bring full cream milk to a boil in a heavy pot. Add soaked rice and reduce flame.",
      "Simmer continuously stirring until rice softens and milk thickens to half volume.",
      "Add condensed milk, cardamom powder, saffron strands, and chopped nuts.",
      "Serve hot or chilled in earthen bowls."
    ],
    tip: "Stir frequently to prevent milk from sticking to the bottom of the pot!"
  },
  {
    id: "aam-panna-cooler",
    title: "Tangy Raw Mango Aam Panna",
    category: "smoothie",
    emoji: "🍹",
    image: "image/aam-panna-cooler.png",
    prepTime: "15 min",
    cookTime: "15 min",
    servings: "4",
    calories: 110,
    difficulty: "Easy",
    diet: ["Vegan", "Summer Cooler", "Digestive"],
    ingredients: [
      { name: "Aam Panna", qty: "1 bottle mix", productId: "Aam Panna" },
      { name: "Mint Leaves", qty: "1/2 cup fresh", productId: "Mint Leaves" },
      { name: "Lemon", qty: "1 tbsp juice", productId: "Lemon" }
    ],
    steps: [
      "Boil raw green mangoes until soft, peel skin, and scoop pulp.",
      "Blend raw mango pulp with mint leaves, roasted cumin powder, black salt, and jaggery.",
      "Dilute concentrate with chilled water and ice cubes.",
      "Garnish with fresh mint sprigs."
    ],
    tip: "Aam Panna is the ultimate Indian summer elixir to prevent heatstroke!"
  },
  {
    id: "corn-cheese-toast",
    title: "Cheesy Garlic Sweet Corn Toast",
    category: "snack",
    emoji: "🌽",
    image: "image/corn-cheese-toast.png",
    prepTime: "8 min",
    cookTime: "7 min",
    servings: "2",
    calories: 290,
    difficulty: "Easy",
    diet: ["Vegetarian", "Quick Snack", "Kids Choice"],
    ingredients: [
      { name: "Sweet Corn", qty: "1 cup boiled", productId: "Sweet Corn" },
      { name: "Mozzarella Shredded", qty: "1/2 cup", productId: "Mozzarella Shredded" },
      { name: "Butter", qty: "2 tbsp soft", productId: "Butter" },
      { name: "Garlic", qty: "3 cloves minced", productId: "Garlic" }
    ],
    steps: [
      "Mix soft butter, minced garlic, and chilli flakes to make garlic butter.",
      "Spread garlic butter generously on bread slices.",
      "Top with boiled sweet corn, capsicum, and shredded mozzarella cheese.",
      "Toast on a covered pan or bake at 200°C for 6 minutes until cheese melts and bubbles.",
      "Cut into triangles and serve hot!"
    ],
    tip: "Cover the pan with a lid so the steam melts the cheese quickly without burning the toast bottom!"
  },
  {
    id: "jaljeera-mocktail",
    title: "Spiced Mint Jaljeera Cooler",
    category: "smoothie",
    emoji: "🧊",
    image: "image/jaljeera-mocktail.png",
    prepTime: "5 min",
    cookTime: "0 min",
    servings: "2",
    calories: 45,
    difficulty: "Easy",
    diet: ["Vegan", "Zero Fat", "Digestive"],
    ingredients: [
      { name: "Jaljeera Cooler", qty: "1 bottle base", productId: "Jaljeera Cooler" },
      { name: "Mint Leaves", qty: "10 crushed", productId: "Mint Leaves" },
      { name: "Lemon", qty: "1 fresh squeezed", productId: "Lemon" }
    ],
    steps: [
      "In a shaker, combine crushed mint, lemon juice, black salt, dry mango powder, and jaljeera masala.",
      "Add ice cubes and cold soda or chilled water.",
      "Shake vigorously and strain into iced glasses.",
      "Top with fried boondi pearls and lemon wheels."
    ],
    tip: "Perfect refreshing appetizer drink before lunch!"
  },
  {
    id: "rasgulla-delight",
    title: "Soft Spongy White Rasgulla",
    category: "dessert",
    emoji: "⚪",
    image: "image/rasgulla-delight.png",
    prepTime: "20 min",
    cookTime: "20 min",
    servings: "4",
    calories: 220,
    difficulty: "Chef Special",
    diet: ["Vegetarian", "Bengali Sweet", "Low Fat"],
    ingredients: [
      { name: "Amul Milk", qty: "1 Liter for chenna", productId: "Amul Milk" },
      { name: "Lemon", qty: "2 tbsp for curdling", productId: "Lemon" },
      { name: "Cardamom Elaichi", qty: "2 pods", productId: "Elaichi Shrikhand" }
    ],
    steps: [
      "Boil milk, curdle with lemon juice to make fresh soft chenna (cottage cheese).",
      "Drain whey completely in cheesecloth and knead chenna with palms for 10 minutes until smooth.",
      "Roll into smooth marble-sized balls.",
      "Boil sugar and water with cardamom pods to make thin syrup.",
      "Drop balls into boiling syrup, cover with lid, and cook for 15 minutes until doubled in size."
    ],
    tip: "Knead chenna thoroughly until oil separates on your hands for spongy elastic rasgullas!"
  },
  {
    id: "rasmalai-cream",
    title: "Royal Saffron Rasmalai",
    category: "dessert",
    emoji: "🍮",
    image: "image/rasmalai-cream.png",
    prepTime: "20 min",
    cookTime: "30 min",
    servings: "4",
    calories: 310,
    difficulty: "Chef Special",
    diet: ["Vegetarian", "Royal Dessert", "Festive"],
    ingredients: [
      { name: "Rasgulla Soft White", qty: "6 pcs", productId: "Rasgulla Soft White" },
      { name: "Amul Milk", qty: "1 Liter reduced", productId: "Amul Milk" },
      { name: "Condensed Milk", qty: "1/4 cup", productId: "Condensed Milk" },
      { name: "Roasted Salted Cashews", qty: "2 tbsp pistachios & almonds", productId: "Roasted Salted Cashews" }
    ],
    steps: [
      "Simmer milk in a wide pan until reduced to half volume to create rabri.",
      "Add saffron strands, cardamom, sugar, and condensed milk to rabri.",
      "Squeeze excess syrup gently out of soft white rasgullas.",
      "Drop squeezed discs into hot saffron rabri and simmer for 5 minutes.",
      "Chill in refrigerator for 4 hours before serving garnished with pistachios."
    ],
    tip: "Always serve Rasmalai ice-cold for maximum melt-in-mouth indulgence!"
  },
  {
    id: "corn-pepper-salad",
    title: "Rainbow Sweet Corn & Pepper Salad",
    category: "salad",
    emoji: "🌽",
    image: "image/corn-pepper-salad.png",
    prepTime: "10 min",
    cookTime: "5 min",
    servings: "2",
    calories: 150,
    difficulty: "Easy",
    diet: ["Vegan", "Low Fat", "Colorful & Healthy"],
    ingredients: [
      { name: "Sweet Corn", qty: "1.5 cups steamed", productId: "Sweet Corn" },
      { name: "Green Bell Pepper", qty: "1/2 diced", productId: "Green Bell Pepper" },
      { name: "Red Bell Pepper", qty: "1/2 diced", productId: "Red Bell Pepper" },
      { name: "Onion", qty: "1/2 diced", productId: "Onion" },
      { name: "Lemon", qty: "1 tbsp juice", productId: "Lemon" }
    ],
    steps: [
      "Steam sweet corn kernels until juicy and tender.",
      "In a bowl, mix corn, diced green bell pepper, red bell pepper, and onions.",
      "Dress with lemon juice, extra virgin olive oil, oregano, black pepper, and sea salt.",
      "Toss well and serve fresh or chilled."
    ],
    tip: "Add diced cucumber or cherry tomatoes for extra crunch!"
  },
  {
    id: "brownie-sundae",
    title: "Warm Fudge Brownie Ice Cream Sundae",
    category: "dessert",
    emoji: "🍫",
    image: "image/brownie-sundae.png",
    prepTime: "3 min",
    cookTime: "1 min",
    servings: "1",
    calories: 420,
    difficulty: "Easy",
    diet: ["Vegetarian", "Chocolate Indulgence", "Treat"],
    ingredients: [
      { name: "Fudge Brownie Slice", qty: "1 slice warm", productId: "Fudge Brownie Slice" },
      { name: "Chocolate Ice Cream Tub", qty: "2 scoops", productId: "Chocolate Ice Cream Tub" },
      { name: "Walnut Kernels Premium", qty: "1 tbsp crushed", productId: "Walnut Kernels Premium" }
    ],
    steps: [
      "Warm chocolate fudge brownie in microwave for 20 seconds until hot and gooey.",
      "Place warm brownie in a dessert sundae glass or bowl.",
      "Top with 2 scoops of cold chocolate or vanilla ice cream.",
      "Drizzle with warm chocolate sauce and sprinkle with crushed walnuts."
    ],
    tip: "The contrast between hot brownie and cold ice cream creates pure magic!"
  },
  {
    id: "cucumber-cooler",
    title: "Crisp Cucumber Pudina Detox Water",
    category: "smoothie",
    emoji: "🥒",
    image: "image/cucumber-cooler.png",
    prepTime: "5 min",
    cookTime: "0 min",
    servings: "2",
    calories: 30,
    difficulty: "Easy",
    diet: ["Vegan", "Keto", "Detox", "Zero Calories"],
    ingredients: [
      { name: "Cucumber", qty: "1 sliced thin", productId: "Cucumber" },
      { name: "Mint Leaves", qty: "15 leaves", productId: "Mint Leaves" },
      { name: "Lemon", qty: "1 sliced", productId: "Lemon" },
      { name: "Ginger", qty: "1/2 inch sliced", productId: "Ginger" }
    ],
    steps: [
      "Thinly slice cucumber, lemon, and ginger.",
      "In a glass pitcher, combine cucumber, lemon slices, ginger, and bruised mint leaves.",
      "Fill pitcher with 1 Liter chilled water and ice cubes.",
      "Infuse for 30 minutes before sipping throughout the day."
    ],
    tip: "Flushes toxins, reduces bloating, and keeps skin glowing!"
  },
  {
    id: "kiwi-mojito",
    title: "Sparkling Kiwi Lime Mojito",
    category: "smoothie",
    emoji: "🥝",
    image: "image/kiwi-mojito.png",
    prepTime: "5 min",
    cookTime: "0 min",
    servings: "2",
    calories: 85,
    difficulty: "Easy",
    diet: ["Vegan", "Mocktail", "Party Drink"],
    ingredients: [
      { name: "Fresh Kiwi", qty: "2 muddled", productId: "Fresh Kiwi" },
      { name: "Mint Leaves", qty: "10 leaves", productId: "Mint Leaves" },
      { name: "Lemon", qty: "1 lime wedges", productId: "Lemon" },
      { name: "Sprite", qty: "1 can chilled", productId: "Sprite" }
    ],
    steps: [
      "In tall glasses, muddle kiwi fruit flesh, lime wedges, mint leaves, and sugar.",
      "Fill glasses to the top with crushed ice.",
      "Top with chilled fizzy Sprite or club soda.",
      "Garnish with kiwi wheels and mint sprigs."
    ],
    tip: "Muddle gently so you don't crush the bitter kiwi seeds!"
  },
  {
    id: "oats-parfait",
    title: "Honey Granola Fruit Parfait",
    category: "breakfast",
    emoji: "🥣",
    image: "image/oats-parfait.png",
    prepTime: "5 min",
    cookTime: "0 min",
    servings: "1",
    calories: 280,
    difficulty: "Easy",
    diet: ["Vegetarian", "High Fiber", "Healthy Breakfast"],
    ingredients: [
      { name: "Greek Yogurt Plain", qty: "1 cup", productId: "Greek Yogurt Plain" },
      { name: "Oats & Honey Granola Bar", qty: "1 crumbled", productId: "Oats & Honey Granola Bar" },
      { name: "Banana", qty: "1/2 sliced", productId: "Banana" },
      { name: "Blueberries", qty: "2 tbsp", productId: "Blueberries" }
    ],
    steps: [
      "In a tall glass, layer 2 tablespoons of Greek yogurt at the bottom.",
      "Add a layer of crumbled granola bar and sliced bananas.",
      "Repeat layers until glass is filled.",
      "Top with fresh blueberries and honey drizzle."
    ],
    tip: "Assemble right before eating so the granola stays super crunchy!"
  },
  {
    id: "jeera-aloo",
    title: "Crispy Cumin Jeera Aloo Fry",
    category: "main",
    emoji: "🥔",
    image: "image/jeera-aloo.png",
    prepTime: "10 min",
    cookTime: "10 min",
    servings: "3",
    calories: 210,
    difficulty: "Easy",
    diet: ["Vegan", "Fasting Special", "10-Min Recipe"],
    ingredients: [
      { name: "Potato", qty: "4 boiled & cubed", productId: "Potato" },
      { name: "Desi Ghee", qty: "2 tbsp", productId: "Desi Ghee" },
      { name: "Green Chillies", qty: "2 slit", productId: "Green Chillies" },
      { name: "Coriander Leaves", qty: "2 tbsp chopped", productId: "Coriander Leaves" }
    ],
    steps: [
      "Heat Desi Ghee in a pan, add 1 tbsp cumin seeds (jeera) and let them crackle.",
      "Add slit green chillies and minced ginger.",
      "Add boiled potato cubes, turmeric, amchur (mango powder), and rock salt.",
      "Sauté on medium-high heat for 6-8 minutes until potato edges turn crispy golden brown.",
      "Garnish with lemon juice and chopped coriander."
    ],
    tip: "Boil potatoes in advance and chill in fridge so they hold shape when frying!"
  },
  {
    id: "badam-milk",
    title: "Saffron Almond Badam Milk",
    category: "smoothie",
    emoji: "🥛",
    image: "image/badam-milk.png",
    prepTime: "10 min",
    cookTime: "15 min",
    servings: "2",
    calories: 240,
    difficulty: "Easy",
    diet: ["Vegetarian", "Immunity Booster", "Warm Energy"],
    ingredients: [
      { name: "Amul Milk", qty: "2 cups", productId: "Amul Milk" },
      { name: "Roasted Salted Almonds", qty: "15 soaked & blanched", productId: "Peri Peri Almonds" },
      { name: "Cardamom Elaichi", qty: "2 crushed", productId: "Elaichi Shrikhand" }
    ],
    steps: [
      "Soak almonds in warm water for 20 minutes, peel skins, and blend into a paste with 2 tbsp milk.",
      "Boil milk in a saucepan, stir in almond paste, sugar, cardamom, and saffron.",
      "Simmer for 10 minutes until milk thickens slightly and aroma fills the kitchen.",
      "Serve warm in winter or chilled in summer with slivered almonds on top."
    ],
    tip: "Nourishing drink for memory, stamina, and deep sleep!"
  },
  {
    id: "coleslaw-salad",
    title: "Creamy Crunchy Coleslaw Salad",
    category: "salad",
    emoji: "🥬",
    image: "image/coleslaw-salad.png",
    prepTime: "10 min",
    cookTime: "0 min",
    servings: "3",
    calories: 170,
    difficulty: "Easy",
    diet: ["Vegetarian", "Side Dish", "Crunchy"],
    ingredients: [
      { name: "Cabbage", qty: "2 cups shredded", productId: "Cabbage" },
      { name: "Carrot", qty: "1 julienned", productId: "Carrot" },
      { name: "Cream Cheese Spread", qty: "3 tbsp mayonnaise/cream", productId: "Cream Cheese Spread" },
      { name: "Lemon", qty: "1 tbsp juice", productId: "Lemon" }
    ],
    steps: [
      "Finely shred cabbage and carrots.",
      "In a bowl, whisk cream cheese spread, lemon juice, mustard, black pepper, and pinch of sugar.",
      "Toss shredded veggies in dressing until well coated.",
      "Chill for 30 minutes before serving with burgers or sandwiches."
    ],
    tip: "Squeeze out excess cabbage water before mixing so dressing stays thick!"
  },
  {
    id: "coconut-barfi",
    title: "Desi Ghee Coconut Barfi",
    category: "dessert",
    emoji: "🥥",
    image: "image/coconut-barfi.png",
    prepTime: "10 min",
    cookTime: "15 min",
    servings: "4",
    calories: 260,
    difficulty: "Easy",
    diet: ["Vegetarian", "Quick Sweet", "Festive"],
    ingredients: [
      { name: "Fresh Whole Coconut", qty: "2 cups grated", productId: "Fresh Whole Coconut" },
      { name: "Condensed Milk", qty: "1/2 cup", productId: "Condensed Milk" },
      { name: "Desi Ghee", qty: "1 tbsp", productId: "Desi Ghee" },
      { name: "Cardamom Elaichi", qty: "1/2 tsp powder", productId: "Elaichi Shrikhand" }
    ],
    steps: [
      "Heat Desi Ghee in a non-stick pan, sauté freshly grated coconut for 3 minutes.",
      "Pour in condensed milk and cardamom powder.",
      "Cook on medium flame continuously stirring until mixture thickens and leaves pan sides.",
      "Transfer into a greased tray, flatten surface, and top with chopped nuts.",
      "Let cool and set for 1 hour, then slice into square barfi pieces."
    ],
    tip: "Use fresh coconut rather than dry desiccated for juicy soft texture!"
  },
  {
    id: "masala-chaas",
    title: "Chilled Masala Buttermilk (Chaas)",
    category: "smoothie",
    emoji: "🥛",
    image: "image/masala-chaas.png",
    prepTime: "3 min",
    cookTime: "0 min",
    servings: "2",
    calories: 50,
    difficulty: "Easy",
    diet: ["Vegetarian", "Probiotic", "Digestive", "Low Calorie"],
    ingredients: [
      { name: "Curd Dahi", qty: "1 cup", productId: "Curd Dahi" },
      { name: "Spiced Masala Buttermilk", qty: "1 pack", productId: "Spiced Masala Buttermilk" },
      { name: "Coriander Leaves", qty: "1 tbsp minced", productId: "Coriander Leaves" },
      { name: "Green Chillies", qty: "1/2 finely chopped", productId: "Green Chillies" }
    ],
    steps: [
      "Whisk curd with 1.5 cups cold water until smooth and frothy.",
      "Stir in roasted cumin powder, black salt, minced green chillies, ginger, and coriander.",
      "Pour into glasses over ice cubes.",
      "Serve right after heavy meals for instant digestion."
    ],
    tip: "Whisk with a traditional wooden mathani for authentic froth!"
  },
  {
    id: "choco-lava-cake",
    title: "Molten Dark Chocolate Lava Cake",
    category: "dessert",
    emoji: "🌋",
    image: "image/choco-lava-cake.png",
    prepTime: "10 min",
    cookTime: "10 min",
    servings: "2",
    calories: 390,
    difficulty: "Medium",
    diet: ["Vegetarian", "Molten Chocolate", "Gourmet Dessert"],
    ingredients: [
      { name: "70% Dark Chocolate Bar", qty: "100g chopped", productId: "70% Dark Chocolate Bar" },
      { name: "Butter", qty: "50g", productId: "Butter" },
      { name: "Amul Milk", qty: "2 tbsp", productId: "Amul Milk" }
    ],
    steps: [
      "Melt dark chocolate and butter together in microwave for 45 seconds.",
      "Whisk in sugar, flour, and milk to make a smooth thick batter.",
      "Pour batter into greased ramekin cups.",
      "Bake at 200°C for exactly 9-10 minutes until edges are set but center remains soft.",
      "Invert onto plate and dust with powdered sugar. Cut open to watch chocolate lava flow!"
    ],
    tip: "Do not overbake! The key is keeping the center undercooked for the liquid molten core."
  },
  {
    id: "rose-falooda",
    title: "Royal Rose Ice Cream Falooda Glass",
    category: "dessert",
    emoji: "🍧",
    image: "image/rose-falooda.png",
    prepTime: "10 min",
    cookTime: "5 min",
    servings: "2",
    calories: 340,
    difficulty: "Medium",
    diet: ["Vegetarian", "Royal Summer Treat", "Kids Choice"],
    ingredients: [
      { name: "Rose Milk", qty: "1 cup chilled", productId: "Rose Milk" },
      { name: "Cone Ice Cream", qty: "2 scoops vanilla/rose", productId: "Cone Ice Cream" },
      { name: "Amul Milk", qty: "1/2 cup", productId: "Amul Milk" }
    ],
    steps: [
      "Soak falooda seeds (sabja) in water for 15 minutes until gelled.",
      "In a tall glass, add 2 tbsp rose syrup, soaked sabja seeds, and cooked falooda noodles.",
      "Pour chilled rose milk over the layers.",
      "Top with a large scoop of vanilla or rose ice cream.",
      "Garnish with chopped pistachios, almonds, and cherry."
    ],
    tip: "Sabja seeds provide cooling relief and fiber!"
  },
  {
    id: "paneer-butter-masala",
    title: "Restaurant Style Paneer Butter Masala",
    category: "main",
    emoji: "🍲",
    image: "image/Palak-paneer.png",
    prepTime: "15 min",
    cookTime: "25 min",
    servings: "4",
    calories: 380,
    difficulty: "Medium",
    diet: ["Vegetarian", "High Protein", "North Indian"],
    ingredients: [
      { name: "Paneer Fresh", qty: "250g cubed", productId: "Paneer Fresh" },
      { name: "Butter", qty: "3 tbsp", productId: "Butter" },
      { name: "Tomato", qty: "4 ripe pureed", productId: "Tomato" },
      { name: "Onion", qty: "2 finely chopped", productId: "Onion" },
      { name: "Garlic", qty: "5 cloves minced", productId: "Garlic" },
      { name: "Ginger", qty: "1 inch grated", productId: "Ginger" },
      { name: "Fresh Cream", qty: "3 tbsp", productId: "Cream" }
    ],
    steps: [
      "Melt 2 tbsp butter in a heavy pan, sauté onions, ginger, and garlic until translucent and fragrant.",
      "Add fresh tomato puree with Kashmiri red chilli, garam masala, and coriander powder. Cook until butter leaves sides.",
      "Stir in 1/2 cup warm water and simmer for 5 minutes into a rich silky gravy.",
      "Gently slide fresh soft paneer cubes into the sauce, letting them absorb the gravy for 4 minutes.",
      "Swirl in fresh cream, crushed kasuri methi, and a tiny dollop of butter before serving hot."
    ],
    tip: "Soak paneer cubes in warm water for 10 minutes beforehand to keep them pillowy soft!"
  },
  {
    id: "dal-tadka-aromatic",
    title: "Homestyle Dal Tadka with Jeera Ghee",
    category: "main",
    emoji: "🥣",
    image: "image/Swiss Chard.png",
    prepTime: "10 min",
    cookTime: "20 min",
    servings: "4",
    calories: 220,
    difficulty: "Easy",
    diet: ["Vegetarian", "High Fiber", "Comfort Food"],
    ingredients: [
      { name: "Tomato", qty: "2 chopped", productId: "Tomato" },
      { name: "Onion", qty: "1 chopped", productId: "Onion" },
      { name: "Garlic", qty: "6 cloves sliced", productId: "Garlic" },
      { name: "Ginger", qty: "1 inch minced", productId: "Ginger" },
      { name: "Green Chillies", qty: "2 slit", productId: "Green Chillies" },
      { name: "Butter", qty: "2 tbsp", productId: "Butter" },
      { name: "Coriander Leaves", qty: "Handful chopped", productId: "Coriander Leaves" }
    ],
    steps: [
      "Boil yellow lentils with turmeric and salt until tender and creamy.",
      "In a tadka pan, heat butter or ghee until hot and crackling.",
      "Add cumin seeds, sliced garlic cloves, dried red chillies, and ginger. Fry until garlic turns golden brown.",
      "Add chopped tomatoes and green chillies; sauté until soft.",
      "Pour the sizzling aromatic tadka directly over the hot dal and cover immediately with lid for 2 minutes.",
      "Garnish with freshly picked coriander leaves and serve with steamed rice."
    ],
    tip: "Letting the pot rest covered right after pouring the tadka locks the smoky garlic aroma into the lentils."
  },
  {
    id: "green-detox-smoothie",
    title: "Vitality Green Detox Cleanse",
    category: "smoothie",
    emoji: "🥤",
    image: "image/spinach.png",
    prepTime: "5 min",
    cookTime: "0 min",
    servings: "2",
    calories: 140,
    difficulty: "Easy",
    diet: ["Vegan", "Detox Cleanse", "Antioxidant Rich"],
    ingredients: [
      { name: "Spinach", qty: "2 cups tender baby leaves", productId: "Spinach" },
      { name: "Cucumber", qty: "1 chilled peeled", productId: "Cucumber" },
      { name: "Fresh Kiwi", qty: "1 peeled", productId: "Fresh Kiwi" },
      { name: "Ginger", qty: "1/2 inch piece", productId: "Ginger" },
      { name: "Mint Leaves", qty: "8 fresh leaves", productId: "Mint Leaves" },
      { name: "Coconut Water", qty: "1 cup chilled", productId: "Coconut Water" }
    ],
    steps: [
      "Wash spinach leaves thoroughly in cold water.",
      "Chop cucumber, kiwi, and ginger into blender-friendly pieces.",
      "Add all ingredients including fresh mint into a high-speed blender.",
      "Pour in chilled coconut water and blend for 60 seconds until completely silky and emerald green.",
      "Pour into chilled glasses over ice and enjoy immediately on an empty stomach."
    ],
    tip: "Drinking this first thing in the morning floods your body with alkaline hydration and pure chlorophyll!"
  },
  {
    id: "blueberry-banana-oat-smoothie",
    title: "Blueberry Banana High-Protein Smoothie",
    category: "smoothie",
    emoji: "🫐",
    image: "image/banana.png",
    prepTime: "5 min",
    cookTime: "0 min",
    servings: "1-2",
    calories: 260,
    difficulty: "Easy",
    diet: ["Vegetarian", "Pre-Workout", "High Energy"],
    ingredients: [
      { name: "Banana", qty: "1 ripe", productId: "Banana" },
      { name: "Curd Dahi", qty: "1/2 cup Greek/thick curd", productId: "Curd Dahi" },
      { name: "Amul Milk", qty: "3/4 cup chilled", productId: "Amul Milk" },
      { name: "Strawberry", qty: "4 fresh", productId: "Strawberry" }
    ],
    steps: [
      "Slice ripe banana and prepare berries.",
      "Add banana, berries, thick curd, and chilled milk into blender.",
      "Optionally add 1 tbsp oats or honey for prolonged athletic stamina.",
      "Pulse until thick, frosty, and evenly blended.",
      "Serve in a tall glass garnished with sliced strawberries."
    ],
    tip: "Use frozen bananas to achieve a thick, soft-serve milkshake texture without ice cubes dilution."
  },
  {
    id: "mediterranean-avocado-salad",
    title: "Mediterranean Avocado & Feta Salad",
    category: "breakfast",
    emoji: "🥑",
    image: "image/beetroot.png",
    prepTime: "10 min",
    cookTime: "0 min",
    servings: "2",
    calories: 240,
    difficulty: "Easy",
    diet: ["Vegetarian", "Keto Friendly", "Heart Healthy"],
    ingredients: [
      { name: "Avocado", qty: "1 ripe diced", productId: "Avocado" },
      { name: "Tomato", qty: "2 firm diced", productId: "Tomato" },
      { name: "Cucumber", qty: "1 crisp diced", productId: "Cucumber" },
      { name: "Onion", qty: "1/2 red sliced thinly", productId: "Onion" },
      { name: "Coriander Leaves", qty: "2 tbsp chopped", productId: "Coriander Leaves" }
    ],
    steps: [
      "In a wide wooden bowl, combine diced crisp cucumbers and fresh garden tomatoes.",
      "Gently fold in ripe avocado cubes so they maintain their shape.",
      "Whisk extra virgin olive oil, lemon juice, salt, and crushed black pepper in a small bowl.",
      "Drizzle dressing over the vegetables and toss delicately.",
      "Top with fresh coriander and thinly sliced red onions before serving."
    ],
    tip: "Dress the salad right before serving to keep the avocados from oxidizing and cucumber crisp."
  },
  {
    id: "golden-turmeric-ginger-latte",
    title: "Ayurvedic Golden Turmeric Ginger Elixir",
    category: "smoothie",
    emoji: "☕",
    image: "image/ginger.png",
    prepTime: "5 min",
    cookTime: "5 min",
    servings: "2",
    calories: 160,
    difficulty: "Easy",
    diet: ["Vegetarian", "Immunity Booster", "Ayurvedic"],
    ingredients: [
      { name: "Amul Milk", qty: "2 cups fresh", productId: "Amul Milk" },
      { name: "Ginger", qty: "1 inch freshly grated", productId: "Ginger" },
      { name: "Butter", qty: "1/2 tsp pure ghee/butter", productId: "Butter" }
    ],
    steps: [
      "In a small stainless steel saucepan, warm milk over medium-low heat.",
      "Whisk in freshly grated ginger root, 1/2 tsp ground organic turmeric, and a pinch of black pepper.",
      "Simmer gently for 4-5 minutes, allowing active curcumin and gingerol compounds to infuse.",
      "Whisk in 1/2 tsp pure butter/ghee and 1 tsp raw honey.",
      "Strain through fine sieve into ceramic mugs and dust with ground cinnamon."
    ],
    tip: "Black pepper contains piperine, which boosts curcumin bioavailability by up to 2,000%!"
  },
  {
    id: "vegetable-hakka-noodles",
    title: "Wok-Tossed Street Style Veg Hakka Noodles",
    category: "main",
    emoji: "🥢",
    image: "image/cabbage.png",
    prepTime: "15 min",
    cookTime: "10 min",
    servings: "3",
    calories: 320,
    difficulty: "Medium",
    diet: ["Vegetarian", "Indo-Chinese", "Street Style"],
    ingredients: [
      { name: "Cabbage", qty: "1 cup finely shredded", productId: "Cabbage" },
      { name: "Carrot", qty: "1 julienned", productId: "Carrot" },
      { name: "Green Bell Pepper", qty: "1 sliced thinly", productId: "Green Bell Pepper" },
      { name: "Spring Onion", qty: "1 bunch chopped", productId: "Spring Onion" },
      { name: "Garlic", qty: "6 cloves minced", productId: "Garlic" },
      { name: "Ginger", qty: "1 inch julienned", productId: "Ginger" }
    ],
    steps: [
      "Boil noodles al dente, drain, rinse with cold water, and toss with 1 tsp oil so they don't stick.",
      "Heat a large wok over screaming high flame with 2 tbsp oil.",
      "Add minced garlic, ginger, and white spring onions. Stir-fry for 30 seconds until smoky.",
      "Toss in shredded cabbage, carrots, and green bell peppers on high heat for 2 minutes so they stay crunchy.",
      "Add boiled noodles, soy sauce, vinegar, and chilli sauce.",
      "Toss vigorously to coat noodles without breaking them. Garnish with green spring onions."
    ],
    tip: "High wok heat is the secret to authentic restaurant-style 'wok hei' smokiness."
  },
  {
    id: "sweet-corn-vegetable-soup",
    title: "Silky Sweet Corn & Garden Vegetable Soup",
    category: "breakfast",
    emoji: "🌽",
    image: "image/Sweet Corn.png",
    prepTime: "10 min",
    cookTime: "15 min",
    servings: "4",
    calories: 130,
    difficulty: "Easy",
    diet: ["Vegetarian", "Low Calorie", "Appetizer"],
    ingredients: [
      { name: "Sweet Corn", qty: "2 cobs or 1.5 cups kernels", productId: "Sweet Corn" },
      { name: "Carrot", qty: "1/2 cup finely diced", productId: "Carrot" },
      { name: "Green Peas", qty: "1/4 cup tender", productId: "Green Peas" },
      { name: "Spring Onion", qty: "2 stalks chopped", productId: "Spring Onion" },
      { name: "Ginger", qty: "1 tsp minced", productId: "Ginger" },
      { name: "Butter", qty: "1 tbsp", productId: "Butter" }
    ],
    steps: [
      "Puree half the sweet corn kernels into a smooth creamy paste; leave the rest whole.",
      "Melt butter in a soup pot, sauté minced ginger and finely diced carrots and peas for 2 minutes.",
      "Add whole corn kernels, corn puree, and 3 cups vegetable broth or water.",
      "Bring to a rolling simmer for 8 minutes, skimming any foam from top.",
      "Stir in a cornstarch slurry (1 tbsp cornstarch in 2 tbsp cold water) and simmer until glossily thickened.",
      "Season with white pepper and sea salt; garnish with chopped green spring onions."
    ],
    tip: "Pureeing half the corn kernels creates natural creaminess without needing heavy cream or flour."
  },
  {
    id: "royal-shrikhand-kesar-pista",
    title: "Traditional Kesar Pista Shrikhand",
    category: "dessert",
    emoji: "🍨",
    image: "image/mango-yogurt.png",
    prepTime: "15 min",
    cookTime: "0 min",
    servings: "4",
    calories: 250,
    difficulty: "Easy",
    diet: ["Vegetarian", "Traditional Indian", "Festival Special"],
    ingredients: [
      { name: "Curd Dahi", qty: "4 cups whole milk fresh curd", productId: "Curd Dahi" },
      { name: "Amul Milk", qty: "2 tbsp warm", productId: "Amul Milk" }
    ],
    steps: [
      "Pour fresh curd into a clean muslin cloth. Tie tightly and hang over a bowl in refrigerator for 6-8 hours to drain all whey (hung curd / chakka).",
      "Soak saffron strands in 2 tbsp warm milk for 15 minutes until glowing orange.",
      "Transfer hung curd to a wide bowl, add powdered sugar, saffron milk, and cardamom powder.",
      "Whisk vigorously with a balloon whisk or fork until completely smooth and satiny.",
      "Fold in slivered pistachios and almonds. Chill for at least 2 hours before serving with warm puris or dessert spoons."
    ],
    tip: "Always drain the curd inside the refrigerator so it remains sweet and never turns sour."
  },
  {
    id: "classic-creamy-coleslaw",
    title: "Crispy Farm Fresh Deli Coleslaw",
    category: "breakfast",
    emoji: "🥗",
    image: "image/cabbage.png",
    prepTime: "10 min",
    cookTime: "0 min",
    servings: "4",
    calories: 150,
    difficulty: "Easy",
    diet: ["Vegetarian", "Crispy & Fresh", "Picnic Favorite"],
    ingredients: [
      { name: "Cabbage", qty: "2 cups shredded green cabbage", productId: "Cabbage" },
      { name: "Carrot", qty: "1 large grated", productId: "Carrot" },
      { name: "Curd Dahi", qty: "1/2 cup hung curd/mayo base", productId: "Curd Dahi" },
      { name: "Lemon", qty: "1 tbsp fresh juice", productId: "Lemon" }
    ],
    steps: [
      "Finely shred fresh crisp cabbage and grate sweet farm carrots into long threads.",
      "In a small mixing bowl, whisk thick creamy curd, lemon juice, 1 tsp apple cider vinegar, a pinch of sugar, and black pepper.",
      "Pour creamy dressing over shredded vegetables and toss until every shred is coated.",
      "Cover and chill for 20 minutes before serving as a crunchy burger side or refreshing salad."
    ],
    tip: "Toss the shredded cabbage with a pinch of salt 10 minutes prior, squeeze out moisture, and then dress for maximum crunch."
  },
  {
    id: "crispy-garlic-butter-mushrooms",
    title: "Sizzling Herb Garlic Butter Mushrooms",
    category: "breakfast",
    emoji: "🍄",
    image: "image/mushroom.png",
    prepTime: "5 min",
    cookTime: "10 min",
    servings: "2",
    calories: 190,
    difficulty: "Easy",
    diet: ["Vegetarian", "Keto", "High Umami"],
    ingredients: [
      { name: "Button Mushroom", qty: "250g cleaned & halved", productId: "Button Mushroom" },
      { name: "Garlic", qty: "6 cloves minced", productId: "Garlic" },
      { name: "Butter", qty: "2.5 tbsp", productId: "Butter" },
      { name: "Coriander Leaves", qty: "2 tbsp finely chopped", productId: "Coriander Leaves" }
    ],
    steps: [
      "Wipe button mushrooms clean with a damp towel (avoid soaking in water) and slice in halves.",
      "Heat a wide cast iron skillet over high heat with 1 tbsp olive oil and 1 tbsp butter.",
      "Place mushrooms in a single layer without crowding the pan. Let sear undisturbed for 3-4 minutes until caramel golden.",
      "Toss mushrooms and add remaining butter and minced garlic. Sauté for 2 minutes until aromatic.",
      "Season with cracked black pepper, sea salt, and finish with fresh chopped herbs.",
      "Serve piping hot with crusty toasted artisan bread."
    ],
    tip: "Do not salt mushrooms until they have browned; salting too early draws out water and causes them to steam instead of sear."
  },
  {
    id: "summer-watermelon-mint-cooler",
    title: "Hydrating Watermelon Mint Sparkler",
    category: "smoothie",
    emoji: "🍉",
    image: "image/beetroot.png",
    prepTime: "5 min",
    cookTime: "0 min",
    servings: "3",
    calories: 95,
    difficulty: "Easy",
    diet: ["Vegan", "Hydration", "Low Calorie"],
    ingredients: [
      { name: "Watermelon", qty: "4 cups seedless cold cubes", productId: "Watermelon" },
      { name: "Mint Leaves", qty: "12 fresh leaves", productId: "Mint Leaves" },
      { name: "Ginger", qty: "1/4 inch sliver", productId: "Ginger" },
      { name: "Lemon", qty: "1 freshly squeezed", productId: "Lemon" }
    ],
    steps: [
      "Chop sweet ripe watermelon into cubes, removing any seeds.",
      "Place watermelon cubes, fresh mint leaves, sliver of ginger, and lemon juice into blender.",
      "Blend on pulse mode for 30 seconds until completely liquid.",
      "Optionally strain through coarse mesh for a sparkling crystal juice or serve unstrained for full natural fiber.",
      "Pour into tall glasses over crushed ice; top with a fresh sprig of mint."
    ],
    tip: "Add a pinch of black salt (kala namak) for a classic Indian street-side refreshing twist."
  },
  {
    id: "spiced-banana-bread-pudding",
    title: "Warm Spiced Banana Bread Pudding",
    category: "dessert",
    emoji: "🍌",
    image: "image/banana.png",
    prepTime: "15 min",
    cookTime: "25 min",
    servings: "4",
    calories: 290,
    difficulty: "Medium",
    diet: ["Vegetarian", "Warm Dessert", "Zero Waste"],
    ingredients: [
      { name: "Banana", qty: "3 ripe mashed", productId: "Banana" },
      { name: "Amul Milk", qty: "1.5 cups whole milk", productId: "Amul Milk" },
      { name: "Butter", qty: "2 tbsp melted", productId: "Butter" }
    ],
    steps: [
      "Tear day-old bread or rusks into bite-sized pieces and place in a buttered baking dish.",
      "In a bowl, whisk whole milk, mashed ripe bananas, melted butter, brown sugar, and ground cinnamon.",
      "Pour custard mixture evenly over bread pieces; press gently so bread absorbs all the rich liquid.",
      "Let rest for 10 minutes, then bake at 180°C for 25 minutes until golden and puffed.",
      "Serve warm with a scoop of vanilla ice cream or a drizzle of honey."
    ],
    tip: "Overripe bananas with brown speckles have the highest natural sugar and richest aroma for puddings."
  },
  {
    id: "cucumber-raita-cooling",
    title: "Refreshing Farm Cucumber Mint Raita",
    category: "breakfast",
    emoji: "🥒",
    image: "image/cucumber.png",
    prepTime: "5 min",
    cookTime: "0 min",
    servings: "4",
    calories: 75,
    difficulty: "Easy",
    diet: ["Vegetarian", "Probiotic", "Cooling Side"],
    ingredients: [
      { name: "Cucumber", qty: "2 crisp grated", productId: "Cucumber" },
      { name: "Curd Dahi", qty: "2 cups fresh chilled", productId: "Curd Dahi" },
      { name: "Mint Leaves", qty: "1 tbsp finely minced", productId: "Mint Leaves" },
      { name: "Green Chillies", qty: "1/2 minced finely", productId: "Green Chillies" }
    ],
    steps: [
      "Grate fresh cucumbers with skin on for vibrant color and nutrients; lightly squeeze excess water.",
      "Whisk chilled fresh curd in a bowl until smooth and lump-free.",
      "Stir in grated cucumber, minced mint, green chilli, roasted cumin powder, and black salt.",
      "Refrigerate for 15 minutes to allow flavors to mingle.",
      "Garnish with a dusting of red chilli powder and fresh mint leaves before serving alongside spicy curries."
    ],
    tip: "Never discard the squeezed cucumber water—drink it as a refreshing potassium-rich tonic!"
  },
  {
    id: "creamy-pomegranate-fruit-chaat",
    title: "Royal Pomegranate & Seasonal Fruit Chaat",
    category: "dessert",
    emoji: "🍇",
    image: "image/grapes.png",
    prepTime: "10 min",
    cookTime: "0 min",
    servings: "3",
    calories: 130,
    difficulty: "Easy",
    diet: ["Vegan", "Antioxidant Superfood", "Raw Healthy"],
    ingredients: [
      { name: "Pomegranate", qty: "1 cup ruby arils", productId: "Pomegranate" },
      { name: "Grapes", qty: "1 cup halved", productId: "Grapes" },
      { name: "Banana", qty: "1 sliced", productId: "Banana" },
      { name: "Fresh Kiwi", qty: "1 diced", productId: "Fresh Kiwi" },
      { name: "Lemon", qty: "1 tbsp juice", productId: "Lemon" }
    ],
    steps: [
      "Extract ruby-red pomegranate arils and slice grapes in halves.",
      "Peel and dice fresh bananas and kiwis into bite-sized morsels.",
      "In a crystal serving bowl, combine all prepared fruits.",
      "Sprinkle chaat masala, roasted cumin, a touch of black pepper, and fresh lemon juice.",
      "Toss gently and serve chilled as an energizing, guilt-free dessert or afternoon snack."
    ],
    tip: "Pomegranate arils provide powerful polyphenols that support heart health and cellular vitality."
  }
];

// Keep recipe imagery tied to the finished dish or its closest available
// ingredient asset. This prevents unrelated product photos from appearing in
// recipe cards when a recipe does not yet have a dedicated dish photo.
const RECIPE_IMAGE_OVERRIDES = {
  "mango-lassi": "image/lassi.png",
  "avocado-toast": "image/avocado-toast.png",
  "strawberry-shake": "image/strawberry-shake.png",
  "gulab-jamun-special": "image/IceCream-Dessert.png",
  "jaljeera-mocktail": "image/jaljeera-mocktail.png",
  "rasgulla-delight": "image/rasgulla-delight.png",
  "rasmalai-cream": "image/rasmalai-cream.png",
  "brownie-sundae": "image/brownie-sundae.png",
  "badam-milk": "image/badam-milk.png",
  "coconut-barfi": "image/coconut-barfi.png",
  "masala-chaas": "image/masala-chaas.png",
  "choco-lava-cake": "image/choco-lava-cake.png",
  "rose-falooda": "image/rose-falooda.png",
  "paneer-butter-masala": "https://images.unsplash.com/photo-1631452180519-c014fe946bc7?w=600&auto=format&fit=crop&q=80",
  "dal-tadka-aromatic": "https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=600&auto=format&fit=crop&q=80",
  "green-detox-smoothie": "https://images.unsplash.com/photo-1610970881699-44a5587cabec?w=600&auto=format&fit=crop&q=80",
  "blueberry-banana-oat-smoothie": "https://images.unsplash.com/photo-1553530666-ba11a7da3888?w=600&auto=format&fit=crop&q=80",
  "mediterranean-avocado-salad": "https://images.unsplash.com/photo-1540420773420-3366772f4999?w=600&auto=format&fit=crop&q=80",
  "golden-turmeric-ginger-latte": "https://images.unsplash.com/photo-1576092768241-dec231879fc3?w=600&auto=format&fit=crop&q=80",
  "vegetable-hakka-noodles": "https://images.unsplash.com/photo-1585032226651-759b368d7246?w=600&auto=format&fit=crop&q=80",
  "sweet-corn-vegetable-soup": "https://images.unsplash.com/photo-1547592166-23ac45744acd?w=600&auto=format&fit=crop&q=80",
  "royal-shrikhand-kesar-pista": "https://images.unsplash.com/photo-1589301760014-d929f3979dbc?w=600&auto=format&fit=crop&q=80",
  "classic-creamy-coleslaw": "https://images.unsplash.com/photo-1625944230945-1b7dd3b949ab?w=600&auto=format&fit=crop&q=80",
  "crispy-garlic-butter-mushrooms": "https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=600&auto=format&fit=crop&q=80",
  "summer-watermelon-mint-cooler": "https://images.unsplash.com/photo-1589733955941-5eeaf752f6dd?w=600&auto=format&fit=crop&q=80",
  "spiced-banana-bread-pudding": "https://images.unsplash.com/photo-1586040140378-b5634cb4c8fc?w=600&auto=format&fit=crop&q=80",
  "cucumber-raita-cooling": "https://images.unsplash.com/photo-1596797038530-2c107229654b?w=600&auto=format&fit=crop&q=80",
  "creamy-pomegranate-fruit-chaat": "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=600&auto=format&fit=crop&q=80"
};

function getRecipeFallbackImage(title) {
  const query = encodeURIComponent((title || "delicious cooked food").replace(/[^a-zA-Z0-9 ]/g, ""));
  return `https://images.unsplash.com/photo-1498837167922-ddd27525d352?w=600&auto=format&fit=crop&q=80`;
}

RECIPES.forEach(recipe => {
  if (RECIPE_IMAGE_OVERRIDES[recipe.id]) {
    recipe.image = RECIPE_IMAGE_OVERRIDES[recipe.id];
  }
});

/* ─────────────────────────────────────────────────────────────
   FUNCTIONS & INTERACTIVE ENGINE
   ───────────────────────────────────────────────────────────── */

let currentRecipeCategory = "all";
let recipeDisplayLimit = 12;

function renderRecipeHub() {
  const container = document.getElementById("recipe-container");
  if (!container) return;

  const searchInput = document.getElementById("recipeSearchInput");
  const query = searchInput ? searchInput.value.trim().toLowerCase() : "";

  const filtered = RECIPES.filter((recipe) => {
    const matchesCat = currentRecipeCategory === "all" || recipe.category === currentRecipeCategory;
    const matchesQuery = !query || recipe.title.toLowerCase().includes(query) || recipe.diet.some(d => d.toLowerCase().includes(query));
    return matchesCat && matchesQuery;
  });

  if (!filtered.length) {
    container.innerHTML = `
      <div class="col-12 text-center py-5">
        <i class="fa-solid fa-utensils fa-3x text-muted mb-3"></i>
        <h4 class="text-muted">No recipes found</h4>
        <p class="text-muted">Try searching for something else like 'Mango', 'Paneer', or 'Keto'.</p>
      </div>`;
    return;
  }

  const totalCount = filtered.length;
  const itemsToRender = filtered.slice(0, recipeDisplayLimit);

  container.innerHTML = itemsToRender.map((recipe) => `
    <div class="col-lg-4 col-md-6 col-12">
      <div class="recipe-card h-100 shadow-sm border-0 rounded-4 overflow-hidden bg-white">
        <div class="recipe-img-box position-relative">
          <img src="${recipe.image}" alt="${recipe.title} finished dish" class="w-100 object-fit-cover" style="height: 200px;" loading="lazy" onerror="this.onerror=null; this.src='${getRecipeFallbackImage(recipe.title)}';">
          <span class="recipe-emoji-badge position-absolute top-0 start-0 m-3 fs-3 bg-white bg-opacity-75 rounded-circle px-2 py-1 shadow-sm">${recipe.emoji}</span>
          <span class="recipe-time-badge position-absolute bottom-0 end-0 m-3 bg-dark text-white rounded-pill px-3 py-1 text-sm"><i class="fa-regular fa-clock me-1"></i>${recipe.prepTime}</span>
        </div>
        <div class="recipe-body p-4 d-flex flex-column justify-content-between">
          <div>
            <div class="d-flex gap-1 mb-2 flex-wrap">
              ${recipe.diet.map(d => `<span class="badge bg-success-subtle text-success border border-success-subtle rounded-pill">${d}</span>`).join("")}
            </div>
            <h4 class="fw-bold text-dark mb-2">${recipe.title}</h4>
            <p class="text-muted small mb-3"><i class="fa-solid fa-fire me-1 text-danger"></i>${recipe.calories} Cal | <i class="fa-solid fa-user me-1 text-primary"></i>${recipe.servings} Servings</p>
          </div>
          <div class="d-flex gap-2 mt-2">
            <button class="btn btn-outline-success w-100 rounded-pill" onclick="openRecipeModal('${recipe.id}')">
              <i class="fa-solid fa-book-open me-1"></i> View Recipe
            </button>
            <button class="btn btn-success w-100 rounded-pill" onclick="addRecipeIngredientsToCart('${recipe.id}')" title="Add all ingredients to cart">
              <i class="fa-solid fa-cart-plus me-1"></i> Add Ingredients
            </button>
          </div>
        </div>
      </div>
    </div>
  `).join("");

  if (totalCount > recipeDisplayLimit) {
    container.insertAdjacentHTML("beforeend", `
      <div class="col-12 text-center mt-4">
        <button class="btn btn-outline-success btn-lg px-5 rounded-pill shadow-sm fw-bold" onclick="showMoreRecipes()">
          <i class="fa-solid fa-utensils me-2"></i> Load More Recipes (${totalCount - recipeDisplayLimit} remaining)
        </button>
      </div>
    `);
  }
}

function showMoreRecipes() {
  recipeDisplayLimit += 12;
  renderRecipeHub();
}

function filterRecipeCat(cat) {
  currentRecipeCategory = cat;
  recipeDisplayLimit = 12;
  document.querySelectorAll(".recipe-cat-btn").forEach(btn => {
    btn.classList.toggle("active", btn.dataset.category === cat);
  });
  renderRecipeHub();
}

function openRecipeModal(recipeId) {
  const recipe = RECIPES.find(r => r.id === recipeId);
  if (!recipe) return;

  let modalEl = document.getElementById("recipeDetailModal");
  if (!modalEl) {
    modalEl = document.createElement("div");
    modalEl.id = "recipeDetailModal";
    modalEl.className = "modal fade";
    modalEl.tabIndex = -1;
    document.body.appendChild(modalEl);
  }

  modalEl.innerHTML = `
    <div class="modal-dialog modal-lg modal-dialog-centered modal-dialog-scrollable">
      <div class="modal-content rounded-4 border-0 shadow-lg">
        <div class="modal-header border-0 pb-0">
          <div class="d-flex align-items-center gap-2">
            <span class="fs-2">${recipe.emoji}</span>
            <div>
              <h3 class="modal-title fw-bold">${recipe.title}</h3>
              <div class="d-flex gap-2">
                ${recipe.diet.map(d => `<span class="badge bg-success-subtle text-success">${d}</span>`).join("")}
              </div>
            </div>
          </div>
          <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
        </div>
        <div class="modal-body p-4">
          <div class="row g-4">
            <div class="col-md-5">
              <img src="${recipe.image}" alt="${recipe.title} finished dish" class="img-fluid rounded-4 shadow-sm w-100" style="max-height: 250px; object-fit: cover;" loading="lazy" onerror="this.onerror=null; this.src='${getRecipeFallbackImage(recipe.title)}';">
              <div class="p-3 bg-light rounded-4 mt-3 text-center">
                <div class="row text-muted small">
                  <div class="col-4 border-end"><strong>Prep</strong><br>${recipe.prepTime}</div>
                  <div class="col-4 border-end"><strong>Cook</strong><br>${recipe.cookTime}</div>
                  <div class="col-4"><strong>Calories</strong><br>${recipe.calories} Cal</div>
                </div>
              </div>
            </div>
            <div class="col-md-7">
              <h5 class="fw-bold text-success mb-3"><i class="fa-solid fa-basket-shopping me-2"></i>Ingredients Needed</h5>
              <ul class="list-group list-group-flush mb-3">
                ${recipe.ingredients.map(ing => `
                  <li class="list-group-item d-flex justify-content-between align-items-center bg-transparent py-2">
                    <span><i class="fa-solid fa-circle-dot me-2 text-success small"></i>${ing.name}</span>
                    <span class="badge bg-light text-dark border">${ing.qty}</span>
                  </li>
                `).join("")}
              </ul>
              <button class="btn btn-success w-100 rounded-pill py-2 fw-bold" onclick="addRecipeIngredientsToCart('${recipe.id}')">
                <i class="fa-solid fa-cart-plus me-2"></i> Add All ${recipe.ingredients.length} Ingredients to FreshMart Cart
              </button>
            </div>
          </div>
          <hr class="my-4">
          <h5 class="fw-bold text-primary mb-3"><i class="fa-solid fa-list-check me-2"></i>Step-by-Step Instructions</h5>
          <ol class="list-group list-group-numbered mb-4">
            ${recipe.steps.map(step => `<li class="list-group-item bg-transparent border-0 py-2 fs-6">${step}</li>`).join("")}
          </ol>
          ${recipe.tip ? `
            <div class="alert alert-warning border-0 rounded-3 d-flex align-items-center gap-3">
              <i class="fa-solid fa-lightbulb fs-3 text-warning"></i>
              <div><strong>Chef Tip:</strong> ${recipe.tip}</div>
            </div>` : ""}
        </div>
      </div>
    </div>`;

  const bsModal = new bootstrap.Modal(modalEl);
  bsModal.show();
}

function addRecipeIngredientsToCart(recipeId) {
  const recipe = RECIPES.find(r => r.id === recipeId);
  if (!recipe) return;

  let addedCount = 0;
  recipe.ingredients.forEach(ing => {
    if (typeof addToCart === "function") {
      addToCart(ing.productId || ing.name);
      addedCount++;
    }
  });

  if (typeof showToast === "function") {
    showToast(`🛒 Added all <strong>${addedCount} ingredients</strong> for ${recipe.title} to your cart!`, "success");
  } else {
    alert(`Added ${addedCount} ingredients for ${recipe.title} to your cart!`);
  }
}

/* AI "Cook with Your Cart" finder */
function findRecipesByCart() {
  const cartData = JSON.parse(localStorage.getItem("freshmartCart") || "[]");
  if (!cartData.length) {
    alert("Your cart is empty! Add items like spinach, mango, eggs, paneer, or berries to find matching recipes.");
    return;
  }

  const cartItemNames = cartData.map(item => item.name.toLowerCase());
  
  const matched = RECIPES.map(recipe => {
    const matchCount = recipe.ingredients.filter(ing => 
      cartItemNames.some(cartName => cartName.includes(ing.name.toLowerCase()) || ing.name.toLowerCase().includes(cartName))
    ).length;
    return { recipe, matchCount };
  }).filter(m => m.matchCount > 0)
    .sort((a, b) => b.matchCount - a.matchCount);

  if (!matched.length) {
    alert("No exact recipe match found for your current cart items. Check out all 50+ recipes below!");
    return;
  }

  const container = document.getElementById("recipe-container");
  if (container) {
    container.scrollIntoView({ behavior: "smooth" });
  }
  
  alert(`✨ AI Recipe Generator found ${matched.length} recipes matching your cart ingredients!`);
}

let recipeSearchTimer = null;
function handleRecipeSearch() {
  clearTimeout(recipeSearchTimer);
  recipeSearchTimer = setTimeout(() => {
    recipeDisplayLimit = 12;
    renderRecipeHub();
  }, 150);
}

let recipeHubInitialized = false;
function initRecipeHub() {
  if (recipeHubInitialized) return;
  recipeHubInitialized = true;
  renderRecipeHub();
  const searchInput = document.getElementById("recipeSearchInput");
  if (searchInput) {
    searchInput.addEventListener("input", handleRecipeSearch);
  }
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initRecipeHub);
} else {
  initRecipeHub();
}
