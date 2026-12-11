import threading, time, json, sys, os

# Add the AI package path
sys.path.append('C:/Users/DELL/Downloads/quantum-vision-main/quantum-vision-main/ai')

from app import app, _framework, class_labels

def start_server():
    # Run Flask without reloader and without debug for thread safety
    app.run(host='127.0.0.1', port=8000, debug=False, use_reloader=False)

# Start server in background thread
server_thread = threading.Thread(target=start_server)
server_thread.daemon = True
server_thread.start()
# Give it a moment to start
time.sleep(3)

import requests
results = {}

# 1. Health check
try:
    r = requests.get('http://127.0.0.1:8000/health')
    results['/health'] = {'status_code': r.status_code, 'json': r.json()}
except Exception as e:
    results['/health'] = {'error': str(e)}

# 2. Predict endpoint (POST with image)
image_path = 'C:/Users/DELL/Downloads/quantum-vision-main/quantum-vision-main/assets/diseased_leaf.jpg'
try:
    with open(image_path, 'rb') as f:
        files = {'image': ('diseased_leaf.jpg', f, 'image/jpeg')}
        data = {'crop': 'tomato'}
        r = requests.post('http://127.0.0.1:8000/predict', files=files, data=data)
        results['/predict'] = {'status_code': r.status_code, 'json': r.json()}
except Exception as e:
    results['/predict'] = {'error': str(e)}

# 3. Pest identify (POST with image)
try:
    with open(image_path, 'rb') as f:
        files = {'image': ('diseased_leaf.jpg', f, 'image/jpeg')}
        r = requests.post('http://127.0.0.1:8000/pest/identify', files=files)
        results['/pest/identify'] = {'status_code': r.status_code, 'json': r.json()}
except Exception as e:
    results['/pest/identify'] = {'error': str(e)}

# 4. Weather risk GET
try:
    r = requests.get('http://127.0.0.1:8000/weather/risk?lat=11.0&lon=76.9')
    results['/weather/risk (GET)'] = {'status_code': r.status_code, 'json': r.json()}
except Exception as e:
    results['/weather/risk (GET)'] = {'error': str(e)}

# 5. Quantum visualize POST
try:
    r = requests.post('http://127.0.0.1:8000/quantum/visualize', json={'scan_id': 'test123'})
    results['/quantum/visualize'] = {'status_code': r.status_code, 'json': r.json()}
except Exception as e:
    results['/quantum/visualize'] = {'error': str(e)}

print(json.dumps(results, indent=2))
