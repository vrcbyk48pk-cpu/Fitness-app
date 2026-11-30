// Picks a food icon (Microsoft Fluent Emoji, MIT licence) for a food, from its name,
// its Open Food Facts categories or its NEVO food group.
// This file runs at build time (vite.config.ts gives every NEVO food its icon) and in the app,
// so it uses no browser features and imports nothing.
//
// The icons are in public/food-icons: 3d/<key>.webp (most themes) and flat/<key>.svg (Pixel arcade).

// Every bundled icon. A test checks that each one exists in both styles.
export const FOOD_ICONS = [
  'avocado', 'baby_bottle', 'bacon', 'bagel', 'baguette_bread', 'banana', 'beans', 'beer_mug', 'bell_pepper',
  'beverage_box', 'blueberries', 'bottle_with_popping_cork', 'bowl_with_spoon', 'bread', 'broccoli', 'burrito', 'butter',
  'candy', 'canned_food', 'carrot', 'cheese_wedge', 'cherries', 'chestnut', 'chocolate_bar', 'cocktail_glass',
  'coconut', 'cookie', 'cooked_rice', 'cooking', 'crab', 'croissant', 'cucumber', 'cup_with_straw', 'cupcake',
  'curry_rice', 'custard', 'cut_of_meat', 'doughnut', 'droplet', 'dumpling', 'ear_of_corn', 'egg', 'eggplant',
  'falafel', 'fish', 'flatbread', 'fork_and_knife_with_plate', 'french_fries', 'fried_shrimp', 'garlic',
  'glass_of_milk', 'grapes', 'green_apple', 'green_salad', 'hamburger', 'herb', 'honey_pot', 'hot_beverage',
  'hot_dog', 'hot_pepper', 'ice_cream', 'jar', 'kiwi_fruit', 'leafy_green', 'lemon', 'lobster', 'lollipop',
  'mango', 'meat_on_bone', 'melon', 'mushroom', 'olive', 'onion', 'oyster', 'pancakes', 'pea_pod', 'peach',
  'peanuts', 'pear', 'pie', 'pill', 'pineapple', 'pizza', 'popcorn', 'pot_of_food', 'potato', 'poultry_leg',
  'pretzel', 'red_apple', 'rice_cracker', 'roasted_sweet_potato', 'salt', 'sandwich', 'shallow_pan_of_food',
  'shortcake', 'shrimp', 'soft_ice_cream', 'spaghetti', 'spoon', 'squid', 'steaming_bowl', 'strawberry',
  'stuffed_flatbread', 'sushi', 'taco', 'tangerine', 'teacup_without_handle', 'tomato', 'tumbler_glass',
  'watermelon', 'waffle', 'wine_glass',
] as const

export type FoodIcon = (typeof FOOD_ICONS)[number]

// The icon when nothing matches.
export const NEUTRAL_ICON: FoodIcon = 'fork_and_knife_with_plate'

// The icon for a meal prep without ingredients.
export const MEAL_PREP_ICON: FoodIcon = 'pot_of_food'

// ---------- Keyword rules ----------
//
// Each rule lists keywords (English and Dutch, lower case, without accents). A keyword can be
// several words ("ice cream"). A word matches the same word, its plural (+s, +es), or, for words of
// 5 letters or more, any word that starts with it ("chocolate" matches "chocolates").
// A trailing * makes a short word match as a start too ("kip*" matches "kipfilet").
//
// Which keyword wins: NEVO names put the main word first ("Cake apple", "Beans French"), so the
// keyword found earliest in the name wins. Keywords starting with ! win over the others wherever
// they are: in "Apple pie" or "Juice orange" the pie and the juice decide, not the fruit.
// When two keywords start at the same word, the rule higher in this list wins, so the more specific
// rules come first.
//
// Words after "w", "wo", "in", "met" ... describe what is added ("Pancake w apple"), so the part
// before them is tried first, and the whole name only when that part has no match.

