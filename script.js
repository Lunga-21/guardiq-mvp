const startBtn = document.getElementById('startBtn');
const panicBtn = document.getElementById('panicBtn');
const safeBtn = document.getElementById('safeBtn');
const dispatchBtn = document.getElementById('dispatchBtn');

const dashVehicle = document.getElementById('dashVehicle');
const dashDriver = document.getElementById('dashDriver');
const dashStatus = document.getElementById('dashStatus');

const alertBox = document.getElementById('alertBox');
const systemStatus = document.getElementById('systemStatus');
const riskLevel = document.getElementById('riskLevel');

const mapDot = document.getElementById('mapDot');
const dashMapDot = document.getElementById('dashMapDot');
const driverPinLabel = document.getElementById('driverPinLabel');
const dashPinLabel = document.getElementById('dashPinLabel');

const trackerMode = document.getElementById('trackerMode');
const exactLocation = document.getElementById('exactLocation');
const currentLocation = document.getElementById('currentLocation');
const trackerReading = document.getElementById('trackerReading');
const recoveryStatus = document.getElementById('recoveryStatus');
const nextAction = document.getElementById('nextAction');
const activityLog = document.getElementById('activityLog');

const driverName = document.getElementById('driverName');
const vehicleId = document.getElementById('vehicleId');
const routeName = document.getElementById('routeName');

const routePoints = [
  { left: 55, top: 105, name: 'Pretoria CBD Depot', coords: '-25.7479, 28.2293' },
  { left: 120, top: 105, name: 'Transfer Point', coords: '-25.7504, 28.2088' },
  { left: 190, top: 105, name: 'Main Corridor', coords: '-25.7348, 28.2461' },
  { left: 255, top: 105, name: 'Mamelodi Route', coords: '-25.7112, 28.3547' }
];

let tripInterval = null;
let currentPointIndex = 0;
let tripActive = false;
let emergencyActive = false;

function addLog(message) {
  const time = new Date().toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit'
  });

  const li = document.createElement('li');
  li.textContent = `${time} — ${message}`;

  if (activityLog.children.length === 1 && activityLog.children[0].textContent === 'No trip activity yet.') {
    activityLog.innerHTML = '';
  }

  activityLog.prepend(li);

  while (activityLog.children.length > 3) {
    activityLog.removeChild(activityLog.lastChild);
  }
}

function syncFields() {
  dashVehicle.textContent = vehicleId.value;
  dashDriver.textContent = driverName.value;
  dashPinLabel.textContent = vehicleId.value;
}

function setMarkerPosition(left, top) {
  mapDot.style.left = left + 'px';
  mapDot.style.top = top + 'px';
  driverPinLabel.style.left = (left - 12) + 'px';
  driverPinLabel.style.top = (top + 32) + 'px';

  dashMapDot.style.left = left + 'px';
  dashMapDot.style.top = top + 'px';
  dashPinLabel.style.left = (left - 12) + 'px';
  dashPinLabel.style.top = (top + 32) + 'px';
}

function updateLocation(point) {
  currentLocation.textContent = point.name;
  exactLocation.textContent = point.name;
  trackerReading.textContent = point.coords;
  setMarkerPosition(point.left, point.top);
}

function stopTripAnimation() {
  if (tripInterval) {
    clearInterval(tripInterval);
    tripInterval = null;
  }
}

function setNormalState() {
  systemStatus.textContent = 'Monitoring Active';
  systemStatus.style.background = '#d1fae5';
  systemStatus.style.color = '#065f46';

  riskLevel.textContent = 'Risk: Low';
  riskLevel.style.background = 'rgba(255,255,255,0.92)';
  riskLevel.style.color = '#166534';

  mapDot.classList.remove('alert-mode');
  dashMapDot.classList.remove('alert-mode');
}

function setTripState() {
  systemStatus.textContent = 'Tracking Active';
  systemStatus.style.background = '#dbeafe';
  systemStatus.style.color = '#1d4ed8';

  riskLevel.textContent = 'Risk: Medium';
  riskLevel.style.background = '#fff7ed';
  riskLevel.style.color = '#b45309';

  mapDot.classList.remove('alert-mode');
  dashMapDot.classList.remove('alert-mode');
}

