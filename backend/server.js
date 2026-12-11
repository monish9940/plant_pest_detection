const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const path = require('path');
const fs = require('fs');
const connectDB = require('./config/db');
const swaggerUi = require('swagger-ui-express');
const swaggerSpec = require('./swagger');

// Load environment variables
dotenv.config();

// Database connection initialized before listen socket setup below

const app = express();

// Ensure local uploads directory exists for Multer
const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
  console.log(`[Server] Created local uploads directory at ${uploadsDir}`);
}

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve uploads folder statically so frontend can display scan images
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Routes
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/scans', require('./routes/scanRoutes'));
app.use('/api/admin', require('./routes/adminRoutes'));
app.use('/api/pest', require('./routes/pestRoutes'));
app.use('/api/forecast', require('./routes/forecastRoutes'));
app.use('/api/weather', require('./routes/weatherRoutes'));
app.use('/api/treatment', require('./routes/treatmentRoutes'));
app.use('/api/fertilizer', require('./routes/fertilizerRoutes'));
app.use('/api/quantum', require('./routes/quantumRoutes'));
app.use('/api/voice', require('./routes/voiceRoutes'));

app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// Root path test endpoint
app.get('/', (req, res) => {
  res.json({ message: 'LeafLens AI Agricultural Monitor API Server is active.' });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('[ServerError]', err.stack);
  const isDev = (process.env.NODE_ENV || 'development') === 'development';
  res.status(err.status || 500).json({
    success: false,
    error: err.message || 'Internal Server Error',
    // Only expose stack trace in development mode
    ...(isDev && { stack: err.stack })
  });
});

// Seeding function for hackathon demo
const seedDatabase = async () => {
  try {
    const User = require('./models/User');
    const DiseaseDatabase = require('./models/DiseaseDatabase');
    const TreatmentDatabase = require('./models/TreatmentDatabase');

    // 1. Seed Users (Skipped to require manual registration)

    // 2. Seed Disease Database
    const diseaseCount = await DiseaseDatabase.countDocuments();
    if (diseaseCount === 0) {
      console.log('[Seeding] Seeding disease registry...');
      const diseaseData = [
        {
          diseaseId: 'early_blight',
          crop: 'Tomato',
          name: 'Tomato Early Blight',
          scientificName: 'Alternaria solani',
          symptoms: 'Dark spots with concentric rings resembling a target board appear on older leaves first. Leaves turn yellow and drop prematurely.',
          prevention: 'Implement a 3-year crop rotation cycle, space plants for optimal ventilation, and utilize drip irrigation rather than overhead spray.'
        },
        {
          diseaseId: 'late_blight',
          crop: 'Potato',
          name: 'Potato Late Blight',
          scientificName: 'Phytophthora infestans',
          symptoms: 'Large, irregular water-soaked spots turn dark brown or black. A white fuzzy mold appears on the leaf undersides in humid conditions.',
          prevention: 'Plant certified disease-free seed tubers, grow resistant potato varieties, and quickly destroy volunteer potato plants.'
        },
        {
          diseaseId: 'leaf_spot',
          crop: 'Cotton',
          name: 'Cotton Leaf Spot',
          scientificName: 'Septoria spp. / Cercospora spp.',
          symptoms: 'Small circular brown spots with purple margins. Defoliation occurs in severe cases, reducing photosynthesis capacity.',
          prevention: 'Prune and destroy infected leaves, avoid touching dry foliage, and apply thick mulch to block soil-borne spores.'
        },
        {
          diseaseId: 'powdery_mildew',
          crop: 'Wheat',
          name: 'Wheat Powdery Mildew',
          scientificName: 'Blumeria graminis',
          symptoms: 'White to light-grey powdery spots or patches coat the leaf surfaces, causing leaves to curl and dry up.',
          prevention: 'Plant in bright, sunny areas, thin out crop rows to optimize air circulation, and clear surrounding wild grass hosts.'
        },
        {
          diseaseId: 'rust',
          crop: 'Corn',
          name: 'Corn Rust',
          scientificName: 'Puccinia sorghi',
          symptoms: 'Golden-brown or reddish-orange powdery pustules form on both upper and lower leaf surfaces.',
          prevention: 'Remove alternative weed hosts, clear crop residues post-harvest, and adjust plant date schedules to avoid humid spore-release periods.'
        }
      ];
      await DiseaseDatabase.create(diseaseData);
      console.log('[Seeding] Seeded disease registry definitions.');
    }

    // 3. Seed Treatment Database
    const treatmentCount = await TreatmentDatabase.countDocuments();
    if (treatmentCount === 0) {
      console.log('[Seeding] Seeding treatment database registry...');
      const treatmentData = [
        {
          diseaseId: 'early_blight',
          organicTreatment: 'Apply organic copper fungicides, copper octanoate, or Serenade Garden Disease Control. Prune lower leaves to prevent soil splash.',
          chemicalTreatment: 'Spray protectant fungicides containing Chlorothalonil, Mancozeb, or Difenoconazole at first sign of spotting.',
          fertilizer: 'Utilize high-potassium organic fertilizer to strengthen crop cellular structures. Restrict high-nitrogen applications.',
          recoveryTime: '10 - 14 Days'
        },
        {
          diseaseId: 'late_blight',
          organicTreatment: 'Use early preventative copper-based sprays. Spray compost tea weekly to foster beneficial foliar microbes.',
          chemicalTreatment: 'Apply systemic fungicides such as Metalaxyl, Mefenoxam, or Cymoxanil mixed with protectant fungicides.',
          fertilizer: 'Use a balanced slow-release NPK mix with added calcium to harden plant cell walls.',
          recoveryTime: '14 - 21 Days'
        },
        {
          diseaseId: 'leaf_spot',
          organicTreatment: 'Apply Neem oil spray, baking soda solution (3 tbsp per gallon of water), or copper octanoate spray.',
          chemicalTreatment: 'Apply protectant chemical fungicides containing Chlorothalonil or Azoxystrobin.',
          fertilizer: 'Phosphorus-rich fertilizer to support root vigor and quick leaf regrowth.',
          recoveryTime: '7 - 10 Days'
        },
        {
          diseaseId: 'powdery_mildew',
          organicTreatment: 'Use potassium bicarbonate sprays, diluted milk spray (1:9 ratio with water), or sulfur dusting.',
          chemicalTreatment: 'Apply systemic chemical fungicides like Triadimefon, Myclobutanil, or Penconazole.',
          fertilizer: 'Silicon-based foliar supplements to enhance epidermal tissue resistance to fungal penetration.',
          recoveryTime: '5 - 7 Days'
        },
        {
          diseaseId: 'rust',
          organicTreatment: 'Dust with sulfur or spray with neem oil. Select rust-resistant hybrid varieties.',
          chemicalTreatment: 'Apply chemical fungicides containing Pyraclostrobin, Tebuconazole, or Mancozeb.',
          fertilizer: 'Apply balanced micronutrient mixes with potassium to rebuild leaf cellular integrity.',
          recoveryTime: '10 - 12 Days'
        }
      ];
      await TreatmentDatabase.create(treatmentData);
      console.log('[Seeding] Seeded treatment database registry treatments.');
    }

  } catch (seedError) {
    console.error('[Seeding] Seed Error:', seedError.message);
  }
};

// Start Server after Database resolves
const PORT = process.env.PORT || 5000;
connectDB().then(() => {
  app.listen(PORT, async () => {
    console.log(`[Server] Express Backend Server is running on port ${PORT} in ${process.env.NODE_ENV || 'development'} mode.`);
    // Run Database Seeding
    await seedDatabase();
  });
});
