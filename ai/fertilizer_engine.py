class FertilizerEngine:
    NPK_REQUIREMENTS = {
        'tomato': {'seedling': {'N':60,'P':80,'K':60}, 'vegetative': {'N':120,'P':80,'K':100}, 'flowering': {'N':100,'P':120,'K':140}},
        'potato': {'seedling': {'N':50,'P':70,'K':50}, 'vegetative': {'N':100,'P':70,'K':90}, 'flowering': {'N':90,'P':90,'K':130}},
        'rice': {'seedling': {'N':40,'P':30,'K':30}, 'vegetative': {'N':80,'P':40,'K':40}, 'flowering': {'N':60,'P':50,'K':60}},
        'corn': {'seedling': {'N':50,'P':40,'K':40}, 'vegetative': {'N':100,'P':50,'K':80}, 'flowering': {'N':80,'P':60,'K':100}},
        'wheat': {'seedling': {'N':40,'P':30,'K':30}, 'vegetative': {'N':90,'P':40,'K':50}, 'flowering': {'N':70,'P':50,'K':60}},
        'cotton': {'seedling': {'N':30,'P':40,'K':30}, 'vegetative': {'N':80,'P':50,'K':60}, 'flowering': {'N':60,'P':60,'K':90}}
    }
    
    MICRONUTRIENTS = {
        'tomato': ['Calcium (Ca)', 'Magnesium (Mg)', 'Boron (B)', 'Zinc (Zn)'],
        'potato': ['Magnesium (Mg)', 'Zinc (Zn)', 'Manganese (Mn)'],
        'rice': ['Zinc (Zn)', 'Iron (Fe)'],
        'default': ['Calcium (Ca)', 'Magnesium (Mg)', 'Zinc (Zn)']
    }
    
    ORGANIC_FERTILIZERS = {
        'tomato': 'Well-decomposed farmyard manure (FYM) at 20-25 tonnes/hectare, Vermicompost.',
        'potato': 'Compost and green manure before planting.',
        'rice': 'Green manure crops (Sesbania) incorporated before transplanting.',
        'default': 'Farmyard manure (FYM) at 10-15 tonnes/hectare.'
    }
    
    def recommend(self, crop, growth_stage, disease=None, soil_condition=None):
        crop = crop.lower()
        growth_stage = growth_stage.lower()
        
        npk = self.NPK_REQUIREMENTS.get(crop, self.NPK_REQUIREMENTS['tomato']).get(growth_stage, {'N':100,'P':100,'K':100})
        
        if disease and disease.lower() != 'healthy':
            npk['K'] = int(npk['K'] * 1.2) # Increase K for disease resistance
            
        return {
            'npk': npk,
            'micronutrients': self.MICRONUTRIENTS.get(crop, self.MICRONUTRIENTS['default']),
            'organic_fertilizer': self.ORGANIC_FERTILIZERS.get(crop, self.ORGANIC_FERTILIZERS['default']),
            'application_interval': 'Every 14-21 days depending on growth stage',
            'application_method': 'Basal dose followed by top dressing and foliar spray',
            'notes': 'Adjust baseline values according to local soil test results and actual crop vigor.'
        }
