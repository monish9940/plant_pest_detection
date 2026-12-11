try:
    from pennylane_qv import QuantumTreatmentOptimizer
except ImportError:
    QuantumTreatmentOptimizer = None

TREATMENT_DETAILS = {
    'early_blight': {
        'organic': [{'name': 'Copper Fungicide', 'description': 'Organic copper spray', 'dosage': '2 tbsp/gal', 'application_method': 'Foliar spray', 'cost_estimate': '200', 'safety_precautions': ['Wear gloves']}],
        'chemical': [{'name': 'Chlorothalonil', 'description': 'Broad spectrum fungicide', 'dosage': '1 tbsp/gal', 'application_method': 'Spray', 'cost_estimate': '500', 'safety_precautions': ['Wear mask', 'Wear gloves']}],
        'schedule': [{'day': 1, 'action': 'First spray', 'notes': 'Morning'}, {'day': 7, 'action': 'Second spray', 'notes': 'If symptoms persist'}]
    },
    'late_blight': {
        'organic': [{'name': 'Copper based sprays', 'description': 'Organic preventative spray', 'dosage': '2 tbsp/gal', 'application_method': 'Foliar spray', 'cost_estimate': '250', 'safety_precautions': ['Wear gloves']}],
        'chemical': [{'name': 'Metalaxyl', 'description': 'Systemic fungicide', 'dosage': '2 ml/L', 'application_method': 'Spray', 'cost_estimate': '600', 'safety_precautions': ['Wear mask', 'Wear gloves', 'Avoid skin contact']}],
        'schedule': [{'day': 1, 'action': 'First application', 'notes': 'Ensure complete coverage'}, {'day': 10, 'action': 'Follow-up', 'notes': 'Reapply if raining'}]
    },
    'leaf_spot': {
        'organic': [{'name': 'Neem oil', 'description': 'Neem oil spray', 'dosage': '3-5 ml/L', 'application_method': 'Foliar spray', 'cost_estimate': '150', 'safety_precautions': []}],
        'chemical': [{'name': 'Azoxystrobin', 'description': 'Fungicide', 'dosage': '1 ml/L', 'application_method': 'Spray', 'cost_estimate': '450', 'safety_precautions': ['Wear gloves']}],
        'schedule': [{'day': 1, 'action': 'Spray', 'notes': ''}, {'day': 14, 'action': 'Repeat spray', 'notes': ''}]
    },
    'powdery_mildew': {
        'organic': [{'name': 'Potassium bicarbonate', 'description': 'Baking soda solution', 'dosage': '1 tbsp/gal', 'application_method': 'Spray', 'cost_estimate': '50', 'safety_precautions': []}],
        'chemical': [{'name': 'Myclobutanil', 'description': 'Systemic chemical fungicide', 'dosage': '1.5 ml/L', 'application_method': 'Spray', 'cost_estimate': '400', 'safety_precautions': ['Wear mask']}],
        'schedule': [{'day': 1, 'action': 'Initial spray', 'notes': 'Early morning'}, {'day': 7, 'action': 'Check and respray', 'notes': ''}]
    },
    'rust': {
        'organic': [{'name': 'Sulfur dust', 'description': 'Sulfur dusting', 'dosage': 'As needed', 'application_method': 'Dusting', 'cost_estimate': '100', 'safety_precautions': ['Wear mask']}],
        'chemical': [{'name': 'Tebuconazole', 'description': 'Fungicide', 'dosage': '1 ml/L', 'application_method': 'Spray', 'cost_estimate': '550', 'safety_precautions': ['Wear gloves', 'Wash hands after use']}],
        'schedule': [{'day': 1, 'action': 'Application', 'notes': ''}, {'day': 14, 'action': 'Reapply', 'notes': ''}]
    },
    'bacterial_wilt': {
        'organic': [{'name': 'Pseudomonas fluorescens', 'description': 'Bio-agent', 'dosage': '10g/L', 'application_method': 'Soil drench', 'cost_estimate': '300', 'safety_precautions': []}],
        'chemical': [{'name': 'Copper oxychloride', 'description': 'Retards spread', 'dosage': '3g/L', 'application_method': 'Soil drench', 'cost_estimate': '400', 'safety_precautions': ['Wear gloves']}],
        'schedule': [{'day': 1, 'action': 'Soil drench', 'notes': 'Around roots'}, {'day': 15, 'action': 'Second drench', 'notes': ''}]
    },
    'mosaic_virus': {
        'organic': [{'name': 'Neem oil', 'description': 'Insecticidal soap to suppress vectors', 'dosage': '5 ml/L', 'application_method': 'Foliar spray', 'cost_estimate': '150', 'safety_precautions': []}],
        'chemical': [{'name': 'Imidacloprid', 'description': 'Systemic insecticide for vectors', 'dosage': '0.5 ml/L', 'application_method': 'Spray', 'cost_estimate': '350', 'safety_precautions': ['Wear mask', 'Keep away from bees']}],
        'schedule': [{'day': 1, 'action': 'Vector control', 'notes': 'Spray thoroughly'}]
    },
    'healthy': {
        'organic': [],
        'chemical': [],
        'schedule': []
    }
}

class TreatmentEngine:
    def __init__(self):
        self.quantum_optimizer = QuantumTreatmentOptimizer() if QuantumTreatmentOptimizer else None
    
    def recommend(self, disease, crop, severity, severity_percentage):
        disease_key = disease.lower().replace(' ', '_')
        details = TREATMENT_DETAILS.get(disease_key, {
            'organic': [{'name': 'Neem Oil', 'description': 'General organic treatment', 'dosage': '3-5 ml/L', 'application_method': 'Foliar spray', 'cost_estimate': '150', 'safety_precautions': []}],
            'chemical': [{'name': 'Broad Spectrum Fungicide/Insecticide', 'description': 'Standard treatment', 'dosage': 'As per label', 'application_method': 'Spray', 'cost_estimate': '300', 'safety_precautions': ['Wear protective gear']}],
            'schedule': [{'day': 1, 'action': 'Apply treatment', 'notes': ''}]
        })
        
        if self.quantum_optimizer:
            try:
                self.quantum_optimizer.optimize(disease, severity)
            except:
                pass
                
        return {
            'organic_treatments': details.get('organic', []),
            'chemical_treatments': details.get('chemical', []),
            'application_schedule': details.get('schedule', []),
            'recovery_estimation': '7-14 days',
            'preventive_actions': ['Crop rotation', 'Proper spacing', 'Ensure good field hygiene'],
            'cost_estimation': {
                'organic_total': sum(float(x.get('cost_estimate', 0)) for x in details.get('organic', [])), 
                'chemical_total': sum(float(x.get('cost_estimate', 0)) for x in details.get('chemical', [])), 
                'currency': 'INR'
            },
            'safety_precautions': list(set(p for x in details.get('organic', []) + details.get('chemical', []) for p in x.get('safety_precautions', [])))
        }
