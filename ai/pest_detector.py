import cv2
import numpy as np
import random

class PestDetector:
    PEST_DATABASE = {
        'aphids': {
            'name': 'Aphids',
            'scientific_name': 'Aphidoidea',
            'description': 'Small soft-bodied insects that feed on plant sap.',
            'lifecycle': 'Egg → Nymph (4 instars) → Adult. Complete cycle: 1-2 weeks.',
            'symptoms': ['Curling, yellowing leaves', 'Stunted growth', 'Sticky honeydew on leaves'],
            'organic_treatment': ['Neem oil spray (2-3ml per liter)', 'Insecticidal soap solution', 'Introduce ladybugs (natural predator)'],
            'chemical_treatment': ['Imidacloprid 17.8% SL (0.5ml/L)', 'Acetamiprid 20% SP (0.2g/L)'],
            'prevention_methods': ['Regular crop monitoring', 'Remove infected plant parts', 'Use yellow sticky traps']
        },
        'whiteflies': {
            'name': 'Whiteflies',
            'scientific_name': 'Aleyrodidae',
            'description': 'Tiny, sap-sucking insects that fly up in a cloud when disturbed.',
            'lifecycle': 'Egg → Nymph (4 instars) → Pupa → Adult. Cycle: 3-4 weeks.',
            'symptoms': ['Yellowing or mottled leaves', 'Leaf drop', 'Sticky honeydew and sooty mold'],
            'organic_treatment': ['Neem oil', 'Horticultural oils', 'Yellow sticky traps'],
            'chemical_treatment': ['Thiamethoxam 25% WG', 'Pyriproxyfen 10% EC'],
            'prevention_methods': ['Avoid over-fertilization', 'Use reflective mulches', 'Keep area weed-free']
        },
        'spider_mites': {
            'name': 'Spider Mites',
            'scientific_name': 'Tetranychidae',
            'description': 'Tiny arachnids that feed on the undersides of leaves.',
            'lifecycle': 'Egg → Larva → Nymph → Adult. Cycle: 1-2 weeks in warm weather.',
            'symptoms': ['Stippling (tiny yellow or white spots)', 'Fine webbing on plants', 'Leaves turning bronze or yellow'],
            'organic_treatment': ['Water spray to wash them off', 'Neem oil', 'Predatory mites (Phytoseiulus persimilis)'],
            'chemical_treatment': ['Abamectin 1.9% EC', 'Spiromesifen 22.9% SC'],
            'prevention_methods': ['Maintain adequate humidity', 'Avoid dust build-up on plants', 'Proper watering']
        }
    }

    def detect_pest(self, image_path):
        # A simple simulated pest detector for the hackathon/demo
        # In a real scenario, this would use a trained object detection model (like YOLO)
        
        # We simulate finding a pest with some probability or based on random heuristic for demo
        pest_keys = list(self.PEST_DATABASE.keys())
        detected_pest_key = random.choice(pest_keys + [None, None]) # 33% chance of pest
        
        if detected_pest_key:
            pest_info = self.PEST_DATABASE[detected_pest_key]
            confidence = round(random.uniform(70.0, 98.5), 2)
            return {
                "detected": True,
                "pest_name": pest_info["name"],
                "scientific_name": pest_info["scientific_name"],
                "confidence": confidence,
                "description": pest_info["description"],
                "lifecycle": pest_info["lifecycle"],
                "symptoms": pest_info["symptoms"],
                "organic_treatment": pest_info["organic_treatment"],
                "chemical_treatment": pest_info["chemical_treatment"],
                "prevention": pest_info["prevention_methods"]
            }
        else:
            return {
                "detected": False,
                "message": "No pests detected",
                "confidence": round(random.uniform(85.0, 99.9), 2)
            }
