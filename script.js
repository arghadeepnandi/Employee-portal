// ==========================================
// Averixis Solutions Employee Portal Logic
// ==========================================

// Global State
let currentStep = 1;
const totalSteps = 5;
let registrationCameraStream = null;
let attendanceCameraStream = null;

// Document data holder for registration uploads (in Base64)
let uploadedDocs = {
  aadhaar: null,
  class10: null,
  class12: null,
  grad: null,
  'father-aadhaar': null,
  'mother-aadhaar': null
};

// Current Session Info
let currentSession = null; // { type: 'employee'|'admin', data: Object }

// OTP State
let otpStore = {
  mobile: { code: null, verified: false, timer: null, countdown: 0 },
  guardian: { code: null, verified: false, timer: null, countdown: 0 }
};

// Employee filter state
let currentEmployeeFilter = 'all';

// Seed database on startup if empty
function initDatabase() {
  if (!localStorage.getItem('avx_employees')) {
    const defaultEmployees = [
      {
        uid: 'EMP-101',
        name: 'Rajesh Kumar',
        email: 'rajesh@averixis.com',
        mobile: '9876543210',
        gender: 'Male',
        dob: '1995-08-12',
        guardianMobile: '9876543220',
        password: 'password123',
        department: 'Sales',
        designation: 'Sales Executive',
        execCode: 'AVX-101',
        workMode: 'Office',
        role: 'Executive',
        targetGoal: 30,
        achievedTargets: 12,
        status: 'Approved',
        isActive: true,
        photo: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=200'
      },
      {
        uid: 'EMP-102',
        name: 'Neha Sharma',
        email: 'neha@averixis.com',
        mobile: '9876543211',
        gender: 'Female',
        dob: '1997-04-23',
        guardianMobile: '9876543221',
        password: 'password123',
        department: 'Marketing',
        designation: 'Marketing Associate',
        execCode: 'AVX-102',
        workMode: 'WFH',
        role: 'Senior Executive',
        targetGoal: 20,
        achievedTargets: 15,
        status: 'Approved',
        isActive: true,
        photo: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=200'
      },
      {
        uid: 'EMP-103',
        name: 'Amit Patel',
        email: 'amit@averixis.com',
        mobile: '9876543212',
        gender: 'Male',
        dob: '1993-11-05',
        guardianMobile: '9876543222',
        password: 'password123',
        department: 'Tech',
        designation: 'Software Engineer',
        execCode: 'AVX-103',
        workMode: 'Hybrid',
        role: 'Manager',
        targetGoal: 10,
        achievedTargets: 10,
        status: 'Approved',
        isActive: true,
        photo: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=200'
      }
    ];
    localStorage.setItem('avx_employees', JSON.stringify(defaultEmployees));
  } else {
    // Migration: Add isActive field to existing employees if missing
    const employees = JSON.parse(localStorage.getItem('avx_employees') || '[]');
    let updated = false;
    employees.forEach(e => {
      if (e.isActive === undefined) {
        e.isActive = true;
        updated = true;
      }
    });
    if (updated) localStorage.setItem('avx_employees', JSON.stringify(employees));
  }

  if (!localStorage.getItem('avx_registrations')) {
    const defaultRegistrations = [
      {
        uid: 'REG-501',
        name: 'Kunal Verma',
        gender: 'Male',
        dob: '1999-05-15',
        email: 'kunal.verma@gmail.com',
        mobile: '9999888877',
        guardianMobile: '9999888866',
        password: 'kunal123',
        photo: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&q=80&w=200',
        documents: {
          aadhaar: 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIzMDAiIGhlaWdodD0iMjAwIj48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSIjMWUxZTJkIi8+PHRleHQgeD0iNTAlIiB5PSI1MCUiIGZpbGw9IiNmZmYiIGZvbnQtc2l6ZT0iMTYiIHRleHQtYW5jaG9yPSJtaWRkbGUiPkFhZGhhYXIgQ2FyZCAtIEt1bmFsIFZlcm1hPC90ZXh0Pjwvc3ZnPg==',
          class10: 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIzMDAiIGhlaWdodD0iMjAwIj48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSIjMWUxZTJkIi8+PHRleHQgeD0iNTAlIiB5PSI1MCUiIGZpbGw9IiNmZmYiIGZvbnQtc2l6ZT0iMTYiIHRleHQtYW5jaG9yPSJtaWRkbGUiPkNsYXNzIDEwdGggTWFya3NoZWV0PC90ZXh0Pjwvc3ZnPg==',
          class12: 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIzMDAiIGhlaWdodD0iMjAwIj48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSIjMWUxZTJkIi8+PHRleHQgeD0iNTAlIiB5PSI1MCUiIGZpbGw9IiNmZmYiIGZvbnQtc2l6ZT0iMTYiIHRleHQtYW5jaG9yPSJtaWRkbGUiPkNsYXNzIDEydGggTWFya3NoZWV0PC90ZXh0Pjwvc3ZnPg==',
          grad: 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIzMDAiIGhlaWdodD0iMjAwIj48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSIjMWUxZTJkIi8+PHRleHQgeD0iNTAlIiB5PSI1MCUiIGZpbGw9IiNmZmYiIGZvbnQtc2l6ZT0iMTYiIHRleHQtYW5jaG9yPSJtaWRkbGUiPkdyYWR1YXRpb24gTWFya3NoZWV0PC90ZXh0Pjwvc3ZnPg==',
          'father-aadhaar': 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIzMDAiIGhlaWdodD0iMjAwIj48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSIjMWUxZTJkIi8+PHRleHQgeD0iNTAlIiB5PSI1MCUiIGZpbGw9IiNmZmYiIGZvbnQtc2l6ZT0iMTYiIHRleHQtYW5jaG9yPSJtaWRkbGUiPkZhdGhlcidzIEFhZGhhYXIgQ2FyZDwvdGV4dD48L3N2Zz4=',
          'mother-aadhaar': 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIzMDAiIGhlaWdodD0iMjAwIj48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSIjMWUxZTJkIi8+PHRleHQgeD0iNTAlIiB5PSI1MCUiIGZpbGw9IiNmZmYiIGZvbnQtc2l6ZT0iMTYiIHRleHQtYW5jaG9yPSJtaWRkbGUiPk1vdGhlcidzIEFhZGhhYXIgQ2FyZDwvdGV4dD48L3N2Zz4='
        },
        department: 'Sales',
        designation: 'Sales Representative',
        execCode: 'AVX-104',
        workMode: 'Hybrid',
        status: 'Pending'
      }
    ];
    localStorage.setItem('avx_registrations', JSON.stringify(defaultRegistrations));
  }

  if (!localStorage.getItem('avx_processed_apps')) {
    localStorage.setItem('avx_processed_apps', JSON.stringify([]));
  }

  if (!localStorage.getItem('avx_payments')) {
    const defaultPayments = [
      { date: '2026-06-12', studentName: 'Rohan Deshmukh', course: 'Advanced Full Stack Development', amount: 45000, execCode: 'AVX-101', txId: 'pay_rzp_6A7B8C' },
      { date: '2026-06-15', studentName: 'Sneha Patil', course: 'Digital Marketing Intensive', amount: 25000, execCode: 'AVX-102', txId: 'pay_rzp_6D7E8F' },
      { date: '2026-06-18', studentName: 'Aditya Gupta', course: 'Advanced Full Stack Development', amount: 45000, execCode: 'AVX-101', txId: 'pay_rzp_9F8E7D' },
      { date: '2026-06-20', studentName: 'Tanvi Shinde', course: 'Data Science & Machine Learning', amount: 60000, execCode: 'AVX-103', txId: 'pay_rzp_4C3B2A' },
      { date: '2026-06-22', studentName: 'Prakash Rao', course: 'Cloud Architect Mastery', amount: 50000, execCode: 'AVX-102', txId: 'pay_rzp_1Z2Y3X' },
      { date: '2026-05-15', studentName: 'Manoj Joshi', course: 'Data Science & Machine Learning', amount: 60000, execCode: 'AVX-101', txId: 'pay_rzp_may001' },
      { date: '2026-05-20', studentName: 'Divya Nair', course: 'Advanced Full Stack Development', amount: 45000, execCode: 'AVX-102', txId: 'pay_rzp_may002' },
      { date: '2026-04-10', studentName: 'Karan Singh', course: 'Digital Marketing Intensive', amount: 25000, execCode: 'AVX-101', txId: 'pay_rzp_apr001' }
    ];
    localStorage.setItem('avx_payments', JSON.stringify(defaultPayments));
  }

  if (!localStorage.getItem('avx_attendance')) {
    const defaultAttendance = [
      { empId: 'EMP-101', dateTime: '2026-06-24 09:15:22', ip: '192.168.1.101', coords: '19.0760, 72.8777 (Mumbai)', photo: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=200' },
      { empId: 'EMP-102', dateTime: '2026-06-24 09:30:11', ip: '192.168.1.102', coords: '18.5204, 73.8567 (Pune)', photo: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=200' }
    ];
    localStorage.setItem('avx_attendance', JSON.stringify(defaultAttendance));
  }

  if (!localStorage.getItem('avx_awards')) {
    localStorage.setItem('avx_awards', JSON.stringify([]));
  }
}

// ------------------------------------------
// Navigation & Tab Control
// ------------------------------------------

function showView(viewId) {
  // Stop any active camera feeds
  stopAllCameras();

  // Hide all views
  document.querySelectorAll('.view').forEach(view => {
    view.classList.remove('active');
  });

  // Show target view
  const targetView = document.getElementById(viewId);
  if (targetView) {
    targetView.classList.add('active');
  }

  // Trigger view specific scripts
  if (viewId === 'admin-dashboard-view') {
    renderAdminDashboard();
  } else if (viewId === 'employee-dashboard-view' && currentSession && currentSession.type === 'employee') {
    renderEmployeeDashboard();
  }

  // Update Main Navigation styling
  document.querySelectorAll('.nav-btn').forEach(btn => {
    btn.classList.remove('active');
  });

  // Update header session badge
  updateHeaderBadge();
}

function stopAllCameras() {
  if (registrationCameraStream) {
    registrationCameraStream.getTracks().forEach(track => track.stop());
    registrationCameraStream = null;
  }
  if (attendanceCameraStream) {
    attendanceCameraStream.getTracks().forEach(track => track.stop());
    attendanceCameraStream = null;
  }
  // Reset preview UI elements
  const regVideo = document.getElementById('reg-camera-stream');
  if (regVideo) regVideo.classList.add('hidden');
  const attVideo = document.getElementById('att-camera-stream');
  if (attVideo) attVideo.classList.add('hidden');

  // Reset controls/placeholders
  const regBtn = document.getElementById('btn-capture-selfie');
  if (regBtn) regBtn.classList.add('hidden');
  const attBtn = document.getElementById('btn-att-capture');
  if (attBtn) attBtn.classList.add('hidden');

  const regPlaceholder = document.getElementById('camera-placeholder');
  if (regPlaceholder) regPlaceholder.classList.remove('hidden');
  const attPlaceholder = document.getElementById('att-camera-placeholder');
  if (attPlaceholder) attPlaceholder.classList.remove('hidden');
}

function switchDashboardTab(tabId) {
  // Stop active cameras if navigating away from attendance
  if (tabId !== 'attendance') {
    stopAllCameras();
  }

  document.querySelectorAll('.dashboard-tab-content').forEach(tab => {
    tab.classList.remove('active');
  });
  document.querySelectorAll('.dashboard-sidebar .menu-btn').forEach(btn => {
    btn.classList.remove('active');
  });

  document.getElementById(`emp-tab-${tabId}`).classList.add('active');
  document.getElementById(`menu-btn-${tabId}`).classList.add('active');

  // Specific triggers
  if (tabId === 'attendance') {
    checkIP();
    renderEmployeeAttendanceHistory();
  } else if (tabId === 'targets') {
    renderEmployeeTargets();
  }
}

function switchAdminTab(tabId) {
  document.querySelectorAll('.admin-tab-content').forEach(tab => {
    tab.classList.remove('active');
  });
  document.querySelectorAll('.dashboard-sidebar .menu-btn').forEach(btn => {
    btn.classList.remove('active');
  });

  document.getElementById(`admin-tab-${tabId}`).classList.add('active');
  document.getElementById(`admin-menu-${tabId}`).classList.add('active');

  // Specific triggers
  if (tabId === 'overview') {
    renderAdminStats();
    setTimeout(initRevenueChart, 100);
  } else if (tabId === 'registrations') {
    renderPendingRegistrations();
  } else if (tabId === 'employees') {
    renderEmployeeDirectory();
  } else if (tabId === 'awards') {
    renderAwardsTab();
  } else if (tabId === 'payments') {
    renderRecentPaymentsStream();
  }
}

function updateHeaderBadge() {
  const badge = document.getElementById('header-user-badge');
  const mainNav = document.getElementById('main-nav');
  const nameSpan = document.getElementById('header-user-name');

  if (currentSession) {
    badge.classList.remove('hidden');
    mainNav.classList.add('hidden');
    if (currentSession.type === 'admin') {
      nameSpan.innerHTML = '<i class="fa-solid fa-user-shield"></i> Admin Console';
    } else {
      nameSpan.innerHTML = `<i class="fa-solid fa-user-tie"></i> ${currentSession.data.name}`;
    }
  } else {
    badge.classList.add('hidden');
    mainNav.classList.remove('hidden');
  }
}

function logout() {
  currentSession = null;
  updateHeaderBadge();
  showToast('Logged out successfully', 'success');
  showView('landing-view');
}

// ------------------------------------------
// OTP Verification System
// ------------------------------------------

function generateOTP(type) {
  const mobileField = type === 'mobile' ? document.getElementById('reg-mobile') : document.getElementById('reg-guardian');
  const mobileVal = mobileField.value.trim();

  if (!mobileVal || mobileVal.length !== 10 || !/^[0-9]{10}$/.test(mobileVal)) {
    showToast('Please enter a valid 10-digit mobile number first.', 'error');
    return;
  }

  // Generate random 6-digit OTP
  const otp = Math.floor(100000 + Math.random() * 900000).toString();
  otpStore[type].code = otp;
  otpStore[type].verified = false;

  // Show OTP input and verify button
  document.getElementById(`otp-${type}-input`).classList.remove('hidden');
  document.getElementById(`otp-${type}-input`).value = '';
  document.getElementById(`btn-verify-${type}`).classList.remove('hidden');
  document.getElementById(`otp-${type}-verified`).classList.add('hidden');

  // Show OTP in toast (simulating SMS)
  showToast(`📱 OTP sent to ${mobileVal}: ${otp}`, 'info');

  // Start countdown timer
  const btnOtp = document.getElementById(`btn-otp-${type}`);
  const timerSpan = document.getElementById(`otp-${type}-timer`);
  btnOtp.disabled = true;
  timerSpan.classList.remove('hidden');
  otpStore[type].countdown = 30;

  if (otpStore[type].timer) clearInterval(otpStore[type].timer);

  otpStore[type].timer = setInterval(() => {
    otpStore[type].countdown--;
    timerSpan.innerText = `${otpStore[type].countdown}s`;

    if (otpStore[type].countdown <= 0) {
      clearInterval(otpStore[type].timer);
      btnOtp.disabled = false;
      timerSpan.classList.add('hidden');
      btnOtp.innerHTML = '<i class="fa-solid fa-rotate"></i> Resend';
    }
  }, 1000);
}

function verifyOTP(type) {
  const inputVal = document.getElementById(`otp-${type}-input`).value.trim();

  if (!inputVal) {
    showToast('Please enter the OTP.', 'error');
    return;
  }

  if (inputVal === otpStore[type].code) {
    otpStore[type].verified = true;

    // Show verified badge, hide input and verify button
    document.getElementById(`otp-${type}-input`).classList.add('hidden');
    document.getElementById(`btn-verify-${type}`).classList.add('hidden');
    document.getElementById(`otp-${type}-verified`).classList.remove('hidden');
    document.getElementById(`btn-otp-${type}`).classList.add('hidden');

    // Stop timer
    if (otpStore[type].timer) {
      clearInterval(otpStore[type].timer);
    }
    document.getElementById(`otp-${type}-timer`).classList.add('hidden');

    showToast(`${type === 'mobile' ? 'Mobile' : 'Guardian'} number verified successfully!`, 'success');
  } else {
    showToast('Invalid OTP. Please try again.', 'error');
  }
}

// ------------------------------------------
// Multi-Step Registration (Sign-Up Wizard)
// ------------------------------------------

function changeStep(direction) {
  // Validate active step inputs before moving forward
  if (direction === 1) {
    if (!validateStepInputs(currentStep)) {
      showToast('Please fill all required fields correctly before proceeding.', 'error');
      return;
    }
  }

  // Stop camera if leaving step 2
  if (currentStep === 2 && direction !== 0) {
    stopAllCameras();
  }

  // Update indices
  currentStep += direction;

  // Bind step displays
  document.querySelectorAll('.form-step').forEach((step, idx) => {
    step.classList.toggle('active', idx + 1 === currentStep);
  });

  // Update progress nodes
  document.querySelectorAll('.step-node').forEach((node, idx) => {
    const stepNum = idx + 1;
    node.classList.toggle('active', stepNum === currentStep);
    node.classList.toggle('completed', stepNum < currentStep);
  });

  // Fill progress bar
  const progressPercent = ((currentStep) / totalSteps) * 100;
  document.getElementById('register-progress-bar').style.width = `${progressPercent}%`;

  // Buttons toggle
  document.getElementById('btn-prev').disabled = currentStep === 1;

  if (currentStep === totalSteps) {
    document.getElementById('btn-next').classList.add('hidden');
    document.getElementById('btn-submit').classList.remove('hidden');
  } else {
    document.getElementById('btn-next').classList.remove('hidden');
    document.getElementById('btn-submit').classList.add('hidden');
  }
}

function validateStepInputs(step) {
  let isValid = true;
  const container = document.getElementById(`form-step-${step}`);
  const inputs = container.querySelectorAll('input[required]:not([type="hidden"]):not([type="checkbox"]), select[required]');

  inputs.forEach(input => {
    if (!input.value || !input.checkValidity()) {
      isValid = false;
      input.classList.add('glow-field');
      setTimeout(() => input.classList.remove('glow-field'), 3000);
    }
  });

  // Custom step 1 checks — OTP verification
  if (step === 1) {
    if (!otpStore.mobile.verified) {
      showToast('Please verify your mobile number with OTP.', 'error');
      isValid = false;
    }
    if (!otpStore.guardian.verified) {
      showToast('Please verify guardian mobile number with OTP.', 'error');
      isValid = false;
    }
  }

  // Custom step 2 checks
  if (step === 2) {
    const password = document.getElementById('reg-password').value;
    const confirm = document.getElementById('reg-confirm-password').value;
    const selfie = document.getElementById('reg-selfie-data').value;

    if (password !== confirm) {
      showToast('Passwords do not match.', 'error');
      isValid = false;
    }

    if (!selfie) {
      showToast('Selfie identification is required.', 'error');
      isValid = false;
    }
  }

  // Step 5: Declaration checkboxes
  if (step === 5) {
    const checkboxes = container.querySelectorAll('input[type="checkbox"][required]');
    checkboxes.forEach(cb => {
      if (!cb.checked) {
        isValid = false;
      }
    });
  }

  return isValid;
}

// Webcam controls inside Registration Wizard
async function startRegistrationCamera() {
  stopAllCameras();
  const video = document.getElementById('reg-camera-stream');
  const placeholder = document.getElementById('camera-placeholder');
  const btnCapture = document.getElementById('btn-capture-selfie');
  const previewImg = document.getElementById('captured-preview');

  previewImg.classList.add('hidden');

  try {
    const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' }, audio: false });
    registrationCameraStream = stream;
    video.srcObject = stream;
    video.classList.remove('hidden');
    placeholder.classList.add('hidden');
    btnCapture.classList.remove('hidden');
  } catch (err) {
    console.error(err);
    showToast('Could not access front camera. Please upload your photo instead.', 'warning');
  }
}

function captureRegistrationSelfie() {
  const video = document.getElementById('reg-camera-stream');
  const canvas = document.getElementById('reg-photo-canvas');
  const selfieInput = document.getElementById('reg-selfie-data');
  const previewImg = document.getElementById('captured-preview');
  const placeholder = document.getElementById('camera-placeholder');

  if (!registrationCameraStream) return;

  const context = canvas.getContext('2d');
  canvas.width = video.videoWidth || 640;
  canvas.height = video.videoHeight || 480;

  // Flip selfie horizontally for natural preview
  context.translate(canvas.width, 0);
  context.scale(-1, 1);
  context.drawImage(video, 0, 0, canvas.width, canvas.height);

  const base64Data = canvas.toDataURL('image/jpeg');
  selfieInput.value = base64Data;

  // Update UI
  previewImg.src = base64Data;
  previewImg.classList.remove('hidden');
  video.classList.add('hidden');
  placeholder.classList.add('hidden');

  stopAllCameras();
  document.getElementById('btn-capture-selfie').classList.add('hidden');
  showToast('Selfie captured successfully', 'success');
}

function previewUploadedPhoto(input) {
  if (input.files && input.files[0]) {
    stopAllCameras();
    const reader = new FileReader();

    reader.onload = function (e) {
      const base64Data = e.target.result;
      document.getElementById('reg-selfie-data').value = base64Data;

      const previewImg = document.getElementById('captured-preview');
      previewImg.src = base64Data;
      previewImg.classList.remove('hidden');
      document.getElementById('camera-placeholder').classList.add('hidden');
      document.getElementById('upload-file-name').innerText = input.files[0].name;

      showToast('Photo uploaded successfully', 'success');
    };
    reader.readAsDataURL(input.files[0]);
  }
}

// Handle Document PDF/Image base64 storage
function handleDocUpload(input, type) {
  if (input.files && input.files[0]) {
    const file = input.files[0];
    const reader = new FileReader();

    reader.onload = function (e) {
      uploadedDocs[type] = e.target.result;
      const uploadLabel = document.getElementById(`lbl-doc-${type}`);
      uploadLabel.innerHTML = `<i class="fa-solid fa-circle-check"></i> ${file.name.substring(0, 15)}...`;
      uploadLabel.parentElement.classList.add('uploaded');
      showToast(`${file.name} uploaded`, 'success');
    };

    reader.readAsDataURL(file);
  }
}

// Handle Form Submission
function handleRegistration(event) {
  event.preventDefault();

  if (!validateStepInputs(totalSteps)) {
    showToast('Declaration checkboxes must be accepted.', 'error');
    return;
  }

  // Fetch registrations
  const registrations = JSON.parse(localStorage.getItem('avx_registrations') || '[]');

  // Create registration object
  const newReg = {
    uid: 'REG-' + Math.floor(Math.random() * 899 + 100),
    name: document.getElementById('reg-name').value,
    gender: document.getElementById('reg-gender').value,
    dob: document.getElementById('reg-dob').value,
    email: document.getElementById('reg-email').value,
    mobile: document.getElementById('reg-mobile').value,
    guardianMobile: document.getElementById('reg-guardian').value,
    password: document.getElementById('reg-password').value,
    photo: document.getElementById('reg-selfie-data').value,
    documents: { ...uploadedDocs },
    department: document.getElementById('reg-department').value,
    designation: document.getElementById('reg-designation').value,
    execCode: document.getElementById('reg-exec-code').value.toUpperCase(),
    workMode: document.getElementById('reg-workmode').value,
    status: 'Pending'
  };

  // Push & Save
  registrations.push(newReg);
  localStorage.setItem('avx_registrations', JSON.stringify(registrations));

  showToast('Application submitted successfully! Awaiting Admin approval.', 'success');

  // Reset Form
  document.getElementById('register-form').reset();
  uploadedDocs = { aadhaar: null, class10: null, class12: null, grad: null, 'father-aadhaar': null, 'mother-aadhaar': null };
  document.querySelectorAll('.doc-upload-btn').forEach(btn => {
    btn.classList.remove('uploaded');
    btn.querySelector('span').innerHTML = `<i class="fa-solid fa-file-arrow-up"></i> Choose File`;
  });
  document.getElementById('captured-preview').classList.add('hidden');
  document.getElementById('camera-placeholder').classList.remove('hidden');
  document.getElementById('reg-selfie-data').value = '';

  // Reset OTP state
  otpStore = {
    mobile: { code: null, verified: false, timer: null, countdown: 0 },
    guardian: { code: null, verified: false, timer: null, countdown: 0 }
  };
  ['mobile', 'guardian'].forEach(type => {
    document.getElementById(`otp-${type}-input`).classList.add('hidden');
    document.getElementById(`btn-verify-${type}`).classList.add('hidden');
    document.getElementById(`otp-${type}-verified`).classList.add('hidden');
    document.getElementById(`otp-${type}-timer`).classList.add('hidden');
    const btn = document.getElementById(`btn-otp-${type}`);
    btn.classList.remove('hidden');
    btn.disabled = false;
    btn.innerHTML = '<i class="fa-solid fa-paper-plane"></i> Send OTP';
  });

  // Return to step 1
  currentStep = 1;
  changeStep(0);

  showView('landing-view');
}

// ------------------------------------------
// Employee Workspace
// ------------------------------------------

function handleEmployeeLogin(event) {
  event.preventDefault();

  const id = document.getElementById('emp-login-id').value.trim();
  const pass = document.getElementById('emp-login-pass').value;

  const employees = JSON.parse(localStorage.getItem('avx_employees') || '[]');
  const matched = employees.find(e => e.uid.toLowerCase() === id.toLowerCase() && e.password === pass);

  if (matched) {
    if (matched.status !== 'Approved') {
      showToast('Your registration is not approved yet by the administration.', 'warning');
      return;
    }
    // Check if account is deactivated
    if (matched.isActive === false) {
      showToast('Your account has been deactivated by the administration. Please contact HR.', 'error');
      return;
    }
    currentSession = { type: 'employee', data: matched };
    document.getElementById('emp-login-id').value = '';
    document.getElementById('emp-login-pass').value = '';

    showToast(`Welcome back, ${matched.name}`, 'success');
    showView('employee-dashboard-view');
  } else {
    showToast('Invalid employee credentials. Please try again.', 'error');
  }
}

function renderEmployeeDashboard() {
  const emp = currentSession.data;

  // Sidebar Summary
  document.getElementById('dashboard-emp-photo').src = emp.photo || 'https://via.placeholder.com/100';
  document.getElementById('dashboard-emp-name').innerText = emp.name;
  document.getElementById('dashboard-emp-designation').innerText = emp.designation;
  document.getElementById('dashboard-emp-code').innerText = emp.execCode;

  // Profile Details
  document.getElementById('prof-name').innerText = emp.name;
  document.getElementById('prof-id').innerText = emp.uid;
  document.getElementById('prof-email').innerText = emp.email;
  document.getElementById('prof-mobile').innerText = emp.mobile;
  document.getElementById('prof-dept').innerText = emp.department;
  document.getElementById('prof-desig').innerText = emp.designation;
  document.getElementById('prof-code').innerText = emp.execCode;
  document.getElementById('prof-mode').innerText = emp.workMode;
  document.getElementById('prof-guardian').innerText = emp.guardianMobile;
  document.getElementById('prof-dob').innerText = emp.dob;

  const statusSpan = document.getElementById('prof-status');
  statusSpan.innerText = emp.status;
  statusSpan.className = 'badge-status ' + emp.status.toLowerCase();

  // Reset tab
  switchDashboardTab('profile');
}

function handleEmpPasswordChange(event) {
  event.preventDefault();
  const newPass = document.getElementById('emp-pass-new').value;
  const confPass = document.getElementById('emp-pass-confirm').value;

  if (newPass !== confPass) {
    showToast('Passwords do not match', 'error');
    return;
  }

  // Update DB
  const employees = JSON.parse(localStorage.getItem('avx_employees') || '[]');
  const idx = employees.findIndex(e => e.uid === currentSession.data.uid);

  if (idx !== -1) {
    employees[idx].password = newPass;
    localStorage.setItem('avx_employees', JSON.stringify(employees));

    // Update local session
    currentSession.data.password = newPass;
    document.getElementById('emp-pass-new').value = '';
    document.getElementById('emp-pass-confirm').value = '';

    showToast('Password updated successfully', 'success');
  }
}

// ------------------------------------------
// Biometric Attendance Tracking
// ------------------------------------------

// Fetch public IP details
async function checkIP() {
  const block = document.getElementById('att-block-ip');
  const indicator = document.getElementById('att-indicator-ip');
  const details = document.getElementById('att-ip-details');
  const ipInput = document.getElementById('att-ip-val');

  block.className = 'attendance-step-block active';
  indicator.innerHTML = '<i class="fa-solid fa-circle-notch fa-spin"></i>';
  details.innerText = 'Interrogating DNS and fetching public IP gateway...';

  try {
    const res = await fetch('https://api.ipify.org?format=json');
    if (!res.ok) throw new Error();
    const data = await res.json();

    // Success IP
    ipInput.value = data.ip;
    block.className = 'attendance-step-block completed';
    indicator.innerHTML = '<i class="fa-solid fa-circle-check"></i>';
    details.innerHTML = `Identified: <strong>${data.ip}</strong> (Averixis Secure Session)`;
  } catch (err) {
    // Fallback Mock
    const mockIP = '157.34.182.201';
    ipInput.value = mockIP;
    block.className = 'attendance-step-block completed';
    indicator.innerHTML = '<i class="fa-solid fa-circle-check"></i>';
    details.innerHTML = `Identified: <strong>${mockIP}</strong> (Mock Gateway Connection)`;
  }

  enableSubmitAttendance();
}

// GPS coordinates capture
function captureGPS() {
  const block = document.getElementById('att-block-gps');
  const indicator = document.getElementById('att-indicator-gps');
  const details = document.getElementById('att-gps-details');
  const latInput = document.getElementById('att-lat-val');
  const lngInput = document.getElementById('att-lng-val');

  block.className = 'attendance-step-block active';
  indicator.innerHTML = '<i class="fa-solid fa-circle-notch fa-spin"></i>';
  details.innerText = 'Locking onto GPS satellites...';

  if (navigator.geolocation) {
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const lat = position.coords.latitude.toFixed(6);
        const lng = position.coords.longitude.toFixed(6);

        latInput.value = lat;
        lngInput.value = lng;

        block.className = 'attendance-step-block completed';
        indicator.innerHTML = '<i class="fa-solid fa-circle-check"></i>';
        details.innerHTML = `Coordinates: <strong>${lat}, ${lng}</strong><br><a href="https://www.google.com/maps?q=${lat},${lng}" target="_blank" class="card-link mt-2"><i class="fa-solid fa-map-location-dot"></i> View on Google Maps</a>`;

        showToast('GPS coordinates locked', 'success');
        enableSubmitAttendance();
      },
      (error) => {
        console.error(error);
        // Fallback
        const mockLat = '19.0760';
        const mockLng = '72.8777';
        latInput.value = mockLat;
        lngInput.value = mockLng;

        block.className = 'attendance-step-block completed';
        indicator.innerHTML = '<i class="fa-solid fa-circle-check"></i>';
        details.innerHTML = `Coordinates (Default): <strong>${mockLat}, ${mockLng} (Mumbai Corporate HQ)</strong><br><span class="help-text">Location permission denied; fallback assigned.</span>`;

        showToast('Location permission denied; default coordinates assigned.', 'warning');
        enableSubmitAttendance();
      },
      { enableHighAccuracy: true, timeout: 5000 }
    );
  } else {
    showToast('Geolocation is not supported by your browser.', 'error');
  }
}