function setEmergencyState() {
  systemStatus.textContent = 'Emergency Detected';
  systemStatus.style.background = '#fee2e2';
  systemStatus.style.color = '#991b1b';

  riskLevel.textContent = 'Risk: High';
  riskLevel.style.background = '#fee2e2';
  riskLevel.style.color = '#991b1b';

  mapDot.classList.add('alert-mode');
  dashMapDot.classList.add('alert-mode');
}

function advanceTrip() {
  currentPointIndex = (currentPointIndex + 1) % routePoints.length;
  updateLocation(routePoints[currentPointIndex]);
}

function startTripAnimation() {
  stopTripAnimation();

  tripInterval = setInterval(() => {
    if (!tripActive || emergencyActive) return;
    advanceTrip();
  }, 2000);
}

startBtn.addEventListener('click', () => {
  syncFields();

  tripActive = true;
  emergencyActive = false;
  currentPointIndex = 0;

  updateLocation(routePoints[currentPointIndex]);
  setTripState();

  dashStatus.textContent = 'Tracking Active';
  trackerMode.textContent = 'Live micro-tracking active';

  alertBox.textContent = `GuardIQ is tracking ${vehicleId.value} on the ${routeName.value} route.`;
  alertBox.style.background = '#ecfeff';
  alertBox.style.borderColor = '#a5f3fc';
  alertBox.style.color = '#155e75';

  recoveryStatus.textContent = 'No dispatch required';
  nextAction.textContent = 'Continue monitoring the trip in real time.';

  driverPinLabel.textContent = 'Vehicle live';
  dashPinLabel.textContent = vehicleId.value;

  activityLog.innerHTML = '';
  addLog('Trip started.');

  startTripAnimation();
});

panicBtn.addEventListener('click', () => {
  syncFields();

  tripActive = false;
  emergencyActive = true;
  stopTripAnimation();

  const point = {
    left: 190,
    top: 130,
    name: 'Mamelodi East - Incident Zone',
    coords: '-25.7245, 28.3108'
  };

  updateLocation(point);
  setEmergencyState();

  dashStatus.textContent = 'Emergency Detected';
  trackerMode.textContent = 'Emergency tracking active';

  alertBox.textContent = `Emergency alert triggered by ${driverName.value}. The vehicle location has been shared in real time. The response team can now be dispatched.`;
  alertBox.style.background = '#fee2e2';
  alertBox.style.borderColor = '#fecaca';
  alertBox.style.color = '#991b1b';

  recoveryStatus.textContent = 'Awaiting dispatch';
  nextAction.textContent = 'Dispatch the response team immediately.';

  driverPinLabel.textContent = 'Emergency location';
  dashPinLabel.textContent = vehicleId.value + ' • ALERT';

  addLog('Panic button clicked.');
});

dispatchBtn.addEventListener('click', () => {
  if (!emergencyActive) return;

  recoveryStatus.textContent = 'Response team dispatched';
  nextAction.textContent = 'Response team is on the way to the vehicle location.';

  addLog('Response team dispatched.');
});

safeBtn.addEventListener('click', () => {
  tripActive = false;
  emergencyActive = false;
  stopTripAnimation();

  currentPointIndex = 3;
  updateLocation(routePoints[currentPointIndex]);
  setNormalState();

  dashStatus.textContent = 'Driver Marked Safe';
  trackerMode.textContent = 'Tracker armed';

  alertBox.textContent = 'Incident closed. The driver has been marked safe and monitoring has returned to normal.';
  alertBox.style.background = '#ecfeff';
  alertBox.style.borderColor = '#a5f3fc';
  alertBox.style.color = '#155e75';

  recoveryStatus.textContent = 'No dispatch required';
  nextAction.textContent = 'System ready for the next monitored trip.';

  driverPinLabel.textContent = 'Vehicle live';
  dashPinLabel.textContent = vehicleId.value;
});

[driverName, vehicleId, routeName].forEach(input => {
  input.addEventListener('input', syncFields);
});

syncFields();
updateLocation(routePoints[0]);
setNormalState();