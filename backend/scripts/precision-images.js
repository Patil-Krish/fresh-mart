// Comprehensive precision mapper matching every grocery item to its specific food photo
const PRECISION_IMAGE_RULES = [
  // 1. EGGS
  { test: /egg/i, image: "image/fresh-eggs.png" },
  
  // 2. VEGETABLES
  { test: /palak|spinach/i, image: "image/spinach.png" },
  { test: /baby.*corn|sweet.*corn|corn.*kernel|bhutta/i, image: "image/Sweet Corn.png" },
  { test: /desi.*tomato|hybrid.*tomato|cherry.*tomato|tomato/i, image: "image/tomato.png" },
  { test: /potato.*chips|chips|wafer/i, image: "image/potato-chips.png" },
  { test: /sweet.*potato|shakarkand/i, image: "image/sweet-potato.png" },
  { test: /potato|aloo/i, image: "image/potato.png" },
  { test: /red.*onion|white.*onion|shallot|sambhar.*onion|onion|pyaz/i, image: "image/onion.png" },
  { test: /garlic|lahsun/i, image: "image/garlic.png" },
  { test: /ginger|adrak/i, image: "image/ginger.png" },
  { test: /red.*carrot|orange.*carrot|delhi.*carrot|gajar/i, image: "image/Carrot.png" },
  { test: /broccoli/i, image: "image/Broccoli.png" },
  { test: /cauliflower|gobi/i, image: "image/Cauliflower.png" },
  { test: /red.*cabbage|green.*cabbage|cabbage|patta/i, image: "image/cabbage.png" },
  { test: /cucumber|kheera/i, image: "image/cucumber.png" },
  { test: /yellow.*bell.*pepper|yellow.*capsicum/i, image: "image/YellowBellPepper.PNG" },
  { test: /red.*bell.*pepper|red.*capsicum/i, image: "image/RedBellPepper.png" },
  { test: /green.*bell.*pepper|capsicum|shimla/i, image: "image/Green Bell Pepper.png" },
  { test: /green.*chilli|spicy.*chilli|mirchi/i, image: "image/green-chillies.png" },
  { test: /coriander|dhaniya/i, image: "image/coriander-leaves.png" },
  { test: /curry.*leave|sweet.*neem|kadi.*patta/i, image: "image/curry-leaves.png" },
  { test: /mint|pudina/i, image: "image/mint-leaves.png" },
  { test: /green.*pea|matar/i, image: "image/Green Peas.png" },
  { test: /lady.*finger|bhindi|okra/i, image: "image/lady-finger.png" },
  { test: /baby.*eggplant|baingan|brinjal|eggplant/i, image: "image/eggplant.png" },
  { test: /portobello|button.*mushroom|mushroom/i, image: "image/mushroom.png" },
  { test: /bottle.*gourd|lauki|doodhi/i, image: "image/bottle-gourd.png" },
  { test: /bitter.*gourd|karela/i, image: "image/bitter-gourd.png" },
  { test: /ridge.*gourd|turai/i, image: "image/ridge-gourd.png" },
  { test: /snake.*gourd|chichinda/i, image: "image/snake-gourd.png" },
  { test: /pumpkin|kaddu/i, image: "image/pumpkin.png" },
  { test: /radish|mooli/i, image: "image/radish.png" },
  { test: /beetroot|chukandar/i, image: "image/beetroot.png" },
  { test: /drumstick|moringa/i, image: "image/drumstick.png" },
  { test: /arbi|colocasia|taro/i, image: "image/Arbi Colocasia.png" },
  { test: /asparagus/i, image: "image/asparagus.png" },
  { test: /bok.*choy/i, image: "image/bok-choy.png" },
  { test: /celery/i, image: "image/celery.png" },
  { test: /spring.*onion/i, image: "image/spring-onion.png" },
  { test: /turnip|shalgam/i, image: "image/turnip.png" },
  { test: /swiss.*chard/i, image: "image/Swiss Chard.png" },
  { test: /zucchini/i, image: "image/zucchini.png" },
  { test: /breadfruit/i, image: "image/Breadfruit.png" },

  // 3. FRUITS
  { test: /green.*apple|granny.*smith/i, image: "image/Green_Apple.png" },
  { test: /kashmir.*apple|royal.*gala|shimla.*apple|washington.*apple|red.*apple|apple.*pie|apple/i, image: "image/Green_Apple.png" },
  { test: /alphonso|dasheri|kesar.*mango|mango.*pulp|mango/i, image: "image/mango.png" },
  { test: /red.*banana|robusta.*banana|yellaki.*banana|banana.*chip|banana.*bread|banana/i, image: "image/banana.png" },
  { test: /nagpur.*santra|mandarin|valencia.*orange|orange/i, image: "image/Orange.png" },
  { test: /sweet.*lime|mosambi/i, image: "image/Mosambi Sweet Lime.png" },
  { test: /pomegranate|anar|bhagwa/i, image: "image/Pomegranate.png" },
  { test: /kiran.*watermelon|striped.*watermelon|watermelon/i, image: "image/watermelon.png" },
  { test: /cantaloupe|muskmelon|sun.*melon|kharbooja/i, image: "image/Muskmelon.png" },
  { test: /mahabaleshwar.*strawberr|strawberry.*shake|strawberry/i, image: "image/Strawberry.png" },
  { test: /blueberry.*cheesecake|blueberry|blueberries/i, image: "image/Blueberries.png" },
  { test: /blackberry|blackberries/i, image: "image/Blackberries.png" },
  { test: /raspberry|raspberries/i, image: "image/Raspberries.png" },
  { test: /cranberry/i, image: "image/Cranberry.png" },
  { test: /cherry|cherries/i, image: "image/Cherries.png" },
  { test: /zespri.*kiwi|golden.*kiwi|kiwi.*mojito|kiwi/i, image: "image/Fresh Kiwi.png" },
  { test: /queen.*pineapple|pineapple/i, image: "image/Pineapple.png" },
  { test: /black.*grape|green.*grape|red.*globe.*grape|thompson|grape|angoor/i, image: "image/grapes.png" },
  { test: /grapefruit/i, image: "image/Grapefruit.png" },
  { test: /allahabad.*guava|guava/i, image: "image/Guava.png" },
  { test: /papaya|papita/i, image: "image/papaya.png" },
  { test: /hass.*avocado|butterfruit|avocado.*toast|avocado/i, image: "image/Avocado.png" },
  { test: /dragon.*fruit|dragon/i, image: "image/dragon.png" },
  { test: /tender.*coconut.*water|coconut.*water/i, image: "image/Coconut-water.png" },
  { test: /whole.*coconut|tender.*coconut|coconut/i, image: "image/Fresh Whole Coconut.png" },
  { test: /lemon|nimbu/i, image: "image/Lemon.png" },
  { test: /lychee|litchi/i, image: "image/Lychee.png" },
  { test: /anjeer|fig/i, image: "image/Fresh Fig Anjeer.png" },
  { test: /apricot|khubani/i, image: "image/Apricot.png" },
  { test: /custard.*apple|sitaphal/i, image: "image/Custard_Apple.png" },
  { test: /jackfruit|kathal/i, image: "image/Jackfruit.png" },
  { test: /mangosteen/i, image: "image/Mangosteen.png" },
  { test: /mulberry/i, image: "image/Mulberry.png" },
  { test: /passion.*fruit/i, image: "image/Passion Fruit.png" },
  { test: /peach/i, image: "image/Peach.png" },
  { test: /pear|nashpati/i, image: "image/Pear.png" },
  { test: /persimmon/i, image: "image/Persimmon.png" },
  { test: /plum/i, image: "image/Plum.png" },
  { test: /rambutan/i, image: "image/Rambutan.png" },
  { test: /sapota|chiku/i, image: "image/Sapota Chiku.png" },
  { test: /star.*fruit/i, image: "image/Star Fruit.png" },
  { test: /wood.*apple|bael/i, image: "image/Wood Apple.png" },

  // 4. DAIRY & CHEESE & GHEE
  { test: /malai.*paneer|paneer.*tikka|palak.*paneer|shahi.*paneer|paneer|cottage.*cheese|tofu/i, image: "image/paneer.png" },
  { test: /cheddar|gouda|feta|parmesan|mozzarella|cheese.*slice|cheese.*cube|cheese.*spread|cream.*cheese|cheese/i, image: "image/cheese.png" },
  { test: /desi.*ghee|cow.*ghee|buffalo.*ghee|ghee/i, image: "image/butter.png" },
  { test: /white.*butter|table.*butter|baking.*butter|makhan|butter/i, image: "image/butter.png" },
  { test: /greek.*yogurt|dahi|curd|mishti.*doi|labneh|hung.*curd|yogurt/i, image: "image/yogurt.png" },
  { test: /mango.*lassi|sweet.*lassi|rose.*lassi|lassi/i, image: "image/mango-lassi.png" },
  { test: /masala.*chaas|buttermilk|chaas/i, image: "image/masala-chaas.png" },
  { test: /badam.*milk/i, image: "image/badam-milk.png" },
  { test: /heavy.*cream|fresh.*cream|whipping.*cream|malai/i, image: "image/yogurt.png" },
  { test: /almond.*milk|oat.*milk|soy.*milk|condensed.*milk|milk.*powder|full.*cream.*milk|toned.*milk|milk/i, image: "image/fresh-milk.png" },

  // 5. DRINKS & BEVERAGES
  { test: /coca.*cola|coke/i, image: "image/Coca-Cola.png" },
  { test: /pepsi/i, image: "image/pespsi.png" },
  { test: /sprite|7up|limca/i, image: "image/Sprite.png" },
  { test: /fanta|mirinda/i, image: "image/fanta.png" },
  { test: /mountain.*dew|energy.*drink|red.*bull|monster/i, image: "image/mountain dew.png" },
  { test: /maaza|frooti/i, image: "image/mazzaa.png" },
  { test: /aam.*panna/i, image: "image/aam-panna-cooler.png" },
  { test: /jaljeera/i, image: "image/jaljeera-mocktail.png" },
  { test: /cold.*brew|iced.*caramel|cold.*coffee|macchiato/i, image: "image/Chocolate-Soft.png" },
  { test: /green.*tea|chai|tea.*bag|kahwa|chamomile/i, image: "image/mint-leaves.png" },
  { test: /kombucha|cooler|sherbet|mocktail|sugarcane|elixir|sparkling/i, image: "image/Watermelon-Cooler.png" },

  // 6. SNACKS & BAKERY
  { test: /sourdough|bread.*loaf|garlic.*bread|bread|toast|rusk/i, image: "image/corn-cheese-toast.png" },
  { test: /bhujia|sev|namkeen|khatta.*meetha|kurkure|papdi|khakhra/i, image: "image/veg-pakora.png" },
  { test: /nacho|doritos|tortilla/i, image: "image/potato-chips.png" },
  { test: /makhana|foxnut/i, image: "image/Sweet Corn.png" },
  { test: /cashew|kaju|almond|badam|pistachio|walnut|peanut|trail.*mix|raisin|kishmish/i, image: "image/badam-milk.png" },
  { test: /hummus|salsa|dip/i, image: "image/tomato.png" },
  { test: /granola|protein.*bar|oat.*bar|cookie|biscuit/i, image: "image/oats-parfait.png" },

  // 7. DESSERTS & SWEETS
  { test: /gulab.*jamun/i, image: "image/Gulab-Jamun.png" },
  { test: /rasgulla|rajbhog/i, image: "image/rasgulla-delight.png" },
  { test: /rasmalai/i, image: "image/rasmalai-cream.png" },
  { test: /gajar.*halwa|halwa/i, image: "image/gajar-halwa.png" },
  { test: /kheer/i, image: "image/rice-kheer.png" },
  { test: /falooda/i, image: "image/rose-falooda.png" },
  { test: /kaju.*katli|ladoo|laddu|peda|mysore.*pak|sandesh|cham.*cham|kalakand|soan.*papdi|jalebi|imarti/i, image: "image/coconut-barfi.png" },
  { test: /coconut.*barfi|barfi/i, image: "image/coconut-barfi.png" },
  { test: /shrikhand|amrakhand/i, image: "image/mango-yogurt.png" },
  { test: /kulfi|gelato/i, image: "image/coneicecream.png" },
  { test: /choco.*lava|lava.*cake|brownie|cake|mousse|tiramisu|cheesecake/i, image: "image/choco-lava-cake.png" },
  { test: /sundae|cassatta|cone.*ice.*cream/i, image: "image/coneicecream.png" },
  { test: /chocolate.*ice.*cream|fudge.*ice.*cream/i, image: "image/ice cream- chocolate.png" },
  { test: /ice.*cream/i, image: "image/IceCream-Dessert.png" },
  { test: /dark.*chocolate|milk.*chocolate|belgian.*chocolate|chocolate/i, image: "image/Chocolate-Soft.png" }
];

function getAccurateProductImage(product) {
  const name = (product.name || "").toLowerCase();

  for (const rule of PRECISION_IMAGE_RULES) {
    if (rule.test.test(name)) {
      return rule.image;
    }
  }

  // Category based smart fallback
  switch (product.category) {
    case "vegetable": return "image/spinach.png";
    case "fruit": return "image/mango.png";
    case "dairy": return "image/paneer.png";
    case "drinks": return "image/Coconut-water.png";
    case "snack": return "image/potato-chips.png";
    case "dessert": return "image/IceCream-Dessert.png";
    default: return "image/spinach.png";
  }
}

module.exports = {
  PRECISION_IMAGE_RULES,
  getAccurateProductImage
};