// Camera Capture for Attendance
async function startAttendanceCamera() {
  stopAllCameras();
  const video = document.getElementById('att-camera-stream');
  const placeholder = document.getElementById('att-camera-placeholder');
  const btnCapture = document.getElementById('btn-att-capture');
  const previewImg = document.getElementById('att-captured-preview');

  previewImg.classList.add('hidden');

  try {
    const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' }, audio: false });
    attendanceCameraStream = stream;
    video.srcObject = stream;
    video.classList.remove('hidden');
    placeholder.classList.add('hidden');
    btnCapture.classList.remove('hidden');
  } catch (err) {
    console.error(err);
    showToast('Could not open camera. Check permissions.', 'error');
  }
}

function captureAttendanceSelfie() {
  const video = document.getElementById('att-camera-stream');
  const canvas = document.getElementById('att-photo-canvas');
  const photoInput = document.getElementById('att-photo-val');
  const previewImg = document.getElementById('att-captured-preview');
  const placeholder = document.getElementById('att-camera-placeholder');
  const block = document.getElementById('att-block-photo');
  const indicator = document.getElementById('att-indicator-photo');

  if (!attendanceCameraStream) return;

  const context = canvas.getContext('2d');
  canvas.width = video.videoWidth || 640;
  canvas.height = video.videoHeight || 480;

  context.translate(canvas.width, 0);
  context.scale(-1, 1);
  context.drawImage(video, 0, 0, canvas.width, canvas.height);

  const base64Data = canvas.toDataURL('image/jpeg');
  photoInput.value = base64Data;

  previewImg.src = base64Data;
  previewImg.classList.remove('hidden');
  video.classList.add('hidden');
  placeholder.classList.add('hidden');

  stopAllCameras();
  document.getElementById('btn-att-capture').classList.add('hidden');

  block.className = 'attendance-step-block completed';
  indicator.innerHTML = '<i class="fa-solid fa-circle-check"></i>';

  showToast('Selfie captured', 'success');
  enableSubmitAttendance();
}

