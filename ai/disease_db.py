# -*- coding: utf-8 -*-
"""
Quantum Vision - Disease Database Module
Contains detailed scientific parameters, treatments, and prevention guidelines
for various crop diseases.
"""

DISEASE_DATABASE = {
    "early_blight": {
        "disease": "Tomato Early Blight",
        "scientific_name": "Alternaria solani",
        "symptoms": "Dark spots with concentric rings resembling a target board appear on older leaves first. Leaves turn yellow and drop prematurely.",
        "organic": "Apply organic copper fungicides, copper octanoate, or Serenade Garden Disease Control. Prune lower leaves to prevent soil splash.",
        "treatment": "Spray protectant fungicides containing Chlorothalonil, Mancozeb, or Difenoconazole at first sign of spotting.",
        "fertilizer": "Utilize high-potassium organic fertilizer to strengthen crop cellular structures. Restrict high-nitrogen applications.",
        "recovery": "10 - 14 Days",
        "prevention": "Implement a 3-year crop rotation cycle, space plants for optimal ventilation, and utilize drip irrigation rather than overhead spray."
    },
    "late_blight": {
        "disease": "Potato Late Blight",
        "scientific_name": "Phytophthora infestans",
        "symptoms": "Large, irregular water-soaked spots turn dark brown or black. A white fuzzy mold appears on the leaf undersides in humid conditions.",
        "organic": "Use early preventative copper-based sprays. Spray compost tea weekly to foster beneficial foliar microbes.",
        "treatment": "Apply systemic fungicides such as Metalaxyl, Mefenoxam, or Cymoxanil mixed with protectant fungicides.",
        "fertilizer": "Use a balanced slow-release NPK mix with added calcium to harden plant cell walls.",
        "recovery": "14 - 21 Days",
        "prevention": "Plant certified disease-free seed tubers, grow resistant potato varieties, and quickly destroy volunteer potato plants."
    },
    "leaf_spot": {
        "disease": "Cotton Leaf Spot",
        "scientific_name": "Septoria spp. / Cercospora spp.",
        "symptoms": "Small circular brown spots with purple margins. Defoliation occurs in severe cases, reducing photosynthesis capacity.",
        "organic": "Apply Neem oil spray, baking soda solution (3 tbsp per gallon of water), or copper octanoate spray.",
        "treatment": "Apply protectant chemical fungicides containing Chlorothalonil or Azoxystrobin.",
        "fertilizer": "Phosphorus-rich fertilizer to support root vigor and quick leaf regrowth.",
        "recovery": "7 - 10 Days",
        "prevention": "Prune and destroy infected leaves, avoid touching dry foliage, and apply thick mulch to block soil-borne spores."
    },
    "powdery_mildew": {
        "disease": "Wheat Powdery Mildew",
        "scientific_name": "Blumeria graminis",
        "symptoms": "White to light-grey powdery spots or patches coat the leaf surfaces, causing leaves to curl and dry up.",
        "organic": "Use potassium bicarbonate sprays, diluted milk spray (1:9 ratio with water), or sulfur dusting.",
        "treatment": "Apply systemic chemical fungicides like Triadimefon, Myclobutanil, or Penconazole.",
        "fertilizer": "Silicon-based foliar supplements to enhance epidermal tissue resistance to fungal penetration.",
        "recovery": "5 - 7 Days",
        "prevention": "Plant in bright, sunny areas, thin out crop rows to optimize air circulation, and clear surrounding wild grass hosts."
    },
    "rust": {
        "disease": "Corn Rust",
        "scientific_name": "Puccinia sorghi",
        "symptoms": "Golden-brown or reddish-orange powdery pustules form on both upper and lower leaf surfaces.",
        "organic": "Dust with sulfur or spray with neem oil. Select rust-resistant hybrid varieties.",
        "treatment": "Apply chemical fungicides containing Pyraclostrobin, Tebuconazole, or Mancozeb.",
        "fertilizer": "Apply balanced micronutrient mixes with potassium to rebuild leaf cellular integrity.",
        "recovery": "10 - 12 Days",
        "prevention": "Remove alternative weed hosts, clear crop residues post-harvest, and adjust plant date schedules to avoid humid spore-release periods."
    },
    "bacterial_wilt": {
        "disease": "Banana Bacterial Wilt",
        "scientific_name": "Ralstonia solanacearum",
        "symptoms": "Rapid wilting and yellowing of leaves from the tips downward. Internal vascular tissues show dark brown discoloration.",
        "organic": "No organic cure exists. Apply bio-agents containing Pseudomonas fluorescens to soil around uninfected roots.",
        "treatment": "No highly effective chemical cure. Drench soil with copper oxychloride or apply agricultural streptomycin to retard spread.",
        "fertilizer": "Apply calcium-rich fertilizers (bone meal or gypsum). Avoid high-nitrogen inputs that cause soft green growth.",
        "recovery": "Highly Difficult (Soil solarization required)",
        "prevention": "Sterilize tools between plants with disinfectant, use disease-free suckers, improve drainage, and solarize soil under plastic."
    },
    "mosaic_virus": {
        "disease": "Chili Mosaic Virus",
        "scientific_name": "Tobacco Mosaic Virus / Potyvirus",
        "symptoms": "Leaves display light and dark green mosaic patterns, blisters, and leaf curling. Overall plant growth is severely stunted.",
        "organic": "No direct cure. Spray neem oil or insecticidal soap to suppress aphid/whitefly insect vector colonies.",
        "treatment": "No direct chemical cure. Apply systemic insecticides (Imidacloprid or Acetamiprid) to control vector insects.",
        "fertilizer": "Use balanced organic foliar nutrients to support plant vitality and help it outgrow physical vector damage.",
        "recovery": "Management Only (No absolute cure)",
        "prevention": "Wash hands with soap before handling crops, remove weeds that shelter vectors, and immediately destroy infected crops."
    },
    "healthy": {
        "disease": "Healthy Plant",
        "scientific_name": "N/A",
        "symptoms": "Leaves show vibrant green coloration, uniform structure, and standard turgor pressure. No symptoms of disease detected.",
        "organic": "No treatment required. Continue standard organic mulching and compost maintenance.",
        "treatment": "None needed. Avoid pesticide or fungicide applications to protect beneficial insects.",
        "fertilizer": "Maintain routine balanced NPK (e.g. 10-10-10) or seaweed extract applications.",
        "recovery": "0 Days (Optimal Health)",
        "prevention": "Monitor weather updates to schedule prophylactic protective sprays and inspect crops weekly."
    }
}