const RULES: [FoodIcon, string[]][] = [
  // Baby food and supplements
  ['baby_bottle', ['!infant formula', '!toddler formula', '!infant food', 'zuigelingenvoeding', 'opvolgmelk', 'peutermelk']],
  ['pill', ['!preparation ors', 'dextrose', '!sweetener', 'zoetstof', 'vitamin*', 'supplement*', 'tablets']],
  ['cup_with_straw', ['modifast', 'isostar', '!sports drink', '!sports food', '!energy drink', '!protein shake', '!eiwitshake', 'shake']],

  // Dishes
  ['hamburger', ['!hamburger', '!cheeseburger', '!burger', 'hamburgers']],
  ['pizza', ['!pizza', '!pizzas']],
  ['sandwich', ['!sandwich', 'tosti', 'toasted ham', 'club sandwich', 'broodje']],
  ['taco', ['!taco', 'tacos', 'nachos']],
  ['burrito', ['!burrito', 'wrap w', 'wrap met']],
  ['stuffed_flatbread', ['!kebab', '!doner', '!shoarma', '!shawarma', '!gyros', 'durum']],
  ['falafel', ['!falafel', 'croquette*', 'kroket*', 'bitterbal*', 'viandel', 'meatball berenklauw', 'berenklauw']],
  ['sushi', ['!sushi']],
  ['dumpling', ['!spring roll', 'loempia', 'dumpling*', 'manti', 'gyoza', 'bapao', 'bread stuffed bapao', 'ravioli', 'tortellini', 'gnocchi', 'wonton']],
  ['jar', ['!salad dressing', '!salad cream', '!saladedressing']],
  ['green_salad', ['!salad', '!salade', 'gado gado', 'coleslaw', 'rauwkost']],
  ['shallow_pan_of_food', ['!lasagna', '!lasagne', 'paella', 'ovenschotel', 'casserol*', 'gratin', 'moussaka', 'baked chicory', 'cheese fondue']],
  ['pot_of_food', ['!stew', 'stoofpot', 'stamppot', 'hutspot', 'hotchpotch', 'goulash', 'ragout', 'chilli con carne', 'chili con carne', 'hachee', 'ratatouille', 'stoofvlees', 'dish', 'gerecht', 'moksi alesi', 'chop suey', 'turlu', 'pom']],
  ['curry_rice', ['curry', 'dahl', 'dal', 'bobotie', 'babi pangang']],
  ['steaming_bowl', ['!soup', '!soep', 'stock', 'bouillon', 'ramen', 'pho', 'noodle*', 'noedel*', 'bami', 'mie']],
  ['cooking', ['omelet*', 'scrambled', 'roerei', 'uitsmijter', 'fried egg', 'spiegelei', 'foe jung hai']],
  ['fried_shrimp', ['fish fingers', 'vissticks', 'kibbeling', 'lekkerbekje', 'tempura', 'fish cuisine']],

  // Baby bottle, salads and dishes are done; now drinks
  ['candy', ['wine gum*', 'winegum*']],
  ['glass_of_milk', ['!yoghurt drink', '!yogurt drink', '!drinkyoghurt', '!drink soya', '!drink oat', '!drink almond', '!drink coconut', '!rice drink', '!oat drink', '!soy drink', '!soya drink', '!almond drink', '!dairy drink', '!milk based drink', '!milkbased drink', 'milk', 'melk', 'buttermilk', 'karnemelk', 'kefir', 'yakult', 'actimel', 'ayran', 'chocomel', 'fristi', 'breakfast drink', 'drinkontbijt']],
  ['beverage_box', ['capri sun', 'pakje', 'taksi', 'dubbeldrank', 'wicky']],
  ['cup_with_straw', ['!juice', '!sap', '!smoothie', '!milkshake', '!lemonade', '!limonade', '!soft drink', '!softdrink', '!cola', '!soda', '!ice tea', '!iced tea', '!fruit drink', '!fruit juice', '!juice drink', '!drink', 'siroop', 'ranja', 'rivella', 'red bull', 'aquarius']],
  ['hot_beverage', ['!coffee', '!koffie', 'cappuccino', 'latte', 'espresso', 'hot chocolate', 'warme chocolade', 'cocoa drink']],
  ['teacup_without_handle', ['!tea', '!thee', 'herbal tea', 'kruidenthee']],
  ['droplet', ['water', 'mineral water', 'spa', 'bronwater']],
  ['beer_mug', ['!beer', '!bier', 'pils', 'pilsner', 'radler', 'shandy', 'cider', 'ipa', 'stout', 'lager']],
  ['bottle_with_popping_cork', ['champagne', 'prosecco', 'cava', 'sparkling wine', 'mousserende wijn']],
  ['wine_glass', ['wine', 'wijn', 'port', 'sherry', 'madeira', 'muscatel', 'vermouth', 'rose wine']],
  ['cocktail_glass', ['cocktail', 'breezer', 'mojito', 'margarita']],
  ['tumbler_glass', ['whisky', 'whiskey', 'brandy', 'cognac', 'rum', 'vodka', 'gin', 'jenever', 'liqueur', 'likeur', 'berenburg', 'jagermeister', 'campari', 'advocaat', 'irish coffee', 'spirits', 'sterke drank']],

  // Breakfast, bread and grains
  ['baby_bottle', ['infant', 'baby food', 'babyvoeding']],
  ['pancakes', ['!pancake*', '!pannenkoek*', 'poffertjes', 'crepe*', 'french toast', 'wentelteefje*', 'roti surinam pancake']],
  ['waffle', ['waffle*', 'wafel*', 'stroopwafel*', 'wafer*']],
  ['croissant', ['croissant*', 'danish pastry', 'puff pastry', 'bladerdeeg', 'filo pastry', 'vol au vent', 'saucijzenbroodje', 'sausage roll']],
  ['baguette_bread', ['baguette*', 'stokbrood', 'ciabatta', 'breadstick*', 'grissini', 'focaccia']],
  ['bagel', ['bagel*']],
  ['pretzel', ['pretzel*', 'krakeling*', '!cocktail snacks', 'zoutjes', 'nibb it', 'wokkels', 'salty puff pastry']],
  ['flatbread', ['tortilla', 'wrap', 'wraps', 'wrap tortilla', 'pita', 'roti', 'naan', 'chapati', 'turkish bread', 'turks brood']],
  ['rice_cracker', ['!rice cake*', 'rice cracker*', 'rijstwafel*', '!corn cake*', 'maiswafel*', 'prawn cracker*', 'kroepoek', 'cassave crackers', 'japanese rice cracker', 'rempejek', 'rice ball']],
  ['cooked_rice', ['rice', 'rijst', 'risotto', 'nasi', 'couscous', 'bulgur', 'quinoa', 'millet', 'barley', 'gierst', 'gerst']],
  ['bowl_with_spoon', ['breakfast cereal*', 'cereal*', 'muesli', 'granola', 'porridge', 'porrdige', 'pap', 'havermout', 'oat flake*', 'oats', 'oatmeal', 'cornflakes', 'brinta', 'weetabix', 'oat bran', 'bran', 'yoghurt', 'yogurt', 'yoghurts', 'yogurts', 'quark', 'kwark', 'skyr', 'greek yoghurt', 'plant based alternative to yoghurt', 'plant based alternative to fruit vanilla yoghurt']],
  ['spaghetti', ['pasta*', 'spaghetti', 'macaroni', 'penne', 'fusilli', 'tagliatelle', 'carbonara', 'bolognese', 'bolgonese', 'mie']],
  ['bread', ['bread*', 'brood*', 'roll', 'rolls', 'bun', 'buns', 'bolletje*', 'crispbread', 'crispbakes', 'cripsbakes', 'knackebrod', 'beschuit', 'toast', 'croutons', 'stollen', 'brioche', 'matzes', 'flour*', 'meel', 'bloem', 'starch', 'zetmeel', 'semolina', 'griesmeel', 'wheat', 'tarwe', 'rye', 'rogge', 'spelt', 'dough', 'deeg', 'bakery mix', 'bread crumbs', 'paneermeel', 'binding agent*', 'wheat germ', 'flakes', 'buckwheat', 'boekweit', 'tapioca', 'locust bean gum', 'custard powder']],

  // Cakes, biscuits and sweets
  ['cupcake', ['!cupcake*', '!cup cake', '!muffin*', 'madeleine']],
  ['doughnut', ['!doughnut*', '!donut*', 'berliner', 'oliebol*', 'fritter*', 'beignet*', 'tulumba']],
  ['pie', ['!pie', '!pies', '!tart', '!tarts', '!taart*', '!flan', '!strudel', '!quiche', '!turnover', '!vlaai', 'appelflap*', 'baklava', 'tompouce', 'cream slice', 'bokkenpootje', 'flan bottom']],
  ['shortcake', ['!cake', '!cakes', '!cheesecake', '!gateau', '!tiramisu', '!gebak', 'ontbijtkoek', 'peperkoek', 'eierkoek', 'boterkoek', 'spekkoek', 'brownie*', 'sponge', 'fatless sponge', 'banana bread', 'carrot cake', 'oranjekoek', 'cassava cake', 'bojo', '!eclair*', 'soesje*', 'stollen']],
  ['cookie', ['biscuit*', '!cookie*', 'koek', 'koekje*', 'speculaas', 'shortbread', 'cracker*', 'kruidnoten', 'macaroon*', 'sprits', 'kletskop', 'jodekoek', 'taai taai', 'frou frou', 'bastogne', 'amaretti', 'bitterkoekje*', 'galette', 'knoppers', 'teacakes', 'jaffa']],
  ['chocolate_bar', ['!candybar', '!candy bar', '!protein bar', '!eiwitreep', '!energy bar', '!cereal bar', '!muesli bar', '!fruitbar', '!fruit bar', '!granola bar', 'reep', 'chocolate*', 'chocola*', 'cocoa', 'cacao', 'mars', 'snickers', 'twix', 'kitkat', 'bounty', 'milky way', 'maltesers', 'm m s', 'after eight', 'rolo', 'kinder', 'lion', 'hagelslag', 'sprinkles', 'vlokken', 'chocolate flakes']],
  ['ice_cream', ['!ice cream', '!icecream', '!ijs', '!roomijs', '!sorbet', '!gelato', '!ice lolly', '!waterijs', 'magnum', 'festini']],
  ['soft_ice_cream', ['!soft ice', '!softijs', '!frozen yoghurt', '!frozen yogurt']],
  ['custard', ['custard', 'vla', 'pudding', 'blancmange', 'mousse', 'dessert', 'toetje', 'jelly', 'gelatin*', 'creme brulee', 'panna cotta', 'vlaflip', 'kwarktaart']],
  ['honey_pot', ['honey', 'honing', 'syrup', 'stroop', 'maple', 'jam', 'marmalade', 'fruit spread', 'jelly spread', 'apple butter', 'appelstroop', 'keukenstroop']],
  ['lollipop', ['lollipop*', 'lolly', 'lollies', 'ice pop']],
  ['candy', ['sweets', 'snoep', 'candy', 'candies', 'liquorice', 'drop', 'toffee*', 'wine gum*', 'winegum*', 'fruit gum*', 'gum', 'kauwgom', 'marshmallow*', 'nougat', 'fudge', 'caramel', 'karamel', 'marzipan', 'marsepein', 'turkish delight', 'peppermint', 'pepermunt', 'mints', 'mentos', 'dragee', 'fondant', 'comfits', 'muisjes', 'schuimpje*', 'spekkie*', 'meringue', 'chewy', 'chew', 'gummies', 'jelly beans']],
  ['spoon', ['sugar', 'suiker', 'glucose', 'fructose', 'icing', 'poedersuiker', 'basterdsuiker']],

  // Spreads, sauces and seasoning
  ['peanuts', ['!peanut butter', '!pindakaas', 'peanut*', 'pinda*', 'satay sauce']],
  ['cheese_wedge', ['!cheese spread', '!cheesespread', '!smeerkaas', 'cheese*', 'kaas', 'cheddar', 'gouda', 'edam', 'brie', 'camembert', 'mozzarella', 'feta', 'parmesan', 'parmezaan', 'ricotta', 'mascarpone', 'cottage', 'cream cheese', 'roomkaas', 'roquefort', 'gorgonzola', 'stilton', 'emmenthaler', 'emmentaler', 'gruyere', 'boursin', 'halloumi', 'paneer', 'leerdammer', 'old amsterdam', 'kernhem', 'limburger', 'bel paese', 'rambol', 'kiri', 'mon chou', 'paturain', 'bluefort', 'heks n kaas']],
  ['salt', ['salt', 'zout', '!stock cube*', '!stock powder', 'bouillonblokje*', 'seasoning*', 'kruidenmix', 'spice*', 'specerij*', 'pepper black', 'pepper white', 'peper', 'paprika powder', 'paprikapoeder', 'curry powder', 'kerriepoeder', 'chilli powder', 'cinnamon', 'kaneel', 'nutmeg', 'nootmuskaat', 'cumin', 'komijn', 'cloves', 'kruidnagel', 'anise*', 'anijs', 'monosodium glutamate', 've tsin', 'mix seasoning', 'mix spice*', 'mixed spice*', 'mix for marinade', 'gravy instant powder', 'soup instant powder', 'yeast', 'gist', 'boemboe', 'herb paste', 'shrimp paste', 'trassie', 'msg']],
  ['jar', ['!sauce*', '!saus', '!sandwich spread', '!spread', '!dressing', '!mayonnaise', '!mayonaise', '!ketchup', '!gravy', '!pesto', 'jus', 'smeltjus', 'mustard', 'mosterd', 'tapenade', 'chutney', 'piccalil*', 'paste', 'pate', 'pasta spread', 'hummus', 'houmous', 'tahin*', 'aioli', 'tzatziki', 'salsa', 'dip', 'sambal', 'ketjap', 'soy sauce', 'sojasaus', 'miso', 'vinegar', 'azijn', 'yeast extract', 'marmite', 'tamarind', 'filet americain', 'salad cream', 'nut paste', 'almond paste', 'amandelspijs', 'spijs', 'seroendeng', 'atjar']],
  ['herb', ['herb*', 'kruiden', 'parsley', 'peterselie', 'basil', 'basilicum', 'chives', 'bieslook', 'chervil', 'kervel', 'oregano', 'rosemary', 'rozemarijn', 'marjoram', 'mint', 'munt', 'dill', 'dille', 'thyme', 'tijm', 'coriander', 'koriander', 'celery leaves', 'lemon grass', 'citroengras', 'ginger', 'gember', 'horse radish', 'mierikswortel']],

  // Fats
  ['olive', ['!olive oil', 'olive*', 'olijf*', 'oil', 'olie', 'oils']],
  ['butter', ['butter', 'boter', 'margarine*', 'halvarine', 'low fat spread', 'low fat spead', 'lard', 'reuzel', 'ghee', 'frying fat', 'cooking fat', 'fat', 'vet', 'frituurvet', 'bak en braad', 'blue band', 'becel', 'cream type product', 'herb butter', 'kruidenboter', 'butter cream']],

  // Meat, fish and eggs
  ['lobster', ['lobster*', 'kreeft*']],
  ['crab', ['crab*', 'krab*']],
  ['squid', ['squid', 'calamari', 'inktvis', 'octopus']],
  ['oyster', ['oyster*', 'oester*', 'mussel*', 'mossel*', 'scallop*', 'coquille*', 'clam', 'clams', 'snails', 'slakken', 'seafood']],
  ['shrimp', ['shrimp*', 'prawn*', 'garnal*', 'scampi']],
  ['fish', ['lemon sole', 'liver haddock', '!stockfish', 'fish', 'vis', 'salmon', 'zalm', 'tuna', 'tonijn', 'cod', 'kabeljauw', 'herring', 'haring', 'mackerel', 'makreel', 'eel', 'paling', 'sardine*', 'anchov*', 'ansjovis', 'trout', 'forel', 'plaice', 'schol', 'sole', 'pollock', 'pollack', 'koolvis', 'haddock', 'schelvis', 'whiting', 'wijting', 'halibut', 'heilbot', 'tilapia', 'pangasius', 'kipper', 'kippers', 'bloater', 'bokking', 'sprat', 'sprot', 'stockfish', 'stokvis', 'flounder', 'bot', 'gurnard', 'perch', 'baars', 'wolf fish', 'roe', 'kuit', 'caviar', 'kaviaar', 'surimi', 'schar', 'tongschar', 'zeepaling', 'sea bass', 'zeebaars', 'dorade']],
  ['egg', ['egg', 'eggs', 'ei', 'eieren', 'eiwit', 'eigeel', 'eidooier', 'egg white', 'egg yolk']],
  ['hot_dog', ['!hot dog', 'sausage*', 'worst', 'worstje*', 'rookworst', 'braadworst', 'frankfurter*', 'knakworst*', 'frikandel*', 'salami', 'chorizo', 'metworst', 'cervelaat', 'black pudding', 'bloedworst', 'luncheon meat', 'leverworst', 'sucuk', 'salam', 'snack sausage roll']],
  ['bacon', ['bacon', 'spek', 'katenspek', 'ontbijtspek', 'pork side cured', 'pancetta', 'lardons', 'speklapje*']],
  ['meat_on_bone', ['rib', 'ribs', 'spare rib*', 'sparerib*', 'chop', 'chops', 'karbonade', 'kotelet*', 't bone', 'shank', 'schenkel', 'skewer*', 'spies', 'shashlik', 'satay', 'sate', 'ossobuco']],
  ['poultry_leg', ['chicken', 'kip*', 'turkey', 'kalkoen*', 'duck', 'eend', 'poultry', 'gevogelte', 'drumstick*', 'wing', 'wings', 'kippenpoot*', 'nuggets', 'chicken sticks', 'pheasant', 'partridge', 'fazant', 'ostrich', 'cordon bleu', 'mince chicken']],
  ['cut_of_meat', ['beef', 'rund*', 'steak', 'biefstuk', 'pork', 'varken*', 'veal', 'kalf*', 'lamb', 'lams*', 'mutton', 'schapen*', 'meat', 'vlees', 'mince*', 'gehakt*', 'hamburger raw', 'liver', 'lever', 'kidney*', 'nier*', 'tongue', 'tong', 'goat meat', 'geit', 'venison', 'hert', 'horse meat', 'paard*', 'rabbit', 'konijn', 'hare', 'haas', 'sweetbread', 'zwezerik', 'brains', 'hersenen', 'roast', 'roastbeef', 'rosbief', 'tartare', 'tartaar', 'fricandeau', 'ribeye', 'tenderloin', 'ossenhaas', 'schnitzel', 'schnitzels', 'ham', 'corned beef', 'pastirma', 'meatloaf', 'gammon', 'brawn', 'scrapple', 'forcemeat', 'kromesky', 'seitan', 'tempeh', 'mycoprotein', 'quorn', 'tofu']],

  // Vegetables
  ['roasted_sweet_potato', ['sweet potato*', 'potato sweet', 'zoete aardappel*', 'bataat']],
  ['french_fries', ['!french fries', 'chips', 'crisps', 'fries', 'friet', 'frites', 'patat', 'potato crisps', 'chipsy', 'wedges', 'pommes']],
  ['popcorn', ['popcorn']],
  ['potato', ['potato*', 'aardappel*', 'cassava', 'cassave', 'taro', 'yam', 'tannia', 'rosti', 'jerusalem artichoke', 'aardpeer', 'puree', 'mashed', 'stamppot', 'krieltjes', 'kriel']],
  ['bell_pepper', ['sweet pepper*', 'paprika', 'paprikas', 'peppers', 'capsicum']],
  ['hot_pepper', ['chili*', 'chilli*', 'pepper red', 'jalapeno*', 'peperoni', 'spaanse peper']],
  ['eggplant', ['aubergine*', 'eggplant*']],
  ['avocado', ['avocado*', 'guacamole']],
  ['pea_pod', ['beans french', 'french beans', 'beans runner', 'runner beans', 'beans long yard', 'green beans', 'sperziebonen', 'snijbonen', 'kousenband']],
  ['beans', ['peas chick', 'chick peas', 'chickpea*', 'kikkererwt*', 'peas split', 'split peas', 'spliterwt*', 'bean sprouts', 'taugé', 'tauge', 'bean', 'beans', 'bonen', 'boon', 'lentil*', 'linzen', 'pulses', 'legume*', 'peulvruchten', 'lupin*', 'kidney beans', 'edamame', 'soya', 'soja', 'soy']],
  ['pea_pod', ['beans french', 'french beans', 'beans runner', 'runner beans', 'beans long yard', 'green beans', 'sperziebonen', 'snijbonen', 'kousenband', 'peas', 'pea', 'erwt*', 'doperwt*', 'peultje*', 'mange tout', 'sugar snap*', 'okra']],
  ['broccoli', ['broccoli', 'cauliflower', 'bloemkool', 'romanesco', 'kohlrabi', 'koolrabi']],
  ['ear_of_corn', ['sweetcorn', 'corn', 'mais', 'maize', 'polenta', 'corn on the cob', 'maiskolf']],
  ['mushroom', ['mushroom*', 'champignon*', 'chanterelle*', 'cantharel*', 'paddenstoel*', 'shiitake', 'oesterzwam*']],
  ['carrot', ['carrot*', 'wortel*', 'peen', 'winterpeen', 'parsnip*', 'pastinaak', 'swede', 'koolraap', 'turnip', 'raap', 'beetroot', 'beet', 'biet*', 'rode biet', 'radish*', 'radijs', 'celeriac', 'knolselderij', 'salsify', 'schorseneren']],
  ['tomato', ['tomato*', 'tomaat', 'tomaten', 'tomatenpuree', 'passata']],
  ['cucumber', ['cucumber*', 'komkommer*', 'gherkin*', 'augurk*', 'courgette*', 'zucchini', 'bitter gourd', 'bottlegourd', 'pumpkin', 'pompoen', 'squash', 'gourd']],
  ['onion', ['onion*', 'ui', 'uien', 'ui rauw', 'shallot*', 'sjalot*', 'leek', 'prei', 'spring onion', 'bosui']],
  ['garlic', ['garlic', 'knoflook']],
  ['leafy_green', ['lettuce', 'sla', 'spinach', 'spinazie', 'kale', 'boerenkool', 'cabbage', 'kool', 'spitskool', 'witte kool', 'rode kool', 'endive', 'andijvie', 'chicory', 'witlof', 'rocket', 'rucola', 'cress', 'tuinkers', 'chard', 'snijbiet', 'purslane', 'postelein', 'sprouts', 'spruitjes', 'leaves', 'leaf', 'blad', 'seaweed', 'zeewier', 'nori', 'kelp', 'agar', 'pak choi', 'paksoi', '!mustard leaves', 'sauerkraut', 'zuurkool', 'celery', 'selderij', 'bleekselderij', 'fennel', 'venkel', 'asparagus', 'asperge*', 'artichoke*', 'artisjok*', 'rhubarb', 'rabarber', 'nightshade', 'glasswort', 'zeekraal', 'dandelion', 'antroewa', 'kaisoi', 'amaranth', 'bamboo', 'capers', 'kappertjes', 'vegetable*', 'groente*', 'veggie*', 'stir frying', 'roerbak*', 'grape leaves', 'brussel*']],

  // Fruit and nuts
  ['coconut', ['coconut*', 'kokos*', 'santen']],
  ['chestnut', ['chestnut*', 'kastanje*', 'nuts', 'nut', 'noten', 'noot', 'walnut*', 'walnoot', 'walnoten', 'hazelnut*', 'hazelnoot', 'hazelnoten', 'almond*', 'amandel*', 'cashew*', 'pecan*', 'pistachio*', 'pistache*', 'macadamia', 'brazil nuts', 'pine nuts', 'pijnboompit*', 'seeds', 'seed', 'zaden', 'pitten', 'kernels', 'sesame', 'sesam*', 'linseed*', 'lijnzaad', 'chia', 'hemp', 'hennep*', 'sunflower', 'zonnebloem*', 'poppy', 'maanzaad', '!pumpkin seeds', 'pompoenpit*', 'trail mix', 'studentenhaver', 'mixed nuts']],
  ['watermelon', ['melon water', 'watermelon*', 'watermeloen*']],
  ['melon', ['melon*', 'meloen*', 'cantaloupe']],
  ['strawberry', ['strawberr*', 'aardbei*', 'raspberr*', 'framboos', 'frambozen']],
  ['cherries', ['cherr*', 'kers', 'kersen', 'cranberr*', 'veenbes*', 'goji', 'pomegranate*', 'granaatappel*', 'lychee*', 'lychees', 'redcurrant*', 'red currant*', 'aalbes*', 'rode bes*']],
  ['blueberries', ['blueberr*', 'blauwe bes*', 'bosbes*', 'bilberr*', 'blackberr*', 'braam', 'bramen', 'berries', 'berry', 'bessen', 'blackcurrant*', 'zwarte bes*', 'gooseberr*', 'kruisbes*', 'cowberr*', 'mulberr*', 'elderberr*', 'vlierbes*', 'acai', 'fruit forest', 'bosvruchten']],
  ['grapes', ['grape*', 'druif', 'druiven', 'raisin*', 'rozijn*', 'krent*', 'currants', 'sultana*', 'dates', 'dadel*', 'figs', 'fig', 'vijg*', 'prunes', 'pruimedant*', 'fruit dried', 'fruit mixed dried']],
  ['peach', ['peach*', 'perzik*', 'nectarine*', 'apricot*', 'abricot*', 'abrikoz*', 'abrikoos', 'plum', 'plums', 'pruim*', 'kaki', 'sharon']],
  ['pineapple', ['pineapple*', 'ananas']],
  ['mango', ['mango*', 'papaya*', 'papaja', 'guava', 'passion fruit', 'passievrucht*', 'carambola', 'jackfruit', 'medlar', 'mispel']],
  ['kiwi_fruit', ['kiwi*']],
  ['banana', ['banana*', 'banaan', 'bananen', 'plantain*', 'bakbanaan']],
  ['lemon', ['lemon*', 'citroen*', 'lime', 'limes', 'limoen*']],
  ['tangerine', ['orange*', 'sinaasappel*', 'mandarin*', 'manderin*', 'mandarijn*', 'tangerine*', 'clementine*', '!grapefruit*', 'pompelmoes', 'kumquat*', 'citrus']],
  ['pear', ['pear', 'pears', 'peer', 'peren', 'stewing pears', 'stoofpeer', 'stoofperen', 'quince', 'kweepeer']],
  ['green_apple', ['granny smith', 'green apple', 'groene appel']],
  ['red_apple', ['apple*', 'appel*', 'apple sauce', 'appelmoes', 'fruit', 'fruits', 'vrucht*', 'knijpfruit', 'flan filling']],
  ['glass_of_milk', ['cream', 'creme fraiche', 'slagroom', 'kookroom', 'zure room', 'room']],
  ['olive', ['capers in']],
  ['canned_food', ['canned food*', 'conserven', 'tinned food']],
  ['popcorn', ['puffed']],
]