function uploadAttendancePhoto(input) {
  if (input.files && input.files[0]) {
    stopAllCameras();
    const reader = new FileReader();

    reader.onload = function (e) {
      const base64Data = e.target.result;
      document.getElementById('att-photo-val').value = base64Data;

      const previewImg = document.getElementById('att-captured-preview');
      previewImg.src = base64Data;
      previewImg.classList.remove('hidden');
      document.getElementById('att-camera-placeholder').classList.add('hidden');

      const block = document.getElementById('att-block-photo');
      const indicator = document.getElementById('att-indicator-photo');
      block.className = 'attendance-step-block completed';
      indicator.innerHTML = '<i class="fa-solid fa-circle-check"></i>';

      showToast('Attendance photo uploaded', 'success');
      enableSubmitAttendance();
    };
    reader.readAsDataURL(input.files[0]);
  }
}

function enableSubmitAttendance() {
  const ip = document.getElementById('att-ip-val').value;
  const lat = document.getElementById('att-lat-val').value;
  const photo = document.getElementById('att-photo-val').value;
  const submitBtn = document.getElementById('btn-submit-attendance');

  if (ip && lat && photo) {
    submitBtn.disabled = false;
  } else {
    submitBtn.disabled = true;
  }
}

function submitAttendance() {
  const ip = document.getElementById('att-ip-val').value;
  const lat = document.getElementById('att-lat-val').value;
  const lng = document.getElementById('att-lng-val').value;
  const photo = document.getElementById('att-photo-val').value;

  const empId = currentSession.data.uid;
  const now = new Date();
  const dateStr = now.getFullYear() + '-' +
    String(now.getMonth() + 1).padStart(2, '0') + '-' +
    String(now.getDate()).padStart(2, '0') + ' ' +
    String(now.getHours()).padStart(2, '0') + ':' +
    String(now.getMinutes()).padStart(2, '0') + ':' +
    String(now.getSeconds()).padStart(2, '0');

  const attendanceLog = JSON.parse(localStorage.getItem('avx_attendance') || '[]');

  attendanceLog.push({
    empId: empId,
    dateTime: dateStr,
    ip: ip,
    coords: `${lat}, ${lng}`,
    photo: photo
  });

  localStorage.setItem('avx_attendance', JSON.stringify(attendanceLog));
  showToast('Attendance logged successfully for today!', 'success');

  // Reset UI
  document.getElementById('att-ip-val').value = '';
  document.getElementById('att-lat-val').value = '';
  document.getElementById('att-lng-val').value = '';
  document.getElementById('att-photo-val').value = '';

  document.getElementById('att-captured-preview').classList.add('hidden');
  document.getElementById('att-camera-placeholder').classList.remove('hidden');
  document.getElementById('btn-submit-attendance').disabled = true;

  // Reset steps visually
  document.getElementById('att-block-ip').className = 'attendance-step-block';
  document.getElementById('att-indicator-ip').innerHTML = '<i class="fa-solid fa-clock"></i>';
  document.getElementById('att-ip-details').innerText = 'Awaiting check-in sequence...';

  document.getElementById('att-block-gps').className = 'attendance-step-block';
  document.getElementById('att-indicator-gps').innerHTML = '<i class="fa-solid fa-clock"></i>';
  document.getElementById('att-gps-details').innerText = 'Coordinates lookup pending...';

  document.getElementById('att-block-photo').className = 'attendance-step-block';
  document.getElementById('att-indicator-photo').innerHTML = '<i class="fa-solid fa-clock"></i>';

  // Re-render table list
  renderEmployeeAttendanceHistory();
}

