/**
 * Quantum Vision - Core Frontend Controller (SPA Router & Interactivity)
 */

document.addEventListener('DOMContentLoaded', () => {
  // --- STATE MANAGEMENT ---
  const state = {
    isAuthenticated: true, // Start logged in for seamless demo review
    currentUser: {
      name: 'Dr. V. Selvaraj',
      email: 'selvaraj@agric.gov',
      role: 'officer',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=100'
    },
    selectedCrop: 'tomato',
    selectedImage: null,
    selectedImageName: '',
    isCameraActive: false,
    historyList: [...QUANTUM_DATA.history],
    charts: {} // Store chart instances to destroy/re-render cleanly
  };

  // --- SPA ROUTER ---
  const routes = {
    'landing': 'landing-view',
    'login': 'login-view',
    'register': 'register-view',
    'forgot': 'forgot-view',
    'dashboard': 'dashboard-view',
    'detect': 'detect-view',
    'result': 'result-view',
    'history': 'history-view',
    'analytics': 'analytics-view',
    'admin': 'admin-view',
    'tech': 'tech-view'
  };

  function navigateTo(route) {
    const viewId = routes[route] || 'landing-view';
    
    // Hide all views
    document.querySelectorAll('.view-section').forEach(view => {
      view.classList.remove('active');
    });

    // Show current view
    const targetView = document.getElementById(viewId);
    if (targetView) {
      targetView.classList.add('active');
    }

    // Update active nav links
    document.querySelectorAll('.nav-link').forEach(link => {
      link.classList.remove('active');
      if (link.getAttribute('href') === `#/${route}`) {
        link.classList.add('active');
      }
    });

    // Handle view-specific initializations
    if (route === 'dashboard') {
      initDashboardCharts();
      renderDashboardRecentTable();
    } else if (route === 'analytics') {
      initAnalyticsCharts();
    } else if (route === 'admin') {
      initAdminCharts();
    }

    // Scroll to top of view
    window.scrollTo(0, 0);
  }

  // Monitor URL Hash Changes
  window.addEventListener('hashchange', () => {
    const hash = window.location.hash.substring(2) || 'landing';
    navigateTo(hash);
  });

  // Initial routing
  const initialHash = window.location.hash.substring(2) || 'landing';
  navigateTo(initialHash);

  // --- INTERACTION: USER NAV PROFILE ---
  const loginNavBtn = document.getElementById('login-nav-btn');
  const userDisplayName = document.getElementById('user-display-name');
  
  function updateAuthUI() {
    if (state.isAuthenticated) {
      loginNavBtn.style.display = 'none';
      userDisplayName.style.display = 'inline';
      userDisplayName.textContent = state.currentUser.name;
    } else {
      loginNavBtn.style.display = 'inline-block';
      userDisplayName.style.display = 'none';
    }
  }
  updateAuthUI();

  // --- MOCK AUTH FORMS ---
  const loginForm = document.getElementById('login-form');
  if (loginForm) {
    loginForm.addEventListener('submit', (e) => {
      e.preventDefault();
      state.isAuthenticated = true;
      state.currentUser = {
        name: 'Dr. V. Selvaraj',
        email: document.getElementById('login-email').value || 'farmer@quantumvision.com',
        role: 'farmer',
        avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=100'
      };
      updateAuthUI();
      window.location.hash = '#/dashboard';
    });
  }

  const registerForm = document.getElementById('register-form');
  if (registerForm) {
    registerForm.addEventListener('submit', (e) => {
      e.preventDefault();
      state.isAuthenticated = true;
      state.currentUser = {
        name: document.getElementById('reg-name').value || 'Agri User',
        email: document.getElementById('reg-email').value,
        role: document.getElementById('reg-role').value,
        avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=100'
      };
      updateAuthUI();
      window.location.hash = '#/dashboard';
    });
  }

  const forgotForm = document.getElementById('forgot-form');
  if (forgotForm) {
    forgotForm.addEventListener('submit', (e) => {
      e.preventDefault();
      alert('Security token recovery mail has been generated. Please check your inbox.');
      window.location.hash = '#/login';
    });
  }

  // --- NOTIFICATION DRAWER ---
  const notifToggleBtn = document.getElementById('notif-toggle-btn');
  const notifCloseBtn = document.getElementById('notif-close-btn');
  const notificationDrawer = document.getElementById('notification-drawer');
  const notifBadge = document.getElementById('notif-badge');

  notifToggleBtn.addEventListener('click', () => {
    notificationDrawer.classList.toggle('open');
    notifBadge.style.display = 'none'; // Mark all read
  });

  notifCloseBtn.addEventListener('click', () => {
    notificationDrawer.classList.remove('open');
  });

  // --- RENDER SUPPORTED CROPS SELECTOR ---
  const cropGrid = document.getElementById('crop-selector-grid');
  if (cropGrid) {
    QUANTUM_DATA.crops.forEach(crop => {
      const cropCard = document.createElement('div');
      cropCard.className = `crop-item ${crop.id === state.selectedCrop ? 'selected' : ''}`;
      cropCard.dataset.id = crop.id;
      cropCard.innerHTML = `
        <span class="crop-item-icon">${crop.icon}</span>
        <span style="font-size: 0.8rem; font-weight: 500;">${crop.name}</span>
      `;
      cropGrid.appendChild(cropCard);

      cropCard.addEventListener('click', () => {
        document.querySelectorAll('.crop-item').forEach(c => c.classList.remove('selected'));
        cropCard.classList.add('selected');
        state.selectedCrop = crop.id;
      });
    });
  }

  // --- FILE UPLOADER & WEB CAMERA CONTROLLER ---
  const fileInput = document.getElementById('leaf-file-input');
  const browseBtn = document.getElementById('btn-browse-file');
  const dropzone = document.getElementById('leaf-upload-dropzone');
  
  const camContainer = document.getElementById('leaf-camera-container');
  const camPreview = document.getElementById('simulated-camera-preview');
  const shutterBtn = document.getElementById('btn-shutter-snap');
  
  const previewContainer = document.getElementById('leaf-preview-container');
  const previewImg = document.getElementById('leaf-preview-img');
  const clearPreviewBtn = document.getElementById('btn-clear-preview');
  
  const toggleCamBtn = document.getElementById('btn-toggle-camera');
  const toggleUploadBtn = document.getElementById('btn-toggle-upload');
  
  const runAnalysisBtn = document.getElementById('btn-trigger-analysis');
  const scanLaserLine = document.getElementById('scanning-laser-line-element');

  function handleFileSelected(file, customUrl = null) {
    state.selectedImage = customUrl || URL.createObjectURL(file);
    state.selectedImageName = file ? file.name : 'camera_specimen.jpg';
    
    // Switch to preview mode
    dropzone.style.display = 'none';
    camContainer.style.display = 'none';
    previewContainer.style.display = 'block';
    previewImg.src = state.selectedImage;

    runAnalysisBtn.removeAttribute('disabled');
  }

  if (browseBtn && fileInput) {
    browseBtn.addEventListener('click', () => fileInput.click());
    fileInput.addEventListener('change', (e) => {
      if (e.target.files.length > 0) {
        handleFileSelected(e.target.files[0]);
      }
    });
  }

  // Drag & drop handlers
  if (dropzone) {
    dropzone.addEventListener('dragover', (e) => {
      e.preventDefault();
      dropzone.classList.add('dragover');
    });
    dropzone.addEventListener('dragleave', () => {
      dropzone.classList.remove('dragover');
    });
    dropzone.addEventListener('drop', (e) => {
      e.preventDefault();
      dropzone.classList.remove('dragover');
      if (e.dataTransfer.files.length > 0) {
        handleFileSelected(e.dataTransfer.files[0]);
      }
    });
  }

  // Toggle Camera vs Upload
  if (toggleCamBtn && toggleUploadBtn) {
    toggleCamBtn.addEventListener('click', () => {
      dropzone.style.display = 'none';
      previewContainer.style.display = 'none';
      camContainer.style.display = 'block';
      toggleCamBtn.style.display = 'none';
      toggleUploadBtn.style.display = 'inline-flex';
      
      // Simulate live camera feed loading
      camPreview.innerHTML = `
        <div style="text-align: center;">
          <div class="processing-spinner" style="margin-bottom: 10px;"></div>
          <span style="font-size: 0.85rem; color: var(--text-secondary);">Accessing optical micro-sensor...</span>
        </div>
      `;
      
      setTimeout(() => {
        camPreview.innerHTML = `
          <img src="assets/diseased_leaf.jpg" style="width: 100%; height: 100%; object-fit: cover;" alt="Live camera feed simulation">
          <div class="hero-scan-overlay" style="background: rgba(6, 182, 212, 0.4); box-shadow: 0 0 10px var(--neon-blue);"></div>
        `;
      }, 1500);
    });

    toggleUploadBtn.addEventListener('click', () => {
      camContainer.style.display = 'none';
      previewContainer.style.display = 'none';
      dropzone.style.display = 'flex';
      toggleUploadBtn.style.display = 'none';
      toggleCamBtn.style.display = 'inline-flex';
      runAnalysisBtn.setAttribute('disabled', 'true');
    });
  }

  // Shutter snap simulation
  if (shutterBtn) {
    shutterBtn.addEventListener('click', () => {
      // Mock captured image using diseased leaf
      state.selectedImage = 'assets/diseased_leaf.jpg';
      state.selectedImageName = 'micro_sensor_capture.jpg';
      
      camContainer.style.display = 'none';
      previewContainer.style.display = 'block';
      previewImg.src = state.selectedImage;
      runAnalysisBtn.removeAttribute('disabled');
    });
  }

  // Clear preview
  if (clearPreviewBtn) {
    clearPreviewBtn.addEventListener('click', () => {
      state.selectedImage = null;
      state.selectedImageName = '';
      previewContainer.style.display = 'none';
      runAnalysisBtn.setAttribute('disabled', 'true');
      
      if (toggleUploadBtn.style.display === 'inline-flex') {
        camContainer.style.display = 'block';
      } else {
        dropzone.style.display = 'flex';
      }
    });
  }

  // Prototype Preloaded Specimen Loaders
  const btnLoadHealthy = document.getElementById('demo-load-healthy');
  const btnLoadDiseased = document.getElementById('demo-load-diseased');
  if (btnLoadHealthy && btnLoadDiseased) {
    btnLoadHealthy.addEventListener('click', () => {
      handleFileSelected(null, 'assets/healthy_leaf.jpg');
    });
    btnLoadDiseased.addEventListener('click', () => {
      handleFileSelected(null, 'assets/diseased_leaf.jpg');
    });
  }

  // --- DIAGNOSTIC PIPELINE TIMELINE SYSTEM ---
  const API_BASE = 'http://localhost:5000';
  const pipelineWrapper = document.getElementById('detection-workflow-wrapper');
  const pipelineSpinner = document.getElementById('pipeline-general-spinner');
  const pipelineIndicator = document.getElementById('pipeline-status-indicator');
  const nodes = ['img', 'preprocess', 'quantum', 'ai', 'predict', 'severity', 'treatment', 'sync'];

  // Helper to resolve the active image data into a uploadable File/Blob specimen
  async function getImageBlob() {
    if (fileInput.files.length > 0) {
      return fileInput.files[0];
    } else if (state.selectedImage) {
      try {
        const response = await fetch(state.selectedImage);
        const blob = await response.blob();
        return new File([blob], state.selectedImageName || 'leaf_specimen.jpg', { type: 'image/jpeg' });
      } catch (e) {
        console.error('[Specimen Ingestion] Failed to resolve image blob:', e);
      }
    }
    return null;
  }

  if (runAnalysisBtn) {
    runAnalysisBtn.addEventListener('click', async () => {
      // Disable buttons
      runAnalysisBtn.setAttribute('disabled', 'true');
      clearPreviewBtn.style.display = 'none';
      
      // Open pipeline drawer
      pipelineWrapper.style.display = 'block';
      pipelineSpinner.style.display = 'block';
      scanLaserLine.style.display = 'block';

      // Clear all active node classes
      nodes.forEach(node => {
        const el = document.getElementById(`node-${node}`);
        if (el) el.className = 'workflow-node';
      });

      // Dispatch async HTTP API request to Flask in parallel with timeline animation
      const apiPromise = (async () => {
        try {
          const file = await getImageBlob();
          if (!file) throw new Error('No leaf image specimen found.');

          const formData = new FormData();
          formData.append('image', file);
          formData.append('crop', state.selectedCrop);

          console.log(`[API] Ingesting specimen: ${file.name}, target crop: ${state.selectedCrop}`);
          const res = await fetch(`${API_BASE}/predict`, {
            method: 'POST',
            body: formData
          });

          if (!res.ok) {
            throw new Error(`API error: ${res.status} ${res.statusText}`);
          }
          const data = await res.json();
          console.log('[API] Diagnostic result resolved:', data);
          return data;
        } catch (err) {
          console.warn('[API] Connection failed. Falling back to offline client simulator:', err);
          return null; // Signals fallback should run
        }
      })();

      // Run sequential state activations
      let step = 0;
      
      function runPipelineStep() {
        if (step > 0) {
          const prevEl = document.getElementById(`node-${nodes[step - 1]}`);
          if (prevEl) prevEl.className = 'workflow-node completed';
        }

        if (step < nodes.length) {
          const currentId = nodes[step];
          const currEl = document.getElementById(`node-${currentId}`);
          if (currEl) currEl.className = 'workflow-node active';

          // Update message
          switch(currentId) {
            case 'img': pipelineIndicator.textContent = 'INGESTING SPECTRAL SPECIMEN DATA'; break;
            case 'preprocess': pipelineIndicator.textContent = 'FILTERING CHROMATIC CHROMOSOME REFRACTIVE INDICES'; break;
            case 'quantum': pipelineIndicator.textContent = 'PRODUCING HILBERT SPACE FEATURAL STATE VECTORS'; break;
            case 'ai': pipelineIndicator.textContent = 'AI CONVOLUTION CELLULAR LAYER CLASSIFICATION'; break;
            case 'predict': pipelineIndicator.textContent = 'EVALUATING CLASS PROBABILITIES AND PATHOGENS'; break;
            case 'severity': pipelineIndicator.textContent = 'RUNNING SEGMENTATION OF DECAYED REGIONS'; break;
            case 'treatment': pipelineIndicator.textContent = 'GENERATING REMEDIATION AND FERTILIZATION MAP'; break;
            case 'sync': pipelineIndicator.textContent = 'SYNCHRONIZING SECURE BLOCKCHAIN FARM DATABASE'; break;
          }

          step++;
          setTimeout(runPipelineStep, 700);
        } else {
          // Completed pipeline visual phases. Wait for API to finish, then draw results
          pipelineIndicator.textContent = 'FINALIZING NEURAL DIAGNOSTIC SYNC...';
          
          apiPromise.then(apiData => {
            if (apiData) {
              renderApiReport(apiData);
            } else {
              // Trigger client side simulation fallback
              generateDiagnosticReport();
            }
          });
        }
      }

      runPipelineStep();
    });
  }

  // Populate Result Page UI utilizing Flask API response data
  function renderApiReport(apiData) {
    // Hide pipeline and uploader controls
    pipelineWrapper.style.display = 'none';
    pipelineSpinner.style.display = 'none';
    scanLaserLine.style.display = 'none';
    clearPreviewBtn.style.display = 'block';

    const reportId = `QV-2026-${Math.floor(1000 + Math.random() * 9000)}`;
    const dateStr = new Date().toISOString().replace('T', ' ').substring(0, 16);

    const isHealthy = apiData.is_healthy;
    const cropMeta = QUANTUM_DATA.crops.find(c => c.id === state.selectedCrop);

    // Create history entry
    const newReport = {
      id: reportId,
      cropId: state.selectedCrop,
      cropName: cropMeta ? cropMeta.name : 'Unknown Crop',
      diseaseId: apiData.disease_id || (isHealthy ? 'healthy' : 'early_blight'),
      diseaseName: apiData.disease,
      date: dateStr,
      severity: apiData.severity,
      confidence: apiData.confidence,
      status: isHealthy ? 'Healthy' : 'Diagnosed',
      image: state.selectedImage
    };

    state.historyList.unshift(newReport);

    // Update Result Page UI
    document.getElementById('result-specimen-id').textContent = `Report ID: ${reportId}`;
    document.getElementById('result-specimen-crop').textContent = `Crop Specimen: ${cropMeta ? cropMeta.name : 'Crop'}`;
    document.getElementById('result-specimen-img-view').src = state.selectedImage;

    const bBox = document.getElementById('result-bounding-box');
    if (!isHealthy) {
      bBox.style.display = 'block';
      bBox.style.top = '35%';
      bBox.style.left = '40%';
      bBox.style.width = '30%';
      bBox.style.height = '30%';
    } else {
      bBox.style.display = 'none';
    }

    document.getElementById('result-disease-name').textContent = apiData.disease;
    document.getElementById('result-scientific-name').textContent = apiData.scientific_name || 'N/A';
    
    const statusBadge = document.getElementById('result-status-badge');
    if (isHealthy) {
      statusBadge.className = 'result-status status-healthy';
      statusBadge.textContent = 'HEALTHY SPECIMEN';
    } else {
      statusBadge.className = 'result-status status-diseased';
      statusBadge.textContent = 'PATHOLOGY DETECTED';
    }

    document.getElementById('result-confidence-val').textContent = `${apiData.confidence}%`;
    
    const sevBadge = document.getElementById('result-severity-badge');
    sevBadge.textContent = apiData.severity.toUpperCase();
    sevBadge.className = `severity-pill sev-${apiData.severity.toLowerCase()}`;

    document.getElementById('result-affected-area').textContent = apiData.affected_area || '0.0%';
    
    // Quantum details
    const qfs = (0.8 + Math.random() * 0.18).toFixed(3);
    const qStateVal = isHealthy ? 'OPTIMAL' : 'ANOMALY DETECTED';
    document.getElementById('result-quantum-score').textContent = `${qfs} QFS`;
    document.getElementById('result-quantum-opt-state').textContent = `${qStateVal} (${(apiData.confidence - 2).toFixed(1)}%)`;
    document.getElementById('result-quantum-vector').textContent = `|ψ⟩ = ${(0.8 + Math.random()*0.15).toFixed(2)}|0⟩ + ${(0.2 + Math.random()*0.15).toFixed(2)}|1⟩`;
    document.getElementById('result-ai-explanation').textContent = apiData.symptoms;

    // Treatments setup
    document.getElementById('treatment-recovery-eta').textContent = `Estimated Recovery: ${apiData.recovery}`;
    document.getElementById('treat-organic').textContent = apiData.organic;
    document.getElementById('treat-chemical').textContent = apiData.treatment;
    document.getElementById('treat-preventive').textContent = apiData.prevention;
    document.getElementById('treat-watering').textContent = 'Water early morning at the base only. Maintain moderate soil moisture.';
    document.getElementById('treat-fertilizer').textContent = apiData.fertilizer;
    document.getElementById('treat-pesticide').textContent = apiData.treatment;
    document.getElementById('treat-expert').textContent = 'Always prune low-hanging leaves first to block soil-splash spores.';

    // Direct user to result view
    window.location.hash = '#/result';
    
    // Re-enable run btn
    runAnalysisBtn.removeAttribute('disabled');
  }

  // Backup mock calculation if API is offline
  function generateDiagnosticReport() {
    // Hide pipeline and uploader controls
    pipelineWrapper.style.display = 'none';
    pipelineSpinner.style.display = 'none';
    scanLaserLine.style.display = 'none';
    clearPreviewBtn.style.display = 'block';
    
    // Choose outcome depending on image loaded
    const isHealthy = state.selectedImage.includes('healthy');
    const cropId = state.selectedCrop;
    const cropMeta = QUANTUM_DATA.crops.find(c => c.id === cropId);

    let diseaseId = 'early_blight'; // Default for diseased
    if (isHealthy) {
      diseaseId = 'healthy';
    } else {
      // Pick disease depending on crop type
      if (cropId === 'potato') diseaseId = 'late_blight';
      else if (cropId === 'chili') diseaseId = 'mosaic_virus';
      else if (cropId === 'banana') diseaseId = 'bacterial_wilt';
      else if (cropId === 'wheat') diseaseId = 'powdery_mildew';
      else if (cropId === 'corn') diseaseId = 'rust';
      else if (cropId === 'cotton') diseaseId = 'leaf_spot';
    }

    const diseaseMeta = QUANTUM_DATA.diseases[diseaseId];
    const reportId = `QV-2026-${Math.floor(1000 + Math.random() * 9000)}`;
    const dateStr = new Date().toISOString().replace('T', ' ').substring(0, 16);

    // Confidence and Severity setup
    const confidence = isHealthy ? (98.0 + Math.random() * 1.9) : (85.0 + Math.random() * 14.5);
    const affectedArea = isHealthy ? '0.0%' : `${(10.0 + Math.random() * 30.0).toFixed(1)}%`;
    const severity = isHealthy ? 'Low' : (confidence > 93 ? 'High' : 'Medium');

    // Create history entry
    const newReport = {
      id: reportId,
      cropId: cropId,
      cropName: cropMeta ? cropMeta.name : 'Unknown Crop',
      diseaseId: diseaseId,
      diseaseName: diseaseMeta.name,
      date: dateStr,
      severity: severity,
      confidence: parseFloat(confidence.toFixed(1)),
      status: isHealthy ? 'Healthy' : 'Diagnosed',
      image: state.selectedImage
    };

    state.historyList.unshift(newReport);

    // Update Result Page UI
    document.getElementById('result-specimen-id').textContent = `Report ID: ${reportId}`;
    document.getElementById('result-specimen-crop').textContent = `Crop Specimen: ${cropMeta ? cropMeta.name : 'Crop'}`;
    document.getElementById('result-specimen-img-view').src = state.selectedImage;

    const bBox = document.getElementById('result-bounding-box');
    if (!isHealthy) {
      bBox.style.display = 'block';
      bBox.style.top = '35%';
      bBox.style.left = '40%';
      bBox.style.width = '30%';
      bBox.style.height = '30%';
    } else {
      bBox.style.display = 'none';
    }

    document.getElementById('result-disease-name').textContent = diseaseMeta.name;
    document.getElementById('result-scientific-name').textContent = diseaseMeta.scientificName;
    
    const statusBadge = document.getElementById('result-status-badge');
    if (isHealthy) {
      statusBadge.className = 'result-status status-healthy';
      statusBadge.textContent = 'HEALTHY SPECIMEN';
    } else {
      statusBadge.className = 'result-status status-diseased';
      statusBadge.textContent = 'PATHOLOGY DETECTED';
    }

    document.getElementById('result-confidence-val').textContent = `${newReport.confidence}%`;
    
    const sevBadge = document.getElementById('result-severity-badge');
    sevBadge.textContent = severity.toUpperCase();
    sevBadge.className = `severity-pill sev-${severity.toLowerCase()}`;

    document.getElementById('result-affected-area').textContent = affectedArea;
    
    // Quantum details
    const qfs = (0.8 + Math.random() * 0.18).toFixed(3);
    const qStateVal = isHealthy ? 'OPTIMAL' : 'ANOMALY DETECTED';
    document.getElementById('result-quantum-score').textContent = `${qfs} QFS`;
    document.getElementById('result-quantum-opt-state').textContent = `${qStateVal} (${(confidence - 2).toFixed(1)}%)`;
    document.getElementById('result-quantum-vector').textContent = `|ψ⟩ = ${(0.8 + Math.random()*0.15).toFixed(2)}|0⟩ + ${(0.2 + Math.random()*0.15).toFixed(2)}|1⟩`;
    document.getElementById('result-ai-explanation').textContent = diseaseMeta.description;

    // Treatments setup
    document.getElementById('treatment-recovery-eta').textContent = `Estimated Recovery: ${diseaseMeta.recoveryTime}`;
    document.getElementById('treat-organic').textContent = diseaseMeta.organicTreatment;
    document.getElementById('treat-chemical').textContent = diseaseMeta.chemicalTreatment;
    document.getElementById('treat-preventive').textContent = diseaseMeta.preventiveMeasures;
    document.getElementById('treat-watering').textContent = diseaseMeta.watering;
    document.getElementById('treat-fertilizer').textContent = diseaseMeta.fertilizer;
    document.getElementById('treat-pesticide').textContent = diseaseMeta.pesticide;
    document.getElementById('treat-expert').textContent = diseaseMeta.expertSuggestion;

    // Direct user to result view
    window.location.hash = '#/result';
    
    // Re-enable run btn
    runAnalysisBtn.removeAttribute('disabled');
  }

  // Result guide scroll hook
  const jumpBtn = document.getElementById('btn-jump-treatments');
  const treatmentCard = document.getElementById('treatment-details-card');
  if (jumpBtn && treatmentCard) {
    jumpBtn.addEventListener('click', () => {
      treatmentCard.scrollIntoView({ behavior: 'smooth' });
    });
  }

  // Quick Action Buttons Jump
  const qaUpload = document.getElementById('qa-upload');
  const qaCamera = document.getElementById('qa-camera');
  const qaReports = document.getElementById('qa-reports');
  const qaTreatments = document.getElementById('qa-treatments');

  if (qaUpload) qaUpload.addEventListener('click', () => { window.location.hash = '#/detect'; });
  if (qaCamera) qaCamera.addEventListener('click', () => { 
    window.location.hash = '#/detect';
    setTimeout(() => {
      if (toggleCamBtn) toggleCamBtn.click();
    }, 100);
  });
  if (qaReports) qaReports.addEventListener('click', () => { window.location.hash = '#/history'; });
  if (qaTreatments) qaTreatments.addEventListener('click', () => { window.location.hash = '#/history'; });

  // --- RENDER TABLES (DASHBOARD & HISTORY) ---
  function renderDashboardRecentTable() {
    const tableBody = document.getElementById('dashboard-recent-table-body');
    if (!tableBody) return;
    
    tableBody.innerHTML = '';
    // Show top 4 reports
    state.historyList.slice(0, 4).forEach(item => {
      const row = document.createElement('tr');
      
      const sevClass = `sev-${item.severity.toLowerCase()}`;
      const statusBadgeClass = `status-${item.status.toLowerCase().replace(' ', '-')}-badge`;

      row.innerHTML = `
        <td style="font-family: 'Orbitron', sans-serif; font-size: 0.8rem; font-weight: 600;">${item.id}</td>
        <td>${item.cropName}</td>
        <td><strong>${item.diseaseName}</strong></td>
        <td style="font-size: 0.8rem; color: var(--text-secondary);">${item.date}</td>
        <td><span class="severity-pill ${sevClass}">${item.severity}</span></td>
        <td style="font-weight: 500;">${item.confidence}%</td>
        <td>
          <button class="btn btn-secondary" style="padding: 4px 8px; font-size: 0.7rem;" onclick="location.hash='#/history'">
            Review
          </button>
        </td>
      `;
      tableBody.appendChild(row);
    });
  }

  function renderHistoryTable() {
    const tableBody = document.getElementById('history-table-body');
    if (!tableBody) return;

    // Read search + filters
    const searchVal = document.getElementById('history-search').value.toLowerCase();
    const cropFilter = document.getElementById('filter-crop').value;
    const severityFilter = document.getElementById('filter-severity').value;
    const statusFilter = document.getElementById('filter-status').value;

    const filtered = state.historyList.filter(item => {
      const matchesSearch = item.id.toLowerCase().includes(searchVal) ||
                            item.cropName.toLowerCase().includes(searchVal) ||
                            item.diseaseName.toLowerCase().includes(searchVal);
      const matchesCrop = cropFilter === 'all' || item.cropId === cropFilter;
      const matchesSeverity = severityFilter === 'all' || item.severity === severityFilter;
      const matchesStatus = statusFilter === 'all' || item.status === statusFilter;

      return matchesSearch && matchesCrop && matchesSeverity && matchesStatus;
    });

    tableBody.innerHTML = '';
    filtered.forEach(item => {
      const row = document.createElement('tr');
      const sevClass = `sev-${item.severity.toLowerCase()}`;
      const statusBadgeClass = `status-${item.status.toLowerCase().replace(' ', '-')}-badge`;

      row.innerHTML = `
        <td><img src="${item.image}" alt="specimen" class="table-leaf-img"></td>
        <td style="font-family: 'Orbitron', sans-serif; font-size: 0.8rem; font-weight: 600;">${item.id}</td>
        <td>${item.cropName}</td>
        <td><strong>${item.diseaseName}</strong></td>
        <td style="font-size: 0.8rem; color: var(--text-secondary);">${item.date}</td>
        <td><span class="severity-pill ${sevClass}">${item.severity}</span></td>
        <td style="font-weight: 500;">${item.confidence}%</td>
        <td><span class="status-badge ${statusBadgeClass}">${item.status}</span></td>
        <td>
          <button class="btn btn-primary btn-view-report" style="padding: 6px 12px; font-size: 0.7rem;" data-id="${item.id}">
            View Report
          </button>
        </td>
      `;
      tableBody.appendChild(row);
    });

    // Attach view report action button event
    document.querySelectorAll('.btn-view-report').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const id = btn.getAttribute('data-id');
        const report = state.historyList.find(h => h.id === id);
        if (report) {
          // Temporarily set active selected specimen
          state.selectedCrop = report.cropId;
          state.selectedImage = report.image;
          
          // Re-populate Report View Page details
          document.getElementById('result-specimen-id').textContent = `Report ID: ${report.id}`;
          document.getElementById('result-specimen-crop').textContent = `Crop Specimen: ${report.cropName}`;
          document.getElementById('result-specimen-img-view').src = report.image;

          const bBox = document.getElementById('result-bounding-box');
          const isHealthy = report.diseaseId === 'healthy';
          if (!isHealthy) {
            bBox.style.display = 'block';
            bBox.style.top = '35%';
            bBox.style.left = '40%';
            bBox.style.width = '30%';
            bBox.style.height = '30%';
          } else {
            bBox.style.display = 'none';
          }

          const diseaseMeta = QUANTUM_DATA.diseases[report.diseaseId];
          document.getElementById('result-disease-name').textContent = report.diseaseName;
          document.getElementById('result-scientific-name').textContent = diseaseMeta.scientificName;

          const statusBadge = document.getElementById('result-status-badge');
          if (isHealthy) {
            statusBadge.className = 'result-status status-healthy';
            statusBadge.textContent = 'HEALTHY SPECIEMEN';
          } else {
            statusBadge.className = 'result-status status-diseased';
            statusBadge.textContent = 'PATHOLOGY DETECTED';
          }

          document.getElementById('result-confidence-val').textContent = `${report.confidence}%`;
          
          const sevBadge = document.getElementById('result-severity-badge');
          sevBadge.textContent = report.severity.toUpperCase();
          sevBadge.className = `severity-pill sev-${report.severity.toLowerCase()}`;

          document.getElementById('result-affected-area').textContent = isHealthy ? '0.0%' : '18.5%';
          
          const qfs = (0.8 + Math.random() * 0.18).toFixed(3);
          document.getElementById('result-quantum-score').textContent = `${qfs} QFS`;
          document.getElementById('result-quantum-opt-state').textContent = isHealthy ? 'OPTIMAL' : 'ANOMALY DETECTED';
          document.getElementById('result-quantum-vector').textContent = `|ψ⟩ = 0.94|0⟩ + 0.34|1⟩`;
          document.getElementById('result-ai-explanation').textContent = diseaseMeta.description;

          document.getElementById('treatment-recovery-eta').textContent = `Estimated Recovery: ${diseaseMeta.recoveryTime}`;
          document.getElementById('treat-organic').textContent = diseaseMeta.organicTreatment;
          document.getElementById('treat-chemical').textContent = diseaseMeta.chemicalTreatment;
          document.getElementById('treat-preventive').textContent = diseaseMeta.preventiveMeasures;
          document.getElementById('treat-watering').textContent = diseaseMeta.watering;
          document.getElementById('treat-fertilizer').textContent = diseaseMeta.fertilizer;
          document.getElementById('treat-pesticide').textContent = diseaseMeta.pesticide;
          document.getElementById('treat-expert').textContent = diseaseMeta.expertSuggestion;

          window.location.hash = '#/result';
        }
      });
    });

    document.getElementById('history-row-count').textContent = `Showing ${filtered.length} of ${state.historyList.length} scans`;
  }

  // Setup history filter triggers
  const sInput = document.getElementById('history-search');
  const fCrop = document.getElementById('filter-crop');
  const fSev = document.getElementById('filter-severity');
  const fStat = document.getElementById('filter-status');
  
  if (sInput && fCrop && fSev && fStat) {
    sInput.addEventListener('input', renderHistoryTable);
    fCrop.addEventListener('change', renderHistoryTable);
    fSev.addEventListener('change', renderHistoryTable);
    fStat.addEventListener('change', renderHistoryTable);
  }

  // Make history updates whenever hash changes to history
  window.addEventListener('hashchange', () => {
    if (window.location.hash === '#/history') {
      renderHistoryTable();
    }
  });
  renderHistoryTable();

  // --- CHARTS SYSTEM (CHART.JS) ---
  
  // Dashboard view charts
  function initDashboardCharts() {
    // 1. Disease Distribution Pie Chart
    const pieCtx = document.getElementById('chart-disease-dist');
    if (pieCtx) {
      if (state.charts.diseaseDist) state.charts.diseaseDist.destroy();
      state.charts.diseaseDist = new Chart(pieCtx, {
        type: 'doughnut',
        data: {
          labels: ['Early Blight', 'Late Blight', 'Mosaic Virus', 'Rust', 'Powdery Mildew', 'Healthy'],
          datasets: [{
            data: [15, 12, 5, 8, 4, 98],
            backgroundColor: [
              'rgba(245, 158, 11, 0.7)',
              'rgba(239, 68, 68, 0.7)',
              'rgba(239, 68, 68, 0.9)',
              'rgba(245, 158, 11, 0.5)',
              'rgba(6, 182, 212, 0.7)',
              'rgba(16, 185, 129, 0.7)'
            ],
            borderColor: '#0a1917',
            borderWidth: 2
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: {
              position: 'right',
              labels: { color: '#f3f4f6', font: { family: 'Outfit' } }
            }
          }
        }
      });
    }

    // 2. Weekly Health Line Chart
    const lineCtx = document.getElementById('chart-health-trend');
    if (lineCtx) {
      if (state.charts.healthTrend) state.charts.healthTrend.destroy();
      state.charts.healthTrend = new Chart(lineCtx, {
        type: 'line',
        data: {
          labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
          datasets: [
            {
              label: 'Crop Health Index (%)',
              data: [82, 83, 80, 84, 85, 84, 86],
              borderColor: '#34d399',
              backgroundColor: 'rgba(52, 211, 153, 0.1)',
              fill: true,
              tension: 0.4
            },
            {
              label: 'Infection Rate (%)',
              data: [18, 17, 20, 16, 15, 16, 14],
              borderColor: '#ef4444',
              backgroundColor: 'rgba(239, 68, 68, 0.05)',
              fill: true,
              tension: 0.4
            }
          ]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: {
              labels: { color: '#f3f4f6', font: { family: 'Outfit' } }
            }
          },
          scales: {
            y: { grid: { color: 'rgba(255, 255, 255, 0.05)' }, ticks: { color: '#9ca3af' } },
            x: { grid: { display: false }, ticks: { color: '#9ca3af' } }
          }
        }
      });
    }
  }

  // Analytics view charts
  function initAnalyticsCharts() {
    // 1. Risk Level Allocation
    const riskCtx = document.getElementById('chart-risk-allocation');
    if (riskCtx) {
      if (state.charts.riskAlloc) state.charts.riskAlloc.destroy();
      state.charts.riskAlloc = new Chart(riskCtx, {
        type: 'polarArea',
        data: {
          labels: ['High Risk', 'Medium Risk', 'Low Risk'],
          datasets: [{
            data: [3, 18, 98],
            backgroundColor: [
              'rgba(239, 68, 68, 0.7)',
              'rgba(245, 158, 11, 0.7)',
              'rgba(16, 185, 129, 0.7)'
            ],
            borderColor: '#0a1917'
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          scales: {
            r: { grid: { color: 'rgba(255, 255, 255, 0.05)' }, ticks: { display: false } }
          },
          plugins: {
            legend: { position: 'bottom', labels: { color: '#f3f4f6' } }
          }
        }
      });
    }

    // 2. Monthly Scan Trends & Disease Frequency
    const trendCtx = document.getElementById('chart-monthly-trends');
    if (trendCtx) {
      if (state.charts.monthlyTrend) state.charts.monthlyTrend.destroy();
      state.charts.monthlyTrend = new Chart(trendCtx, {
        type: 'bar',
        data: {
          labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul'],
          datasets: [
            {
              type: 'line',
              label: 'Average Diagnostic Accuracy',
              data: [95.2, 95.8, 96.1, 96.3, 96.8, 97.0, 97.2],
              borderColor: '#06b6d4',
              borderWidth: 2,
              fill: false,
              yAxisID: 'y1'
            },
            {
              label: 'Total Leaf Scans',
              data: [1200, 1900, 3100, 4800, 6200, 7800, 9200],
              backgroundColor: 'rgba(52, 211, 153, 0.5)',
              borderColor: '#34d399',
              borderWidth: 1,
              yAxisID: 'y'
            }
          ]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: { labels: { color: '#f3f4f6' } }
          },
          scales: {
            y: {
              type: 'linear',
              position: 'left',
              grid: { color: 'rgba(255, 255, 255, 0.05)' },
              ticks: { color: '#9ca3af' }
            },
            y1: {
              type: 'linear',
              position: 'right',
              grid: { drawOnChartArea: false },
              ticks: { color: '#9ca3af' },
              min: 90,
              max: 100
            },
            x: { ticks: { color: '#9ca3af' } }
          }
        }
      });
    }
  }

  // Admin view charts
  function initAdminCharts() {
    const dsCtx = document.getElementById('chart-admin-dataset');
    if (dsCtx) {
      if (state.charts.adminDataset) state.charts.adminDataset.destroy();
      state.charts.adminDataset = new Chart(dsCtx, {
        type: 'bar',
        data: {
          labels: ['Tomato', 'Potato', 'Rice', 'Cotton', 'Corn', 'Wheat', 'Chili', 'Banana', 'Mango'],
          datasets: [{
            label: 'Dataset Volume (Images)',
            data: [25000, 18000, 15000, 12000, 14000, 16000, 9000, 8500, 7000],
            backgroundColor: 'rgba(6, 182, 212, 0.5)',
            borderColor: '#06b6d4',
            borderWidth: 1
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          indexAxis: 'y',
          plugins: {
            legend: { display: false }
          },
          scales: {
            x: { grid: { color: 'rgba(255, 255, 255, 0.05)' }, ticks: { color: '#9ca3af' } },
            y: { ticks: { color: '#9ca3af' } }
          }
        }
      });
    }
  }

  // Initialize Icons once
  lucide.createIcons();
});
