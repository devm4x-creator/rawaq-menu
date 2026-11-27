// Initial menu content. Single source for supabase/seed.sql (via scripts/build-seed.mjs)
// and for the local dev server's in-memory database.
export const GROUPS = [
  { id: "boissons", title: "Boissons froides", title_ar: "مشروبات باردة" },
  { id: "douceurs", title: "Douceurs", title_ar: "حلويات" }
];

// style: "list" = name + price rows, "pills" = names only (Au comptoir)
// chip: label in the navigation; null = not shown in the navigation
export const CATEGORIES = [
  { id: "cocktails", group_id: "boissons", title: "Cocktails de Fruits", chip: "Cocktails", title_ar: "كوكتيلات الفواكه", items: [
    ["Cocktail de Fruits", 600, "Fruits de saison"],
    ["Cocktail Paradis", 600, "Orange, ananas, framboise"],
    ["Healthy", 700, "Lait, dattes, fruits secs, banane"]
  ]},
  { id: "mixologists", group_id: "boissons", title: "Cocktails Mixologists", chip: "Mixologists", title_ar: "كوكتيلات خاصة", items: [
    ["Pink Lady", 550, "Fraise, grenadine, ananas"],
    ["Piña Colada", 600, "Ananas, coco"],
    ["Bora Bora", 600, "Orange, grenadine, ananas"],
    ["Bleu Océan", 700, "Pêche, ananas, orange"],
    ["Exotique Time", 700, "Mangue, ananas, coco, pêche"]
  ]},
  { id: "mojitos", group_id: "boissons", title: "Mojitos", chip: "Mojitos", title_ar: "موهيتو", items: [
    ["Virgin", 400], ["Classique", 500], ["Blue Moon", 600], ["Black", 600],
    ["Fruité", 700, "Pêche, kiwi, ananas, mangue ou fraise"],
    ["Golden Bull", 900, null, "Signature"]
  ]},
  { id: "frappuccinos", group_id: "boissons", title: "Frappuccinos", chip: "Frappuccinos", title_ar: "فرابتشينو", items: [
    ["Vanille", 500], ["Caramel", 500], ["Moka", 500]
  ]},
  { id: "iced", group_id: "boissons", title: "Iced", chip: "Iced", title_ar: "مشروبات مثلّجة", items: [
    ["Iced Thé", 400, "Tropical, pêche ou fruits rouges"],
    ["Iced Latte", 450, "Caramel, noisette ou vanille"]
  ]},
  { id: "jus", group_id: "boissons", title: "Jus Pressés", chip: "Jus pressés", title_ar: "عصائر طازجة", items: [
    ["Jus d'Orange", 400], ["Jus de Citron", 450], ["Solo Fruit", 550, "Le fruit de votre choix"]
  ]},
  { id: "smoothies", group_id: "boissons", title: "Smoothies", chip: "Smoothies", title_ar: "سموذي", items: [
    ["Chocolat", 500], ["Strawberry", 550], ["Bananamango", 600]
  ]},
  { id: "milkshakes", group_id: "boissons", title: "Milkshakes", chip: "Milkshakes", title_ar: "ميلك شيك", items: [
    ["Classique", 600, "Lait, banane, boule de glace"],
    ["Vanille", 650, "Lait, vanille, boule de glace"],
    ["Gourmand", 650, "Lait, banane, chocolat, boule de glace"],
    ["Californie", 700, "Lait, ananas, coco, banane, boule de glace"]
  ]},
  { id: "crepes", group_id: "douceurs", title: "Crêpes Croustillantes", chip: "Crêpes", title_ar: "كريب", items: [
    ["Crêpe au Chocolat", 450, "Crêpe croustillante nappée de chocolat fondant"],
    ["Crêpe aux Fraises", 600, "Fraises fraîches, crème chantilly et chocolat"],
    ["Crêpe Choco-Banane", 600, "Chocolat fondant et tranches de banane"],
    ["Crêpe Pistachio", 650, "Crème de pistache et éclats de pistache"],
    ["Crêpe aux Fruits", 750, "Fruits frais de saison et chocolat"]
  ]},
  { id: "gaufres", group_id: "douceurs", title: "Gaufres", chip: "Gaufres", title_ar: "وافل", items: [
    ["Gaufre Classique", 500, "Dorée et croustillante, sucre glace, miel ou chocolat"],
    ["Gaufre Caramel & Noix", 550, "Caramel au beurre salé, noix et crème chantilly"],
    ["Gaufre Fraise", 600, "Fraises fraîches, chocolat et crème chantilly maison"],
    ["Gaufre Choco-Banane", 650, "Tranches de banane, chocolat fondu et éclats de noisettes"],
    ["Gaufre Choco-Banane Fraise", 700, "Fraises, banane, chocolat et crème chantilly maison"]
  ]},
  { id: "pancakes", group_id: "douceurs", title: "Pancakes", chip: "Pancakes", title_ar: "بان كيك", items: [
    ["Pancakes Chocolat & Noisettes", 500, "Chocolat fondant, noisettes croquantes, chantilly maison"],
    ["Pancakes Banane & Amandes", 600, "Amandes grillées et banane, chocolat ou miel au choix"],
    ["Pancakes Rouge", 600, "Fruits rouges et chantilly maison, chocolat ou miel au choix"],
    ["Pancakes Fruité", 700, "Fruits de saison et chantilly maison, chocolat ou miel au choix"]
  ]},
  { id: "comptoir", group_id: "douceurs", title: "Au comptoir", chip: "Au comptoir", title_ar: "من الواجهة", style: "pills",
    note: "Une sélection de gâteaux et de viennoiseries pour vos envies sucrées.", items: [
    ["Cheesecake"], ["Brownie"], ["Cookie"], ["Croissant au beurre"], ["Saint-Sébastien"], ["Layer cake"]
  ]},
  { id: "supplements", group_id: "douceurs", title: "Suppléments", chip: null, title_ar: "إضافات", items: [
    ["Boule de glace", 150], ["Chocolat", 200]
  ]}
];