// Words that start a description of what is added or how it is served.
const CONNECTORS = new Set(['w', 'wo', 'with', 'without', 'in', 'met', 'zonder', 'for', 'voor', 'op', 'van', 'of', 'en', 'and', 'p'])

// Lower case, no accents, and only letters and digits: "Crème brûlée" -> "creme brulee".
export function normalizeName(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
}

interface Keyword {
  icon: FoodIcon
  words: { text: string; prefix: boolean }[]
  strong: boolean
  order: number
}

const KEYWORDS: Keyword[] = RULES.flatMap(([icon, keywords], ruleIndex) =>
  keywords.map((keyword) => {
    const strong = keyword.startsWith('!')
    const words = normalizeName(keyword.replace(/\*(?=\s|$)/g, ' STAR ')) // keep the * through normalising
      .split(' ')
      .reduce<{ text: string; prefix: boolean }[]>((list, word) => {
        if (word === 'star') list[list.length - 1].prefix = true
        else list.push({ text: word, prefix: word.length >= 5 })
        return list
      }, [])
    return { icon, words, strong, order: ruleIndex }
  }),
)

function wordMatches(word: string, keyword: { text: string; prefix: boolean }): boolean {
  if (word === keyword.text || word === keyword.text + 's' || word === keyword.text + 'es') return true
  return keyword.prefix && word.startsWith(keyword.text)
}