function renderEmployeeAttendanceHistory() {
  const empId = currentSession.data.uid;
  const attendanceLog = JSON.parse(localStorage.getItem('avx_attendance') || '[]');
  const myLog = attendanceLog.filter(log => log.empId === empId).reverse();

  const tbody = document.getElementById('my-attendance-log-body');
  tbody.innerHTML = '';

  if (myLog.length === 0) {
    tbody.innerHTML = `<tr><td colspan="4" class="text-center text-muted">No attendance logs found for this session.</td></tr>`;
    return;
  }

  myLog.forEach(log => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${log.dateTime}</td>
      <td><code>${log.ip}</code></td>
      <td>${log.coords}</td>
      <td>
        <img src="${log.photo}" class="cell-avatar" alt="Selfie" onclick="viewPhotoInModal('${log.photo.replace(/'/g, "\\'")}')" style="cursor: pointer;">
      </td>
    `;
    tbody.appendChild(tr);
  });
}

function viewPhotoInModal(base64Src) {
  // Create dynamic modal popup to see selfie verification
  const modal = document.createElement('div');
  modal.className = 'modal';
  modal.onclick = () => modal.remove();
  modal.innerHTML = `
    <div class="modal-content glass-card" style="max-width: 400px;" onclick="event.stopPropagation()">
      <div class="modal-header">
        <h3>Selfie Verification</h3>
        <button class="close-btn" onclick="this.closest('.modal').remove()">&times;</button>
      </div>
      <div class="modal-body text-center">
        <img src="${base64Src}" style="width: 100%; border-radius: 10px; border: 1.5px solid var(--text-gold);" />
      </div>
    </div>
  `;
  document.body.appendChild(modal);
}

// ------------------------------------------
// Employee Target Visualizations
// ------------------------------------------

function renderEmployeeTargets() {
  const emp = currentSession.data;

  // Re-fetch current details to ensure live targets are correct
  const employees = JSON.parse(localStorage.getItem('avx_employees') || '[]');
  const latestEmp = employees.find(e => e.uid === emp.uid) || emp;

  const target = latestEmp.targetGoal || 30;
  const achieved = latestEmp.achievedTargets || 0;
  const pending = Math.max(0, target - achieved);

  document.getElementById('my-total-targets').innerText = target;
  document.getElementById('my-achieved-targets').innerText = achieved;
  document.getElementById('my-pending-targets').innerText = pending;

  // Progress Bar
  const pct = target > 0 ? Math.min(100, Math.round((achieved / target) * 100)) : 0;
  document.getElementById('target-progress-percentage').innerText = `${pct}%`;
  document.getElementById('target-progress-bar-fill').style.width = `${pct}%`;

  // Render credits table
  const payments = JSON.parse(localStorage.getItem('avx_payments') || '[]');
  const myCredits = payments.filter(p => p.execCode.toLowerCase() === emp.execCode.toLowerCase()).reverse();
  const tbody = document.getElementById('my-credits-log-body');
  tbody.innerHTML = '';

  if (myCredits.length === 0) {
    tbody.innerHTML = `<tr><td colspan="5" class="text-center text-muted">No student checkout transactions found credited to your code.</td></tr>`;
    return;
  }

  myCredits.forEach(c => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${c.date}</td>
      <td><strong>${c.studentName}</strong></td>
      <td>${c.course}</td>
      <td class="log-amount">₹${c.amount.toLocaleString()}</td>
      <td><code>${c.txId}</code></td>
    `;
    tbody.appendChild(tr);
  });
}

