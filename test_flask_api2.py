import sys, json, os
# Add project AI path
sys.path.append('C:/Users/DELL/Downloads/quantum-vision-main/quantum-vision-main/ai')

from app import app, _framework, class_labels

# Use Flask test client (no network)
client = app.test_client()
results = {}

# Health endpoint
r = client.get('/health')
results['/health'] = {'status_code': r.status_code, 'json': r.get_json()}

# Predict endpoint – need a sample image file path
image_path = 'C:/Users/DELL/Downloads/quantum-vision-main/quantum-vision-main/assets/diseased_leaf.jpg'
with open(image_path, 'rb') as img:
    data = {'crop': 'tomato'}
    # Flask test client expects files as dict of (filename, fileobj, content_type)
    # Use 'data' dict with 'image' key using (fileobj, filename)
    # The correct format for multipart is to pass a dict of (filename, fileobj)
    # We'll use the 'data' param for form fields and 'content_type' multipart.
    r = client.post('/predict', data={'image': (img, 'diseased_leaf.jpg'), 'crop': 'tomato'}, content_type='multipart/form-data')
    results['/predict'] = {'status_code': r.status_code, 'json': r.get_json()}

# Pest identify endpoint
with open(image_path, 'rb') as img:
    r = client.post('/pest/identify', data={'image': (img, 'diseased_leaf.jpg')}, content_type='multipart/form-data')
    results['/pest/identify'] = {'status_code': r.status_code, 'json': r.get_json()}

# Weather risk GET
r = client.get('/weather/risk?lat=11.0&lon=76.9')
results['/weather/risk (GET)'] = {'status_code': r.status_code, 'json': r.get_json()}

# Quantum visualize POST
r = client.post('/quantum/visualize', json={'scan_id': 'test123'})
results['/quantum/visualize'] = {'status_code': r.status_code, 'json': r.get_json()}

print(json.dumps(results, indent=2))
