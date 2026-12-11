/**
 * Quantum Vision - Mock Database and Configurations
 */

const QUANTUM_DATA = {
  crops: [
    { id: 'tomato', name: 'Tomato', icon: '🍅' },
    { id: 'potato', name: 'Potato', icon: '🥔' },
    { id: 'rice', name: 'Rice', icon: '🌾' },
    { id: 'cotton', name: 'Cotton', icon: '☁️' },
    { id: 'corn', name: 'Corn', icon: '🌽' },
    { id: 'wheat', name: 'Wheat', icon: '🌾' },
    { id: 'chili', name: 'Chili', icon: '🌶️' },
    { id: 'banana', name: 'Banana', icon: '🍌' },
    { id: 'mango', name: 'Mango', icon: '🥭' }
  ],

  diseases: {
    'early_blight': {
      name: 'Early Blight',
      scientificName: 'Alternaria solani',
      description: 'A fungal disease causing dark spots with concentric rings ("target board" look) on older leaves. Can lead to severe defoliation.',
      organicTreatment: 'Apply organic copper fungicides, copper octanoate, or serenade garden disease control. Remove lower leaves to reduce soil splash.',
      chemicalTreatment: 'Apply chlorothalonil, mancozeb, or difenoconazole spray at the first sign of disease.',
      preventiveMeasures: 'Rotate crops, avoid overhead watering, ensure proper plant spacing, and destroy crop residues post-harvest.',
      fertilizer: 'High-potassium organic fertilizer to boost immunity. Avoid excess nitrogen.',
      pesticide: 'Fungicides containing Chlorothalonil or Mancozeb.',
      watering: 'Water early morning at the base only. Maintain moderate soil moisture.',
      recoveryTime: '10 - 14 Days',
      expertSuggestion: 'Prune infected lower branches immediately. Maintain a 3-year crop rotation cycle avoiding solanaceous crops.'
    },
    'late_blight': {
      name: 'Late Blight',
      scientificName: 'Phytophthora infestans',
      description: 'A highly destructive oomycete pathogen causing large, irregular water-soaked spots that turn brown/black, with white mold on the underside during humid weather.',
      organicTreatment: 'Use copper-based sprays early. Spray compost tea weekly to boost beneficial foliar microflora.',
      chemicalTreatment: 'Use systemic fungicides such as metalaxyl, mefenoxam, or cymoxanil mixed with protectant fungicides.',
      preventiveMeasures: 'Plant certified disease-free seeds/tubers, use resistant varieties, and destroy volunteer host plants.',
      fertilizer: 'Balanced slow-release NPK. Calcium supplements to strengthen cell walls.',
      pesticide: 'Fungicides containing Metalaxyl-M or Copper Hydroxide.',
      watering: 'Keep leaves dry. Restrict watering during highly humid/foggy periods.',
      recoveryTime: '14 - 21 Days',
      expertSuggestion: 'Late Blight spreads rapidly via wind. Alert neighboring farms if detected. Remove and burn heavily infected plants.'
    },
    'leaf_spot': {
      name: 'Leaf Spot',
      scientificName: 'Septoria spp. / Cercospora spp.',
      description: 'Characterized by small, circular greyish spots with dark borders. Leads to yellowing, drying, and premature shedding of leaves.',
      organicTreatment: 'Neem oil spray, baking soda solution (3 tbsp/gal water), or copper octanoate spray.',
      chemicalTreatment: 'Apply protectant fungicides such as chlorothalonil, azoxystrobin, or copper oxychloride.',
      preventiveMeasures: 'Clean tools regularly, remove fallen infected leaves, and mulch around the base to prevent soil splash.',
      fertilizer: 'Phosphorus-rich fertilizer to support root and foliage vigor.',
      pesticide: 'Fungicides containing Dithiocarbamates or Strobilurins.',
      watering: 'Water deep at the base less frequently rather than shallow daily.',
      recoveryTime: '7 - 10 Days',
      expertSuggestion: 'Mulching is key here. It acts as a physical barrier preventing spores in the soil from splashing onto lower leaves.'
    },
    'powdery_mildew': {
      name: 'Powdery Mildew',
      scientificName: 'Erysiphales spp.',
      description: 'A fungal infection visible as white or grey powdery patches on leaves, stems, and flowers, causing stunting and leaf distortion.',
      organicTreatment: 'Potassium bicarbonate spray, diluted milk spray (1:9 ratio), or sulfur dusting.',
      chemicalTreatment: 'Apply systemic fungicides like triadimefon, myclobutanil, or penconazole.',
      preventiveMeasures: 'Plant in sunny locations with good air circulation. Prune inner branches to open up the canopy.',
      fertilizer: 'Silica-based nutrient additives to harden epidermal tissues against fungal penetration.',
      pesticide: 'Fungicides containing Myclobutanil or Sulfur.',
      watering: 'Overhead watering can actually wash spores off, but do it carefully to avoid spreading other pathogens.',
      recoveryTime: '5 - 7 Days',
      expertSuggestion: 'Powdery mildew thrives in dry, warm climates with high humidity at night. Keep dense canopies thinned out.'
    },
    'rust': {
      name: 'Rust',
      scientificName: 'Pucciniales spp.',
      description: 'Presents as powdery, reddish-orange or yellowish-brown pustules on leaf undersides, reducing photosynthesis and causing leaf drop.',
      organicTreatment: 'Apply neem oil, copper fungicides, or baking soda sprays. Select rust-resistant crop varieties.',
      chemicalTreatment: 'Use triadimenol, tebuconazole, or mancozeb at early detection stages.',
      preventiveMeasures: 'Remove alternative hosts (weeds), destroy infected crop residues, and space plants generously.',
      fertilizer: 'Potassium and micronutrients to build cell wall resilience.',
      pesticide: 'Fungicides containing Tebuconazole or Mancozeb.',
      watering: 'Drip irrigation recommended. Avoid damp conditions during cold evenings.',
      recoveryTime: '10 - 12 Days',
      expertSuggestion: 'Rust spores are highly airborne. Ensure you disinfect shoes and tools after handling infected crop areas.'
    },
    'bacterial_wilt': {
      name: 'Bacterial Wilt',
      scientificName: 'Ralstonia solanacearum',
      description: 'A soil-borne bacterial pathogen that blocks vascular bundles, causing rapid wilting of leaves and stems without yellowing, starting from the growing tips.',
      organicTreatment: 'No direct organic cure. Application of beneficial bio-agents like Pseudomonas fluorescens to soil.',
      chemicalTreatment: 'No effective chemical treatment. Agricultural bactericides (Streptomycin) have limited success.',
      preventiveMeasures: 'Grow in raised beds, rotate with non-susceptible crops (grasses/corn), maintain soil pH at 6.0-6.5, and sanitize tools.',
      fertilizer: 'Calcium-rich organic fertilizers. Avoid acidic fertilizers.',
      pesticide: 'Copper-based bactericides can be used for soil drenching, but preventive biocontrol is preferred.',
      watering: 'Ensure excellent drainage. Waterlogging accelerates bacterial propagation.',
      recoveryTime: 'Difficult (Requires Soil Solarization)',
      expertSuggestion: 'Immediately isolate infected plants along with surrounding soil. Solarize the soil under clear plastic for 6-8 weeks before replanting.'
    },
    'mosaic_virus': {
      name: 'Mosaic Virus',
      scientificName: 'Tobamovirus / Potyvirus',
      description: 'Viral infection leading to light and dark green mottled patterns, leaf curling, blistering, and severely stunted crop growth.',
      organicTreatment: 'No chemical or organic cure for viruses. Spray neem oil to control insect vectors (aphids/whiteflies).',
      chemicalTreatment: 'No chemical treatment for the virus. Use systemic insecticides (imidacloprid) to control vector populations.',
      preventiveMeasures: 'Grow virus-resistant varieties, wash hands with soap/milk before handling plants, control weeds, and remove vectors.',
      fertilizer: 'Balanced organic foliar sprays to support plant vitality and help it outgrow vector feeding damage.',
      pesticide: 'Vector insecticides containing Acetamiprid or Imidacloprid.',
      watering: 'Regular, consistent watering to minimize stress. Stressed plants succumb faster.',
      recoveryTime: 'Management only (No cure)',
      expertSuggestion: 'Tobacco users should wash their hands thoroughly before touching crops, as TMV (Tobacco Mosaic Virus) can survive on dried tobacco leaves.'
    },
    'healthy': {
      name: 'Healthy Plant',
      scientificName: 'N/A',
      description: 'The leaf shows normal coloration, turgor, and structure. There are no signs of fungal, bacterial, or viral disease.',
      organicTreatment: 'None required. Continue standard organic maintenance.',
      chemicalTreatment: 'None required. Avoid unnecessary chemical applications.',
      preventiveMeasures: 'Maintain proper crop rotation, apply balanced fertilizers, and monitor weather alerts to schedule protective sprays.',
      fertilizer: 'Standard balanced NPK (e.g., 10-10-10) or compost tea.',
      pesticide: 'None. Support beneficial insects.',
      watering: 'Continue normal watering schedules adjusted for local weather forecasts.',
      recoveryTime: '0 Days (Excellent health)',
      expertSuggestion: 'Excellent crop care! Keep applying compost mulch, monitor for pests weekly, and continue following clean hygiene protocols.'
    }
  },

  // Mock scan history for the history list
  history: [
    {
      id: 'QV-2026-9041',
      cropId: 'tomato',
      cropName: 'Tomato',
      diseaseId: 'early_blight',
      diseaseName: 'Early Blight',
      date: '2026-07-09 14:32',
      severity: 'Medium',
      confidence: 94.2,
      status: 'Diagnosed',
      image: 'assets/diseased_leaf.jpg'
    },
    {
      id: 'QV-2026-9040',
      cropId: 'potato',
      cropName: 'Potato',
      diseaseId: 'late_blight',
      diseaseName: 'Late Blight',
      date: '2026-07-09 10:15',
      severity: 'High',
      confidence: 98.7,
      status: 'Under Treatment',
      image: 'assets/diseased_leaf.jpg'
    },
    {
      id: 'QV-2026-9039',
      cropId: 'rice',
      cropName: 'Rice',
      diseaseId: 'healthy',
      diseaseName: 'Healthy Plant',
      date: '2026-07-08 17:05',
      severity: 'Low',
      confidence: 99.4,
      status: 'Healthy',
      image: 'assets/healthy_leaf.jpg'
    },
    {
      id: 'QV-2026-9038',
      cropId: 'corn',
      cropName: 'Corn',
      diseaseId: 'rust',
      diseaseName: 'Rust',
      date: '2026-07-08 09:44',
      severity: 'Medium',
      confidence: 88.5,
      status: 'Diagnosed',
      image: 'assets/diseased_leaf.jpg'
    },
    {
      id: 'QV-2026-9037',
      cropId: 'cotton',
      cropName: 'Cotton',
      diseaseId: 'leaf_spot',
      diseaseName: 'Leaf Spot',
      date: '2026-07-07 11:20',
      severity: 'Low',
      confidence: 91.3,
      status: 'Resolved',
      image: 'assets/diseased_leaf.jpg'
    },
    {
      id: 'QV-2026-9036',
      cropId: 'tomato',
      cropName: 'Tomato',
      diseaseId: 'healthy',
      diseaseName: 'Healthy Plant',
      date: '2026-07-06 15:30',
      severity: 'Low',
      confidence: 99.8,
      status: 'Healthy',
      image: 'assets/healthy_leaf.jpg'
    },
    {
      id: 'QV-2026-9035',
      cropId: 'wheat',
      cropName: 'Wheat',
      diseaseId: 'powdery_mildew',
      diseaseName: 'Powdery Mildew',
      date: '2026-07-05 13:12',
      severity: 'Medium',
      confidence: 86.9,
      status: 'Diagnosed',
      image: 'assets/diseased_leaf.jpg'
    },
    {
      id: 'QV-2026-9034',
      cropId: 'chili',
      cropName: 'Chili',
      diseaseId: 'mosaic_virus',
      diseaseName: 'Mosaic Virus',
      date: '2026-07-04 16:45',
      severity: 'High',
      confidence: 95.1,
      status: 'Under Treatment',
      image: 'assets/diseased_leaf.jpg'
    },
    {
      id: 'QV-2026-9033',
      cropId: 'banana',
      cropName: 'Banana',
      diseaseId: 'bacterial_wilt',
      diseaseName: 'Bacterial Wilt',
      date: '2026-07-03 10:02',
      severity: 'High',
      confidence: 92.4,
      status: 'Diagnosed',
      image: 'assets/diseased_leaf.jpg'
    },
    {
      id: 'QV-2026-9032',
      cropId: 'mango',
      cropName: 'Mango',
      diseaseId: 'healthy',
      diseaseName: 'Healthy Plant',
      date: '2026-07-02 08:30',
      severity: 'Low',
      confidence: 98.9,
      status: 'Healthy',
      image: 'assets/healthy_leaf.jpg'
    },
    {
      id: 'QV-2026-9031',
      cropId: 'tomato',
      cropName: 'Tomato',
      diseaseId: 'late_blight',
      diseaseName: 'Late Blight',
      date: '2026-07-01 14:18',
      severity: 'High',
      confidence: 97.6,
      status: 'Resolved',
      image: 'assets/diseased_leaf.jpg'
    },
    {
      id: 'QV-2026-9030',
      cropId: 'potato',
      cropName: 'Potato',
      diseaseId: 'healthy',
      diseaseName: 'Healthy Plant',
      date: '2026-06-30 11:55',
      severity: 'Low',
      confidence: 99.2,
      status: 'Healthy',
      image: 'assets/healthy_leaf.jpg'
    }
  ],

  // Weather data simulator
  weather: {
    temp: '28°C',
    humidity: '72%',
    wind: '14 km/h SW',
    uvIndex: 'High (8)',
    condition: 'Partly Cloudy',
    precipitation: '20%'
  },

  // Stats summaries
  farmerStats: {
    scans: 142,
    healthy: 98,
    diseased: 44,
    alerts: 3,
    accuracy: '96.8%',
    healthScore: 84
  },

  adminStats: {
    totalFarmers: 1842,
    registeredUsers: 2410,
    uploadedImages: 48920,
    systemAccuracy: '97.2%',
    commonDisease: 'Late Blight (Tomato)',
    datasetSize: '124,500 Images'
  }
};