// ------------------------------------------
// Admin Dashboard
// ------------------------------------------

function handleAdminLogin(event) {
  event.preventDefault();
  const user = document.getElementById('admin-username').value;
  const pass = document.getElementById('admin-password').value;

  if (user === 'admin' && pass === 'admin123') {
    currentSession = { type: 'admin', data: { name: 'System Administrator' } };
    document.getElementById('admin-username').value = '';
    document.getElementById('admin-password').value = '';

    showToast('Admin access granted', 'success');
    showView('admin-dashboard-view');
  } else {
    showToast('Unauthorized access denied.', 'error');
  }
}

function renderAdminDashboard() {
  updateHeaderBadge();
  switchAdminTab('overview');
}

function renderAdminStats() {
  const employees = JSON.parse(localStorage.getItem('avx_employees') || '[]');
  const regs = JSON.parse(localStorage.getItem('avx_registrations') || '[]');
  const payments = JSON.parse(localStorage.getItem('avx_payments') || '[]');

  const activeEmployees = employees.filter(e => e.isActive !== false);
  const totalRev = payments.reduce((acc, curr) => acc + curr.amount, 0);

  document.getElementById('adm-count-employees').innerText = activeEmployees.length;
  document.getElementById('adm-total-revenue').innerText = '₹' + totalRev.toLocaleString();
  document.getElementById('adm-pending-onboarding').innerText = regs.filter(r => r.status === 'Pending').length;

  // Update Pending badge
  const pendingCount = regs.filter(r => r.status === 'Pending').length;
  const badge = document.getElementById('pending-reg-badge');
  if (pendingCount > 0) {
    badge.innerText = pendingCount;
    badge.classList.remove('hidden');
  } else {
    badge.classList.add('hidden');
  }
}

// Chart.js Revenue Analytics
let revenueChartInstance = null;
function initRevenueChart() {
  const canvas = document.getElementById('revenueChart');
  if (!canvas) return;

  const payments = JSON.parse(localStorage.getItem('avx_payments') || '[]');

  // Group by month
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const monthRevenues = {};

  // Initialize with some months
  const currentYear = new Date().getFullYear();
  const currentMonthIdx = new Date().getMonth();

  // Seed past 3 months
  for (let i = 2; i >= 0; i--) {
    let m = currentMonthIdx - i;
    let y = currentYear;
    if (m < 0) { m += 12; y -= 1; }
    monthRevenues[`${y}-${String(m + 1).padStart(2, '0')}`] = 0;
  }

  payments.forEach(p => {
    if (p.date) {
      const monthKey = p.date.substring(0, 7); // "YYYY-MM"
      if (monthRevenues[monthKey] !== undefined) {
        monthRevenues[monthKey] += p.amount;
      } else {
        monthRevenues[monthKey] = p.amount;
      }
    }
  });

  const sortedMonths = Object.keys(monthRevenues).sort();
  const labels = sortedMonths.map(key => {
    const parts = key.split('-');
    const mName = months[parseInt(parts[1]) - 1];
    return `${mName} ${parts[0]}`;
  });
  const dataValues = sortedMonths.map(key => monthRevenues[key]);

  if (revenueChartInstance) {
    revenueChartInstance.destroy();
  }

  revenueChartInstance = new Chart(canvas, {
    type: 'line',
    data: {
      labels: labels,
      datasets: [{
        label: 'Revenue (INR)',
        data: dataValues,
        borderColor: '#D4A843',
        backgroundColor: 'rgba(212, 168, 67, 0.08)',
        borderWidth: 3,
        pointBackgroundColor: '#F5C542',
        pointBorderColor: '#fff',
        pointRadius: 6,
        fill: true,
        tension: 0.35
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false }
      },
      scales: {
        x: {
          grid: { color: 'rgba(212, 168, 67, 0.05)' },
          ticks: { color: '#A09882', font: { family: 'Inter' } }
        },
        y: {
          grid: { color: 'rgba(212, 168, 67, 0.05)' },
          ticks: {
            color: '#A09882',
            font: { family: 'Inter' },
            callback: function (value) { return '₹' + (value / 1000) + 'k'; }
          }
        }
      }
    }
  });
}

function generateRevenueReport() {
  const monthVal = document.getElementById('report-month').value;
  const payments = JSON.parse(localStorage.getItem('avx_payments') || '[]');
  const employees = JSON.parse(localStorage.getItem('avx_employees') || '[]');

  let filtered = payments;
  let title = "Overall Lifetime Report";

  if (monthVal !== 'all') {
    filtered = payments.filter(p => p.date.substring(0, 7) === monthVal);
    const monthNames = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
    const parts = monthVal.split('-');
    title = `Monthly Financial Summary - ${monthNames[parseInt(parts[1]) - 1]} ${parts[0]}`;
  }

  const txCount = filtered.length;
  const gross = filtered.reduce((sum, current) => sum + current.amount, 0);

  // Group by Executive Code to find top earner
  const creditsByExec = {};
  filtered.forEach(p => {
    creditsByExec[p.execCode] = (creditsByExec[p.execCode] || 0) + p.amount;
  });

  let topCode = '-';
  let topAmt = 0;
  Object.keys(creditsByExec).forEach(code => {
    if (creditsByExec[code] > topAmt) {
      topAmt = creditsByExec[code];
      topCode = code;
    }
  });

  let topExecName = '-';
  if (topCode !== '-') {
    const match = employees.find(e => e.execCode.toLowerCase() === topCode.toLowerCase());
    topExecName = match ? `${match.name} (${topCode})` : topCode;
  }

  document.getElementById('rep-out-title').innerText = title;
  document.getElementById('rep-out-tx-count').innerText = txCount;
  document.getElementById('rep-out-revenue').innerText = '₹' + gross.toLocaleString();
  document.getElementById('rep-out-top-exec').innerText = topExecName + (topAmt > 0 ? ` (₹${topAmt.toLocaleString()})` : '');

  document.getElementById('report-output-box').classList.remove('hidden');
  showToast('Report generated successfully', 'success');
}

// ------------------------------------------
// Onboarding Approval Hub
// ------------------------------------------

