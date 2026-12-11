import cv2
import numpy as np
import base64

class SeverityAnalyzer:
    def analyze(self, image_path):
        img = cv2.imread(image_path)
        if img is None:
            return {
                "severity_level": "Unknown", 
                "severity_percentage": 0.0,
                "heatmap_base64": "",
                "contour_count": 0,
                "avg_contour_area": 0.0,
                "diseased_pixel_ratio": 0.0
            }
            
        hsv = cv2.cvtColor(img, cv2.COLOR_BGR2HSV)
        
        # Disease mask (brown/yellow/dark spots)
        lower_diseased = np.array([10, 40, 40])
        upper_diseased = np.array([30, 255, 255])
        mask = cv2.inRange(hsv, lower_diseased, upper_diseased)
        
        # Calculate areas
        diseased_pixels = cv2.countNonZero(mask)
        total_pixels = img.shape[0] * img.shape[1]
        
        # Green mask for leaf area estimation
        lower_green = np.array([35, 40, 40])
        upper_green = np.array([85, 255, 255])
        mask_green = cv2.inRange(hsv, lower_green, upper_green)
        green_pixels = cv2.countNonZero(mask_green)
        
        total_leaf_pixels = diseased_pixels + green_pixels
        if total_leaf_pixels == 0:
            severity_percentage = 0.0
        else:
            severity_percentage = (diseased_pixels / total_leaf_pixels) * 100
            
        # Generate heatmap
        heatmap = cv2.applyColorMap(mask, cv2.COLORMAP_JET)
        heatmap_overlay = cv2.addWeighted(img, 0.6, heatmap, 0.4, 0)
        _, buffer = cv2.imencode('.jpg', heatmap_overlay)
        heatmap_base64 = base64.b64encode(buffer).decode('utf-8')
        
        if severity_percentage < 5:
            severity_level = "Very Low"
        elif severity_percentage < 15:
            severity_level = "Low"
        elif severity_percentage < 30:
            severity_level = "Moderate"
        elif severity_percentage < 50:
            severity_level = "High"
        else:
            severity_level = "Critical"
            
        contours, _ = cv2.findContours(mask, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
        contour_count = len(contours)
        avg_contour_area = sum(cv2.contourArea(c) for c in contours) / contour_count if contour_count > 0 else 0
        diseased_pixel_ratio = diseased_pixels / total_pixels
        
        return {
            "severity_level": severity_level,
            "severity_percentage": round(severity_percentage, 2),
            "heatmap_base64": heatmap_base64,
            "contour_count": contour_count,
            "avg_contour_area": round(avg_contour_area, 2),
            "diseased_pixel_ratio": round(diseased_pixel_ratio, 4)
        }