// The best keyword in a list of words, or undefined.
function bestMatch(words: string[]): FoodIcon | undefined {
  let best: { icon: FoodIcon; strong: boolean; position: number; order: number } | undefined
  for (const keyword of KEYWORDS) {
    const length = keyword.words.length
    for (let position = 0; position + length <= words.length; position++) {
      if (!keyword.words.every((k, i) => wordMatches(words[position + i], k))) continue
      const better =
        !best ||
        (keyword.strong && !best.strong) ||
        (keyword.strong === best.strong &&
          (position < best.position || (position === best.position && keyword.order < best.order)))
      if (better) best = { icon: keyword.icon, strong: keyword.strong, position, order: keyword.order }
      break // only the first place a keyword appears counts
    }
  }
  return best?.icon
}

// The icon for a name in any language, or undefined when no keyword matches.
export function iconForText(text: string): FoodIcon | undefined {
  const words = normalizeName(text).split(' ').filter(Boolean)
  if (words.length === 0) return undefined
  const end = words.findIndex((word, i) => i > 0 && CONNECTORS.has(word))
  if (end > 0) {
    const head = bestMatch(words.slice(0, end))
    if (head) return head
  }
  return bestMatch(words)
}

// ---------- NEVO ----------

// The icon for each NEVO food group, used when no keyword in the name matches.
export const NEVO_GROUP_ICONS: Record<string, FoodIcon> = {
  Vegetables: 'leafy_green',
  'Meat and poultry': 'cut_of_meat',
  'Pastry and biscuits': 'cookie',
  'Cereal products and types of flour': 'bowl_with_spoon',
  'Milk and milk products': 'glass_of_milk',
  'Sugar, sweets and sweet sauces': 'candy',
  Bread: 'bread',
  'Non-alcoholic beverages': 'cup_with_straw',
  Fruits: 'red_apple',
  'Fish, crustacean and shellfish': 'fish',
  'Mixed dishes': 'shallow_pan_of_food',
  'Savoury sauces': 'jar',
  Cheese: 'cheese_wedge',
  'Savoury snacks': 'pretzel',
  'Fats and oils': 'butter',
  'Cold meat cuts': 'cut_of_meat',
  'Meat substitutes and dairy substitutes': 'beans',
  'Foods for special nutritional use': 'baby_bottle',
  'Herbs and spices': 'herb',
  'Potatoes and tubers': 'potato',
  'Alcoholic beverages': 'wine_glass',
  Legumes: 'beans',
  'Nuts and seeds': 'chestnut',
  Soups: 'steaming_bowl',
  'Savoury bread spreads': 'jar',
  'Miscellaneous foods': 'jar',
  Eggs: 'egg',
}

// The icon for a NEVO food: a keyword in the English name, then in the Dutch name, then its group.
export function nevoIcon(group: string, nl: string, en: string): FoodIcon {
  return iconForText(en) ?? iconForText(nl) ?? NEVO_GROUP_ICONS[group] ?? NEUTRAL_ICON
}

// ---------- Open Food Facts ----------

// The icon for a packaged product: its most specific category with a match ("en:greek-yogurts"),
// then its name, then the neutral icon.
export function productIcon(categories: string[] | undefined, name: string | undefined): FoodIcon {
  for (const tag of [...(categories ?? [])].reverse()) {
    const icon = iconForText(tag.replace(/^[a-z]{2}:/, '').replace(/-/g, ' '))
    if (icon) return icon
  }
  return (name && iconForText(name)) || NEUTRAL_ICON
}

export function isFoodIcon(value: unknown): value is FoodIcon {
  return typeof value === 'string' && (FOOD_ICONS as readonly string[]).includes(value)
}