function switchRegTab(tab) {
  document.getElementById('reg-tab-pending').classList.toggle('active', tab === 'pending');
  document.getElementById('reg-tab-history').classList.toggle('active', tab === 'history');
  document.getElementById('pending-reg-section').classList.toggle('hidden', tab !== 'pending');
  document.getElementById('processed-reg-section').classList.toggle('hidden', tab !== 'history');

  if (tab === 'pending') {
    renderPendingRegistrations();
  } else {
    renderProcessedHistory();
  }
}

function renderPendingRegistrations() {
  const regs = JSON.parse(localStorage.getItem('avx_registrations') || '[]');
  const pending = regs.filter(r => r.status === 'Pending');

  const tbody = document.getElementById('pending-reg-list-body');
  const tableWrapper = document.getElementById('pending-reg-table-wrapper');
  const emptyState = document.getElementById('no-pending-registrations');

  tbody.innerHTML = '';

  if (pending.length === 0) {
    tableWrapper.classList.add('hidden');
    emptyState.classList.remove('hidden');
    return;
  }

  tableWrapper.classList.remove('hidden');
  emptyState.classList.add('hidden');

  pending.forEach(r => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>
        <div class="user-cell-summary">
          <img src="${r.photo || 'https://via.placeholder.com/40'}" class="cell-avatar" alt="Avatar">
          <div class="cell-info">
            <span class="cell-name">${r.name}</span>
            <span class="cell-sub">${r.email}</span>
          </div>
        </div>
      </td>
      <td>
        <div class="cell-info">
          <span class="cell-name">${r.department}</span>
          <span class="cell-sub">${r.designation}</span>
        </div>
      </td>
      <td><code>${r.execCode}</code></td>
      <td>
        <span class="badge-status approved" style="cursor: pointer;" onclick="viewPhotoInModal('${(r.photo || '').replace(/'/g, "\\'")}')">
          <i class="fa-solid fa-image"></i> View Selfie
        </span>
      </td>
      <td>
        <button class="btn btn-secondary btn-sm" onclick="openDocInspection('${r.uid}')">
          <i class="fa-solid fa-file-shield"></i> Review Documents
        </button>
      </td>
    `;
    tbody.appendChild(tr);
  });
}

function renderProcessedHistory() {
  const processed = JSON.parse(localStorage.getItem('avx_processed_apps') || '[]');
  const tbody = document.getElementById('processed-reg-list-body');
  const tableWrapper = document.getElementById('processed-reg-table-wrapper');
  const emptyState = document.getElementById('no-processed-registrations');

  tbody.innerHTML = '';

  if (processed.length === 0) {
    tableWrapper.classList.add('hidden');
    emptyState.classList.remove('hidden');
    return;
  }

  tableWrapper.classList.remove('hidden');
  emptyState.classList.add('hidden');

  processed.reverse().forEach(r => {
    const tr = document.createElement('tr');
    const statusClass = r.status === 'Approved' ? 'approved' : 'rejected';
    tr.innerHTML = `
      <td>
        <div class="user-cell-summary">
          <img src="${r.photo || 'https://via.placeholder.com/40'}" class="cell-avatar" alt="Avatar">
          <div class="cell-info">
            <span class="cell-name">${r.name}</span>
            <span class="cell-sub">${r.email}</span>
          </div>
        </div>
      </td>
      <td>${r.department} — ${r.designation}</td>
      <td><span class="badge-status ${statusClass}">${r.status}</span></td>
      <td>${r.rejectionReason || '—'}</td>
    `;
    tbody.appendChild(tr);
  });
}

let activeApplicant = null;
let activeDocTab = 'aadhaar';
let rejectionMode = false;

function openDocInspection(uid) {
  const regs = JSON.parse(localStorage.getItem('avx_registrations') || '[]');
  const match = regs.find(r => r.uid === uid);

  if (!match) return;
  activeApplicant = match;
  rejectionMode = false;

  // Reset rejection UI
  document.getElementById('rejection-reason-wrapper').classList.add('hidden');
  document.getElementById('rejection-reason').value = '';
  document.getElementById('btn-reject-app').innerHTML = '<i class="fa-solid fa-circle-xmark"></i> Reject Application';

  // Set Profile fields
  document.getElementById('modal-app-id').value = uid;
  document.getElementById('modal-name').innerText = match.name;
  document.getElementById('modal-email').innerText = match.email;
  document.getElementById('modal-phone').innerText = match.mobile;
  document.getElementById('modal-dob').innerText = match.dob;
  document.getElementById('modal-guardian').innerText = match.guardianMobile;
  document.getElementById('modal-dept').innerText = match.department;
  document.getElementById('modal-desig').innerText = match.designation;
  document.getElementById('modal-code').innerText = match.execCode;
  document.getElementById('modal-mode').innerText = match.workMode;
  document.getElementById('modal-selfie').src = match.photo || 'https://via.placeholder.com/90';

  // Toggle active document tab
  showDocumentTab('aadhaar');

  document.getElementById('doc-inspection-modal').classList.remove('hidden');
}

function closeDocInspection() {
  document.getElementById('doc-inspection-modal').classList.add('hidden');
  activeApplicant = null;
  rejectionMode = false;
}

function showDocumentTab(docType) {
  activeDocTab = docType;

  // Toggle active state on buttons
  document.querySelectorAll('.doc-tab-btn').forEach(btn => {
    btn.classList.remove('active');
  });

  // Find current button and activate
  const btns = document.querySelectorAll('.doc-tab-btn');
  const btnMap = { 'aadhaar': 0, 'class10': 1, 'class12': 2, 'grad': 3, 'father': 4, 'mother': 5 };
  if (btns[btnMap[docType]]) {
    btns[btnMap[docType]].classList.add('active');
  }

  // Get data content
  let base64Data = null;
  if (docType === 'father') {
    base64Data = activeApplicant.documents['father-aadhaar'];
  } else if (docType === 'mother') {
    base64Data = activeApplicant.documents['mother-aadhaar'];
  } else {
    base64Data = activeApplicant.documents[docType];
  }

  const container = document.getElementById('document-preview-container');
  container.innerHTML = '';

  if (!base64Data) {
    container.innerHTML = `<p class="text-muted">No document uploaded for this section.</p>`;
    return;
  }

  // Check if it's PDF vs Image
  if (base64Data.startsWith('data:application/pdf')) {
    container.innerHTML = `
      <div class="pdf-placeholder">
        <i class="fa-solid fa-file-pdf"></i>
        <span>PDF Identity Document</span>
        <p class="help-text">Click the link below to open PDF in a new window</p>
        <a href="${base64Data}" target="_blank" class="btn btn-secondary btn-sm"><i class="fa-solid fa-up-right-from-square"></i> Open PDF File</a>
      </div>
    `;
  } else {
    container.innerHTML = `<img src="${base64Data}" class="doc-preview-img" alt="Document Preview">`;
  }
}

function toggleRejectionReason() {
  if (!rejectionMode) {
    // Show rejection textarea
    rejectionMode = true;
    document.getElementById('rejection-reason-wrapper').classList.remove('hidden');
    document.getElementById('btn-reject-app').innerHTML = '<i class="fa-solid fa-circle-xmark"></i> Confirm Rejection';
    document.getElementById('btn-reject-app').onclick = function() { processApplication(false); };
  } else {
    processApplication(false);
  }
}

function processApplication(isApprove) {
  if (!activeApplicant) return;

  const uid = activeApplicant.uid;
  let regs = JSON.parse(localStorage.getItem('avx_registrations') || '[]');
  let employees = JSON.parse(localStorage.getItem('avx_employees') || '[]');
  let processed = JSON.parse(localStorage.getItem('avx_processed_apps') || '[]');

  // Create processed record
  const processedRecord = {
    name: activeApplicant.name,
    email: activeApplicant.email,
    photo: activeApplicant.photo,
    department: activeApplicant.department,
    designation: activeApplicant.designation,
    status: isApprove ? 'Approved' : 'Rejected',
    rejectionReason: '',
    processedDate: new Date().toISOString()
  };

  if (isApprove) {
    // Generate new employee ID
    const newEmpId = 'EMP-' + (employees.length + 101);

    // Create employee object
    const newEmployee = {
      uid: newEmpId,
      name: activeApplicant.name,
      email: activeApplicant.email,
      mobile: activeApplicant.mobile,
      gender: activeApplicant.gender,
      dob: activeApplicant.dob,
      guardianMobile: activeApplicant.guardianMobile,
      password: activeApplicant.password,
      department: activeApplicant.department,
      designation: activeApplicant.designation,
      execCode: activeApplicant.execCode,
      workMode: activeApplicant.workMode,
      role: 'Executive', // Default role
      targetGoal: 30, // Default target
      achievedTargets: 0,
      status: 'Approved',
      isActive: true,
      photo: activeApplicant.photo
    };

    employees.push(newEmployee);
    localStorage.setItem('avx_employees', JSON.stringify(employees));

    showToast(`Application Approved! Created account: ${newEmpId}`, 'success');
  } else {
    const reason = document.getElementById('rejection-reason').value.trim() || 'No reason provided';
    processedRecord.rejectionReason = reason;
    showToast('Application Disapproved & Rejected.', 'warning');
  }

  // Save processed record
  processed.push(processedRecord);
  localStorage.setItem('avx_processed_apps', JSON.stringify(processed));

  // Remove from pending registrations
  regs = regs.filter(r => r.uid !== uid);
  localStorage.setItem('avx_registrations', JSON.stringify(regs));

  // Clean UI state
  closeDocInspection();
  renderPendingRegistrations();
  renderAdminStats();
}

// ------------------------------------------
// Employee Database & Target Assignment
// ------------------------------------------

function filterEmployees(filter) {
  currentEmployeeFilter = filter;

  // Update filter tabs
  document.querySelectorAll('.filter-tab').forEach(tab => tab.classList.remove('active'));
  document.getElementById(`emp-filter-${filter}`).classList.add('active');

  renderEmployeeDirectory();
}

function renderEmployeeDirectory() {
  const employees = JSON.parse(localStorage.getItem('avx_employees') || '[]');
  const tbody = document.getElementById('admin-employee-list-body');
  tbody.innerHTML = '';

  // Apply filter
  let filtered = employees;
  if (currentEmployeeFilter === 'active') {
    filtered = employees.filter(e => e.isActive !== false);
  } else if (currentEmployeeFilter === 'deactivated') {
    filtered = employees.filter(e => e.isActive === false);
  }

  if (filtered.length === 0) {
    tbody.innerHTML = `<tr><td colspan="6" class="text-center text-muted">No employees found matching this filter.</td></tr>`;
    return;
  }

  filtered.forEach(e => {
    const target = e.targetGoal || 30;
    const achieved = e.achievedTargets || 0;
    const pct = target > 0 ? Math.min(100, Math.round((achieved / target) * 100)) : 0;
    const isActive = e.isActive !== false;

    const tr = document.createElement('tr');
    if (!isActive) tr.classList.add('deactivated-row');

    tr.innerHTML = `
      <td>
        <div class="user-cell-summary">
          <img src="${e.photo || 'https://via.placeholder.com/40'}" class="cell-avatar" alt="Avatar">
          <div class="cell-info">
            <span class="cell-name">${e.name}</span>
            <span class="cell-sub">${e.uid} | ${e.email}</span>
          </div>
        </div>
      </td>
      <td>
        <div class="cell-info">
          <span class="cell-name">${e.department}</span>
          <span class="cell-sub">Code: <strong>${e.execCode}</strong> | <span class="badge-work-tag ${e.workMode.toLowerCase()}">${e.workMode}</span></span>
        </div>
      </td>
      <td><span class="badge-role">${e.role}</span></td>
      <td>
        <div class="table-target-bar">
          <div class="tb-text">
            <span>Progress</span>
            <strong>${achieved}/${target}</strong>
          </div>
          <div class="progress-bar-container" style="position:relative; height: 5px; transform:none;">
            <div class="progress-bar-fill" style="width: ${pct}%"></div>
          </div>
        </div>
      </td>
      <td>
        <label class="toggle-switch">
          <input type="checkbox" ${isActive ? 'checked' : ''} onchange="toggleEmployeeStatus('${e.uid}')">
          <span class="toggle-slider"></span>
        </label>
        <span class="toggle-label ${isActive ? 'active' : 'inactive'}">${isActive ? 'Active' : 'Inactive'}</span>
      </td>
      <td>
        <button class="btn btn-secondary btn-xs" onclick="openEmployeeModal('${e.uid}')">
          <i class="fa-solid fa-edit"></i> Edit / Target
        </button>
      </td>
    `;
    tbody.appendChild(tr);
  });
}

function toggleEmployeeStatus(uid) {
  let employees = JSON.parse(localStorage.getItem('avx_employees') || '[]');
  const idx = employees.findIndex(e => e.uid === uid);

  if (idx !== -1) {
    employees[idx].isActive = !employees[idx].isActive;
    localStorage.setItem('avx_employees', JSON.stringify(employees));

    const status = employees[idx].isActive ? 'activated' : 'deactivated';
    showToast(`${employees[idx].name} has been ${status}.`, employees[idx].isActive ? 'success' : 'warning');

    renderEmployeeDirectory();
    renderAdminStats();
  }
}

function openEmployeeModal(uid = '') {
  const modal = document.getElementById('employee-editor-modal');
  const title = document.getElementById('employee-editor-title');
  const form = document.getElementById('employee-editor-form');

  // Clear form
  form.reset();
  document.getElementById('editor-employee-uid').value = '';
  document.getElementById('editor-pass-req').classList.remove('hidden');
  document.getElementById('editor-password').required = true;

  if (uid) {
    // Edit Mode
    title.innerText = 'Modify Employee & Targets';
    document.getElementById('editor-pass-req').classList.add('hidden');
    document.getElementById('editor-password').required = false;

    const employees = JSON.parse(localStorage.getItem('avx_employees') || '[]');
    const e = employees.find(emp => emp.uid === uid);

    if (e) {
      document.getElementById('editor-employee-uid').value = e.uid;
      document.getElementById('editor-name').value = e.name;
      document.getElementById('editor-email').value = e.email;
      document.getElementById('editor-mobile').value = e.mobile;
      document.getElementById('editor-dept').value = e.department;
      document.getElementById('editor-desig').value = e.designation;
      document.getElementById('editor-code').value = e.execCode;
      document.getElementById('editor-workmode').value = e.workMode;
      document.getElementById('editor-role').value = e.role || 'Executive';
      document.getElementById('editor-targets').value = e.targetGoal || 30;
    }
  } else {
    // Add Mode
    title.innerText = 'Onboard New Employee';
  }

  modal.classList.remove('hidden');
}

function closeEmployeeModal() {
  document.getElementById('employee-editor-modal').classList.add('hidden');
}

function saveEmployee(event) {
  event.preventDefault();

  const uid = document.getElementById('editor-employee-uid').value;
  let employees = JSON.parse(localStorage.getItem('avx_employees') || '[]');

  const name = document.getElementById('editor-name').value;
  const email = document.getElementById('editor-email').value;
  const mobile = document.getElementById('editor-mobile').value;
  const department = document.getElementById('editor-dept').value;
  const designation = document.getElementById('editor-desig').value;
  const execCode = document.getElementById('editor-code').value.toUpperCase();
  const workMode = document.getElementById('editor-workmode').value;
  const role = document.getElementById('editor-role').value;
  const targetGoal = parseInt(document.getElementById('editor-targets').value);
  const password = document.getElementById('editor-password').value;

  if (uid) {
    // Edit existing employee
    const idx = employees.findIndex(e => e.uid === uid);
    if (idx !== -1) {
      employees[idx].name = name;
      employees[idx].email = email;
      employees[idx].mobile = mobile;
      employees[idx].department = department;
      employees[idx].designation = designation;
      employees[idx].execCode = execCode;
      employees[idx].workMode = workMode;
      employees[idx].role = role;
      employees[idx].targetGoal = targetGoal;
      if (password) {
        employees[idx].password = password;
      }
      showToast('Employee updated successfully', 'success');
    }
  } else {
    // Add new employee
    const newId = 'EMP-' + (employees.length + 101);
    const newEmployee = {
      uid: newId,
      name: name,
      email: email,
      mobile: mobile,
      password: password,
      department: department,
      designation: designation,
      execCode: execCode,
      workMode: workMode,
      role: role,
      targetGoal: targetGoal,
      achievedTargets: 0,
      status: 'Approved',
      isActive: true,
      photo: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=200' // default avatar
    };
    employees.push(newEmployee);
    showToast(`Added employee: ${newId}`, 'success');
  }

  localStorage.setItem('avx_employees', JSON.stringify(employees));
  closeEmployeeModal();
  renderEmployeeDirectory();
  renderAdminStats();
}

// ------------------------------------------
// Awards & Recognition System
// ------------------------------------------

function calculateMonthlyAwards() {
  const employees = JSON.parse(localStorage.getItem('avx_employees') || '[]');
  const activeEmployees = employees.filter(e => e.isActive !== false && e.achievedTargets > 0);

  if (activeEmployees.length === 0) {
    return { employeeOfMonth: null, kingOfConversion: null, queenOfConversion: null };
  }

  // Sort by achieved targets descending
  const sorted = [...activeEmployees].sort((a, b) => b.achievedTargets - a.achievedTargets);

  // Employee of the Month - highest achiever overall
  const employeeOfMonth = sorted[0] || null;

  // King of Conversion - top male performer
  const males = sorted.filter(e => e.gender === 'Male');
  const kingOfConversion = males[0] || null;

  // Queen of Conversion - top female performer
  const females = sorted.filter(e => e.gender === 'Female');
  const queenOfConversion = females[0] || null;

  return { employeeOfMonth, kingOfConversion, queenOfConversion };
}

function renderAwardsTab() {
  const awards = calculateMonthlyAwards();
  const container = document.getElementById('awards-cards-container');

  const monthNames = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const now = new Date();
  const currentMonthName = monthNames[now.getMonth()];

  const renderCard = (title, icon, winner, color) => {
    if (winner) {
      return `
        <div class="award-card">
          <div class="award-icon">${icon}</div>
          <div class="award-title">${title}</div>
          <img src="${winner.photo || 'https://via.placeholder.com/70'}" class="award-winner-photo" alt="${winner.name}">
          <div class="award-winner-name">${winner.name}</div>
          <div class="award-winner-stats">${winner.achievedTargets} targets achieved · ${winner.department}</div>
          <div class="award-winner-stats" style="font-size:0.75rem; margin-top:4px; color:var(--text-gold);">
            ${currentMonthName} ${now.getFullYear()}
          </div>
        </div>
      `;
    } else {
      return `
        <div class="award-card">
          <div class="award-icon">${icon}</div>
          <div class="award-title">${title}</div>
          <p class="no-winner">No eligible ${title.toLowerCase().includes('queen') ? 'female' : title.toLowerCase().includes('king') ? 'male' : ''} performers found</p>
        </div>
      `;
    }
  };

  container.innerHTML =
    renderCard('Employee of the Month', '🏆', awards.employeeOfMonth) +
    renderCard('King of Conversion', '👑', awards.kingOfConversion) +
    renderCard('Queen of Conversion', '👸', awards.queenOfConversion);

  // Enable/disable send button
  const btn = document.getElementById('btn-send-congrats');
  const hasWinners = awards.employeeOfMonth || awards.kingOfConversion || awards.queenOfConversion;
  btn.disabled = !hasWinners;
}

function openCongratsEmailPreview() {
  const awards = calculateMonthlyAwards();
  const monthNames = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const now = new Date();
  const currentMonthName = monthNames[now.getMonth()];
  const year = now.getFullYear();

  let emailsHTML = '';

  const buildEmailPreview = (winner, awardTitle, emoji) => {
    if (!winner) return '';
    return `
      <div class="email-preview-container" style="margin-bottom: 20px;">
        <div class="email-header-banner">
          <h2>🎉 AVERIXIS SOLUTIONS</h2>
          <p>Monthly Performance Awards — ${currentMonthName} ${year}</p>
        </div>
        <div class="email-body-content">
          <p><strong>To:</strong> ${winner.email}</p>
          <p><strong>Subject:</strong> Congratulations! You've been recognized as ${awardTitle}!</p>
          <hr style="border:1px solid #eee; margin:12px 0;">
          <h3>Dear ${winner.name},</h3>
          <p>We are thrilled to announce that you have been selected as the <strong>${awardTitle}</strong> for ${currentMonthName} ${year}!</p>
          <div class="award-highlight">
            <span class="emoji">${emoji}</span>
            <strong style="font-size:1.1rem; color:#B8860B;">${awardTitle}</strong><br>
            <span style="color:#666;">${winner.achievedTargets} Targets Achieved · ${winner.department} Department</span>
          </div>
          <p>Your exceptional performance and dedication have set a benchmark for the entire team. We appreciate your hard work and commitment to excellence.</p>
          <p>Keep up the amazing work!</p>
          <p style="margin-top:20px;">Warm regards,<br><strong>Averixis Solutions Management Team</strong></p>
        </div>
        <div class="email-footer-section">
          <p>© ${year} Averixis Solutions Private Limited · This is an automated system email</p>
        </div>
      </div>
    `;
  };

  emailsHTML += buildEmailPreview(awards.employeeOfMonth, 'Employee of the Month', '🏆');
  emailsHTML += buildEmailPreview(awards.kingOfConversion, 'King of Conversion', '👑');
  emailsHTML += buildEmailPreview(awards.queenOfConversion, 'Queen of Conversion', '👸');

  if (!emailsHTML) {
    emailsHTML = '<p class="text-center text-muted">No award winners to send emails to.</p>';
  }

  document.getElementById('email-preview-body').innerHTML = emailsHTML;
  document.getElementById('email-preview-modal').classList.remove('hidden');
}

function closeEmailPreview() {
  document.getElementById('email-preview-modal').classList.add('hidden');
}

function sendCongratsEmails() {
  const awards = calculateMonthlyAwards();
  const monthNames = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const now = new Date();
  const currentMonthName = monthNames[now.getMonth()];
  const year = now.getFullYear();

  let sentCount = 0;

  // Save award records
  const awardRecords = JSON.parse(localStorage.getItem('avx_awards') || '[]');

  const sendOne = (winner, awardTitle) => {
    if (!winner) return;

    // Try to open mailto link
    const subject = encodeURIComponent(`Congratulations! ${awardTitle} - ${currentMonthName} ${year}`);
    const body = encodeURIComponent(
      `Dear ${winner.name},\n\n` +
      `We are thrilled to announce that you have been selected as the ${awardTitle} for ${currentMonthName} ${year}!\n\n` +
      `Your ${winner.achievedTargets} achieved targets in the ${winner.department} department have set a benchmark for the entire team.\n\n` +
      `Keep up the amazing work!\n\n` +
      `Warm regards,\nAverixis Solutions Management Team`
    );

    window.open(`mailto:${winner.email}?subject=${subject}&body=${body}`, '_blank');
    sentCount++;

    // Save award record
    awardRecords.push({
      empId: winner.uid,
      name: winner.name,
      email: winner.email,
      award: awardTitle,
      month: `${currentMonthName} ${year}`,
      date: now.toISOString()
    });
  };

  sendOne(awards.employeeOfMonth, 'Employee of the Month');
  sendOne(awards.kingOfConversion, 'King of Conversion');
  sendOne(awards.queenOfConversion, 'Queen of Conversion');

  localStorage.setItem('avx_awards', JSON.stringify(awardRecords));

  closeEmailPreview();
  showToast(`${sentCount} congratulation email(s) triggered! Check your email client.`, 'success');
}

// ------------------------------------------
// Razorpay Simulator
// ------------------------------------------

// Auto update amount on course change
document.getElementById('rzp-course').addEventListener('change', function () {
  const map = {
    'Advanced Full Stack Development': 45000,
    'Data Science & Machine Learning': 60000,
    'Digital Marketing Intensive': 25000,
    'Cloud Architect Mastery': 50000
  };
  const val = this.value;
  if (map[val]) {
    document.getElementById('rzp-amount').value = map[val];
  }
});

function simulateRazorpayPayment(event) {
  event.preventDefault();

  const studentName = document.getElementById('rzp-student-name').value;
  const course = document.getElementById('rzp-course').value;
  const amount = parseInt(document.getElementById('rzp-amount').value);
  const execCode = document.getElementById('rzp-exec-code').value.toUpperCase().trim();

  let employees = JSON.parse(localStorage.getItem('avx_employees') || '[]');
  const matchIdx = employees.findIndex(e => e.execCode.toLowerCase() === execCode.toLowerCase());

  if (matchIdx === -1) {
    showToast(`Payment failed! Invalid Executive Code: ${execCode}.`, 'error');
    return;
  }

  // Check if employee is active
  if (employees[matchIdx].isActive === false) {
    showToast(`Payment failed! Employee with code ${execCode} is deactivated.`, 'error');
    return;
  }

  // Generate Transaction details
  const txId = 'pay_rzp_' + Math.random().toString(36).substring(2, 8).toUpperCase();
  const now = new Date();
  const dateStr = now.getFullYear() + '-' + String(now.getMonth() + 1).padStart(2, '0') + '-' + String(now.getDate()).padStart(2, '0');

  // Add Payment
  const payments = JSON.parse(localStorage.getItem('avx_payments') || '[]');
  payments.push({
    date: dateStr,
    studentName: studentName,
    course: course,
    amount: amount,
    execCode: execCode,
    txId: txId
  });
  localStorage.setItem('avx_payments', JSON.stringify(payments));

  // Increment achieved targets for the employee
  employees[matchIdx].achievedTargets = (employees[matchIdx].achievedTargets || 0) + 1;
  localStorage.setItem('avx_employees', JSON.stringify(employees));

  // Reset form
  document.getElementById('rzp-student-name').value = '';
  document.getElementById('rzp-exec-code').value = '';

  showToast(`Success! Verified payment of ₹${amount.toLocaleString()} linked to ${employees[matchIdx].name}`, 'success');

  // Re-render
  renderRecentPaymentsStream();
  renderAdminStats();
  initRevenueChart();
}

function renderRecentPaymentsStream() {
  const payments = JSON.parse(localStorage.getItem('avx_payments') || '[]');
  const employees = JSON.parse(localStorage.getItem('avx_employees') || '[]');
  const sorted = payments.slice().reverse();

  const stream = document.getElementById('recent-payments-logs');
  stream.innerHTML = '';

  if (sorted.length === 0) {
    stream.innerHTML = `<p class="text-muted text-center">No payment transactions processed yet.</p>`;
    return;
  }

  sorted.forEach(p => {
    const match = employees.find(e => e.execCode.toLowerCase() === p.execCode.toLowerCase());
    const empName = match ? match.name : 'Unknown';

    const card = document.createElement('div');
    card.className = 'payment-log-card';
    card.innerHTML = `
      <div class="payment-log-left">
        <strong>${p.studentName}</strong>
        <span>Course: ${p.course}</span>
        <span>Referral: ${empName}</span>
      </div>
      <div class="payment-log-right">
        <span class="log-amount">₹${p.amount.toLocaleString()}</span>
        <span class="log-code-badge">${p.execCode}</span>
        <span style="font-size: 0.65rem; color: var(--text-muted)">${p.date}</span>
      </div>
    `;
    stream.appendChild(card);
  });
}

// ------------------------------------------
// Toast Utility Notification
// ------------------------------------------

let toastTimeout;
function showToast(message, type = 'success') {
  const toast = document.getElementById('toast');
  if (!toast) return;

  clearTimeout(toastTimeout);

  toast.innerText = message;
  toast.className = `toast ${type}`;
  toast.classList.remove('hidden');

  // Trigger brief entry bounce
  toast.style.transform = 'scale(1.05)';
  setTimeout(() => toast.style.transform = 'scale(1)', 150);

  toastTimeout = setTimeout(() => {
    toast.classList.add('hidden');
  }, 5000);
}

// Initialize Application database
window.addEventListener('DOMContentLoaded', () => {
  initDatabase();
  // Clear any residual session
  currentSession = null;
  updateHeaderBadge();
});
