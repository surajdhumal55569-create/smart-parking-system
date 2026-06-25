import { initializeApp } from "https://www.gstatic.com/firebasejs/12.15.0/firebase-app.js";

import {
  getDatabase,
  ref,
  onValue,
  set,
  update
} from "https://www.gstatic.com/firebasejs/12.15.0/firebase-database.js";

const firebaseConfig = {
  apiKey: "AIzaSyDBPf_S2R8i5kBeZp_yFu01fxRN0YBNFa8",
  authDomain: "smart-parking-scoe.firebaseapp.com",
  databaseURL: "https://smart-parking-scoe-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "smart-parking-scoe",
  storageBucket: "smart-parking-scoe.firebasestorage.app",
  messagingSenderId: "1021912982134",
  appId: "1:1021912982134:web:bb95ce6d37d05d790d7557",
  measurementId: "G-PRGNPLH98V"
};

const app = initializeApp(firebaseConfig);
const db = getDatabase(app);

const COLLEGE_CENTER = { lat: 18.466921, lng: 73.826561 };
const DEMO_USER_LOCATION = { lat: 18.4665, lng: 73.8272 };
const INITIAL_ZOOM = 16;
const SELECTED_SLOT_ZOOM = 17;

const mapBounds = L.latLngBounds(
  [18.4219, 73.7795],
  [18.5119, 73.8735]
);

const slotLabelMap = {
  slot1: "A1",
  slot2: "B1",
  slot3: "C1",
  slot4: "D1",
  slot5: "E1",
  slot6: "F1",
  slot7: "G1",
  slot8: "H1"
};

const fixedSlotLocations = {
  slot1: {
    name: "Parking Slot A1",
    area: "Parking Zone A",
    physicalSlot: 1,
    lat: 18.4668,
    lng: 73.8267,
    spaceSize: "sedan"
  },
  slot2: {
    name: "Parking Slot B1",
    area: "Parking Zone B",
    physicalSlot: 2,
    lat: 18.4672,
    lng: 73.8265,
    spaceSize: "compact"
  },
  slot3: {
    name: "Parking Slot C1",
    area: "Parking Zone C",
    physicalSlot: 3,
    lat: 18.4676,
    lng: 73.8263,
    spaceSize: "suv"
  },
  slot4: {
    name: "Parking Slot D1",
    area: "Parking Zone D",
    physicalSlot: 4,
    lat: 18.468,
    lng: 73.8261,
    spaceSize: "sedan"
  },
  slot5: {
    name: "Parking Slot E1",
    area: "Parking Zone E",
    physicalSlot: 5,
    lat: 18.4666,
    lng: 73.8272,
    spaceSize: "suv"
  },
  slot6: {
    name: "Parking Slot F1",
    area: "Parking Zone F",
    physicalSlot: 6,
    lat: 18.467,
    lng: 73.827,
    spaceSize: "large"
  },
  slot7: {
    name: "Parking Slot G1",
    area: "Parking Zone G",
    physicalSlot: 7,
    lat: 18.4674,
    lng: 73.8268,
    spaceSize: "ev_suv"
  },
  slot8: {
    name: "Parking Slot H1",
    area: "Parking Zone H",
    physicalSlot: 8,
    lat: 18.4678,
    lng: 73.8266,
    spaceSize: "ev_suv"
  }
};

const parkingOffsets = {
  slot1: { latOffset: 0.002, lngOffset: 0.0015 },
  slot2: { latOffset: -0.002, lngOffset: 0.0018 },
  slot3: { latOffset: 0.0026, lngOffset: -0.0018 },
  slot4: { latOffset: -0.0027, lngOffset: -0.0017 },
  slot5: { latOffset: 0.0034, lngOffset: 0.0026 },
  slot6: { latOffset: -0.0034, lngOffset: 0.0025 },
  slot7: { latOffset: 0.0032, lngOffset: -0.0028 },
  slot8: { latOffset: -0.0036, lngOffset: -0.0026 }
};

const PARKING_RATES_PER_HOUR = {
  bike: 3,
  twoWheeler: 3,
  hatchback: 12,
  sedan: 15,
  suv: 20,
  ev: 25,
  defaultCar: 15
};

const ACTIVE_BOOKING_STATUSES = new Set(["reserved", "active", "parked"]);

const elements = {
  vehicleSelect: document.getElementById("vehicleSelect"),
  statusBox: document.getElementById("statusBox") || document.getElementById("statusText"),
  availableSpotsList: document.getElementById("availableSpotsList"),
  liveParkingSummary: document.getElementById("liveParkingSummary"),
  selectedVehicleInfo: document.getElementById("selectedVehicleInfo"),
  totalSlotsCount: document.getElementById("totalSlotsCount"),
  availableSlotsCount: document.getElementById("availableSlotsCount"),
  occupiedSlotsCount: document.getElementById("occupiedSlotsCount"),
  reservedSlotsCount: document.getElementById("reservedSlotsCount"),
  suitableSlotsCount: document.getElementById("suitableSlotsCount"),
  mapAvailableCount: document.getElementById("mapAvailableCount"),
  mapReservedCount: document.getElementById("mapReservedCount"),
  mapOccupiedCount: document.getElementById("mapOccupiedCount"),
  selectedSpacePanel: document.getElementById("selectedSpacePanel"),
  selectedSpaceInfo: document.getElementById("selectedSpaceInfo"),
  bottomSheet: document.getElementById("bottomSheet"),
  sheetHandle: document.getElementById("sheetHandle"),
  bookingOverlay: document.getElementById("bookingOverlay"),
  closeBookingButton: document.getElementById("closeBookingButton"),
  bookingForm: document.getElementById("bookingForm"),
  bookingVehicleType: document.getElementById("bookingVehicleType"),
  bookingSlot: document.getElementById("bookingSlot"),
  vehicleNumberInput: document.getElementById("vehicleNumberInput"),
  bookingDurationSelect: document.getElementById("bookingDurationSelect"),
  customMinutesInput: document.getElementById("customMinutesInput"),
  bookingChargeText: document.getElementById("bookingChargeText"),
  bookingMessage: document.getElementById("bookingMessage"),
  bookNowButton: document.getElementById("bookNowButton"),
  cancelBookingModalButton: document.getElementById("cancelBookingModalButton"),
  useLocationButton: document.getElementById("useLocationButton"),
  showAllButton: document.getElementById("showAllButton"),
  googleMapsButton: document.getElementById("googleMapsButton"),
  selectedSpotActions: document.getElementById("selectedSpotActions")
};

let cars = {};
let parkingSpaces = {};
let latestParkingSnapshot = {};
let bookings = {};
let selectedCarId = "";
let userLocation = { ...DEMO_USER_LOCATION };
let selectedSlot = null;
let activeBooking = null;
let userMarker = null;
let parkingMarkers = new Map();
let markersLayer;
let routeLine = null;
let bookingCountdownTimer = null;
let bottomSheetState = "half";
let sheetDragStartY = 0;
let sheetDragMoved = false;

const map = L.map("map", {
  zoomControl: false,
  maxBounds: mapBounds,
  maxBoundsViscosity: 1.0,
  minZoom: 14,
  maxZoom: 18
}).setView([COLLEGE_CENTER.lat, COLLEGE_CENTER.lng], INITIAL_ZOOM);

L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
  maxZoom: 19,
  attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
}).addTo(map);

markersLayer = L.layerGroup().addTo(map);

function setStatus(message) {
  if (elements.statusBox) {
    elements.statusBox.textContent = message;
  }
}

function showSystemStatus(message) {
  console.info(message);
}

function refreshMapSize() {
  window.requestAnimationFrame(() => {
    map.invalidateSize({ pan: false });
  });
}

function refreshMapSizeSoon() {
  refreshMapSize();
  window.setTimeout(refreshMapSize, 250);
}

function isMobileLayout() {
  return window.matchMedia("(max-width: 768px)").matches;
}

function setBottomSheetState(state) {
  if (!elements.bottomSheet) return;

  bottomSheetState = state;
  elements.bottomSheet.classList.remove("is-collapsed", "is-half", "is-expanded");
  elements.bottomSheet.classList.add(`is-${state}`);

  if (elements.sheetHandle) {
    elements.sheetHandle.setAttribute("aria-expanded", String(state === "expanded"));
  }

  refreshMapSizeSoon();
}

function cycleBottomSheetState() {
  if (!isMobileLayout()) return;

  const nextState = bottomSheetState === "collapsed"
    ? "half"
    : bottomSheetState === "half" ? "expanded" : "collapsed";

  setBottomSheetState(nextState);
}

function openBottomSheetForDetails() {
  if (isMobileLayout()) {
    setBottomSheetState("expanded");
  }
}

function resetBottomSheetToBrowsing() {
  if (isMobileLayout()) {
    setBottomSheetState("half");
  }
}

function initBottomSheetControls() {
  if (!elements.sheetHandle || !elements.bottomSheet) return;

  elements.sheetHandle.addEventListener("click", () => {
    if (sheetDragMoved) {
      sheetDragMoved = false;
      return;
    }

    cycleBottomSheetState();
  });

  elements.sheetHandle.addEventListener("touchstart", (event) => {
    if (!isMobileLayout()) return;

    sheetDragStartY = event.touches[0]?.clientY || 0;
    sheetDragMoved = false;
    elements.bottomSheet.classList.add("is-dragging");
  }, { passive: true });

  elements.sheetHandle.addEventListener("touchmove", (event) => {
    if (!isMobileLayout() || !sheetDragStartY) return;
    const currentY = event.touches[0]?.clientY || sheetDragStartY;
    if (Math.abs(currentY - sheetDragStartY) > 8) {
      sheetDragMoved = true;
    }
  }, { passive: true });

  elements.sheetHandle.addEventListener("touchend", (event) => {
    if (!isMobileLayout()) return;

    const endY = event.changedTouches[0]?.clientY || sheetDragStartY;
    const dragDistance = endY - sheetDragStartY;
    elements.bottomSheet.classList.remove("is-dragging");
    sheetDragStartY = 0;

    if (dragDistance < -38) {
      setBottomSheetState(bottomSheetState === "collapsed" ? "half" : "expanded");
    } else if (dragDistance > 38) {
      setBottomSheetState(bottomSheetState === "expanded" ? "half" : "collapsed");
    }
  }, { passive: true });
}

function getSlotCoordinates(slotId) {
  const offset = parkingOffsets[slotId] || { latOffset: 0, lngOffset: 0 };
  return {
    lat: userLocation.lat + offset.latOffset,
    lng: userLocation.lng + offset.lngOffset
  };
}

function getMapBoundsAroundUser() {
  return L.latLngBounds(
    [userLocation.lat - 0.05, userLocation.lng - 0.05],
    [userLocation.lat + 0.05, userLocation.lng + 0.05]
  );
}

function updateMapBoundsAroundUser() {
  map.setMaxBounds(getMapBoundsAroundUser());
}

function isSpaceAvailable(space) {
  return space.active !== false && space.occupied !== true;
}

function getActiveBookingForSpace(space) {
  const now = Date.now();

  if (
    ACTIVE_BOOKING_STATUSES.has(activeBooking?.status) &&
    Number(activeBooking.expiresAt) > now &&
    (activeBooking.physicalSlot === space.id || activeBooking.slotId === space.slotCode)
  ) {
    return activeBooking;
  }

  return Object.values(bookings).find((booking) => {
    if (!booking || !ACTIVE_BOOKING_STATUSES.has(booking.status)) return false;
    if (Number(booking.expiresAt) <= now) return false;
    return booking.physicalSlot === space.id || booking.slotId === space.slotCode;
  });
}

function getDisplayStatus(space) {
  const activeSpaceBooking = getActiveBookingForSpace(space);

  if (!isSpaceAvailable(space)) {
    return activeSpaceBooking ? "parked" : "occupied";
  }

  return activeSpaceBooking ? "reserved" : "available";
}

function isSpaceBookable(space) {
  return getDisplayStatus(space) === "available";
}

function getStatusLabel(status) {
  if (status === "parked") return "Parking Active";
  if (status === "reserved") return "Reserved";
  if (status === "occupied") return "Occupied";
  return "Available";
}

function getStatusClass(status) {
  if (status === "parked") return "parked";
  if (status === "reserved") return "reserved";
  if (status === "occupied") return "occupied";
  return "available";
}

function isSpaceCompatibleWithCar(space, car) {
  if (!space || !car) return false;

  const normalHierarchy = {
    compact: 1,
    sedan: 2,
    suv: 3,
    large: 4
  };

  const evHierarchy = {
    ev_compact: 1,
    ev_suv: 2
  };

  const carType = car.vehicleType;
  const spaceSize = space.spaceSize;

  if (!carType || !spaceSize) return false;

  if (normalHierarchy[carType] && normalHierarchy[spaceSize]) {
    return normalHierarchy[carType] <= normalHierarchy[spaceSize];
  }

  if (evHierarchy[carType] && evHierarchy[spaceSize]) {
    return evHierarchy[carType] <= evHierarchy[spaceSize];
  }

  return false;
}

function getRateKeyForVehicle(vehicleType) {
  if (!vehicleType) return "defaultCar";
  if (vehicleType.includes("ev")) return "ev";
  if (vehicleType === "compact") return "hatchback";
  if (vehicleType === "large") return "suv";
  if (PARKING_RATES_PER_HOUR[vehicleType]) return vehicleType;
  return "defaultCar";
}

function getHourlyRateForVehicle(vehicleType) {
  return PARKING_RATES_PER_HOUR[getRateKeyForVehicle(vehicleType)];
}

function getBookingMinutes() {
  const customMinutes = Number(elements.customMinutesInput.value);
  if (customMinutes) {
    return Math.min(240, Math.max(15, customMinutes));
  }

  return Number(elements.bookingDurationSelect.value || 15);
}

function calculateBookingCharge(vehicleType, minutes) {
  const hourlyRate = getHourlyRateForVehicle(vehicleType);
  return {
    hourlyRate,
    totalCharge: Math.ceil((hourlyRate / 60) * minutes)
  };
}

function normalizeVehicleNumber(value) {
  return String(value || "").toUpperCase().replace(/\s+/g, "").trim();
}

function isValidVehicleNumber(value) {
  return normalizeVehicleNumber(value).length >= 6;
}

function generateOtp() {
  return String(Math.floor(100000 + Math.random() * 900000));
}

function generateBookingId() {
  return `booking_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

function getDistanceKm(origin, destination) {
  const earthRadiusKm = 6371;
  const latDistance = toRadians(destination.lat - origin.lat);
  const lngDistance = toRadians(destination.lng - origin.lng);
  const originLat = toRadians(origin.lat);
  const destinationLat = toRadians(destination.lat);
  const a =
    Math.sin(latDistance / 2) * Math.sin(latDistance / 2) +
    Math.cos(originLat) * Math.cos(destinationLat) *
    Math.sin(lngDistance / 2) * Math.sin(lngDistance / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return earthRadiusKm * c;
}

function toRadians(degrees) {
  return degrees * (Math.PI / 180);
}

function addDistanceToSpace(space) {
  return {
    ...space,
    distanceKm: getDistanceKm(userLocation, space)
  };
}

function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function formatSpaceSize(spaceSize) {
  return String(spaceSize || "-")
    .replaceAll("_", " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function getGoogleMapsUrl(space) {
  return `https://www.google.com/maps/dir/?api=1&origin=${userLocation.lat},${userLocation.lng}&destination=${space.lat},${space.lng}&travelmode=driving`;
}

function clearRouteLine() {
  if (routeLine) {
    map.removeLayer(routeLine);
    routeLine = null;
  }
}

function drawRouteToSpace(space) {
  clearRouteLine();

  routeLine = L.polyline(
    [
      [userLocation.lat, userLocation.lng],
      [space.lat, space.lng]
    ],
    {
      color: "#2563eb",
      weight: 5,
      opacity: 0.86,
      lineCap: "round",
      className: "booking-route-line"
    }
  ).addTo(map);

  const sheetHeight = isMobileLayout()
    ? Math.min(elements.bottomSheet?.getBoundingClientRect().height || 280, window.innerHeight * 0.62)
    : 260;

  map.fitBounds(routeLine.getBounds(), {
    paddingTopLeft: isMobileLayout() ? [36, 110] : [48, 96],
    paddingBottomRight: isMobileLayout() ? [36, sheetHeight + 34] : [420, 260],
    maxZoom: 17
  });
}

function formatCountdown(expiresAt) {
  const remainingMs = Math.max(0, Number(expiresAt) - Date.now());
  const totalSeconds = Math.ceil(remainingMs / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}m ${String(seconds).padStart(2, "0")}s`;
}

function startBookingCountdown() {
  window.clearInterval(bookingCountdownTimer);

  bookingCountdownTimer = window.setInterval(() => {
    if (!activeBooking) {
      window.clearInterval(bookingCountdownTimer);
      return;
    }

    if (Number(activeBooking.expiresAt) <= Date.now()) {
      expireBooking(activeBooking);
      activeBooking = null;
      clearRouteLine();
      renderSelectedSpacePanel();
      renderAllParkingSpaces();
      return;
    }

    renderSelectedSpacePanel();
  }, 1000);
}

function expireOldBookings() {
  Object.values(bookings).forEach((booking) => {
    if (ACTIVE_BOOKING_STATUSES.has(booking?.status) && Number(booking.expiresAt) <= Date.now()) {
      expireBooking(booking);
    }
  });
}

function expireBooking(booking) {
  if (!booking?.bookingId) return;
  update(ref(db, `bookings/${booking.bookingId}`), { status: "expired" });
}

function syncBookingLifecycleWithSensor() {
  Object.values(bookings).forEach((booking) => {
    if (!booking?.bookingId || !ACTIVE_BOOKING_STATUSES.has(booking.status)) return;
    if (Number(booking.expiresAt) <= Date.now()) {
      expireBooking(booking);
      return;
    }

    const bookedSpace = parkingSpaces[booking.physicalSlot];
    if (!bookedSpace) return;

    if (!isSpaceAvailable(bookedSpace) && booking.status !== "parked") {
      update(ref(db, `bookings/${booking.bookingId}`), {
        status: "parked",
        parkedAt: booking.parkedAt || Date.now()
      });
    }
  });
}

function createParkingMarker(space) {
  const displayStatus = getDisplayStatus(space);
  const markerClass = `is-${displayStatus}`;
  const icon = L.divIcon({
    className: "parking-pin-marker-wrap",
    html: `
      <span class="parking-pin-marker ${markerClass}" aria-hidden="true">
        <span>${escapeHtml(space.slotCode)}</span>
      </span>
    `,
    iconSize: [46, 46],
    iconAnchor: [23, 42],
    popupAnchor: [0, -38],
    tooltipAnchor: [0, -42]
  });

  return L.marker([space.lat, space.lng], {
    icon,
    keyboard: true,
    title: `${space.slotCode} ${getStatusLabel(displayStatus)}`
  });
}

function getBookingButtonMarkup(space, selectedCar) {
  const displayStatus = getDisplayStatus(space);

  if (!selectedCar) {
    return '<button type="button" disabled>Select vehicle type to book this space</button>';
  }

  if (displayStatus === "occupied") {
    return '<button type="button" disabled>This space is currently occupied</button>';
  }

  if (displayStatus === "parked") {
    return '<button type="button" disabled>Parking active</button>';
  }

  if (displayStatus === "reserved") {
    return '<button type="button" disabled>This space is already reserved</button>';
  }

  if (!isSpaceCompatibleWithCar(space, selectedCar)) {
    return '<button type="button" disabled>Not suitable for selected vehicle</button>';
  }

  return `<button type="button" onclick="window.openBookingForSpace('${escapeHtml(space.id)}')">Book Space</button>`;
}

function getParkingPopup(space) {
  const displayStatus = getDisplayStatus(space);
  const available = displayStatus === "available";
  const statusText = getStatusLabel(displayStatus);
  const statusClass = `${getStatusClass(displayStatus)}-text`;
  const popupClass = `is-${displayStatus}`;
  const distanceText = typeof space.distanceKm === "number" ? `${space.distanceKm.toFixed(2)} km` : "-";
  const occupiedCarName = space.occupiedBy ? cars[space.occupiedBy]?.name || space.occupiedBy : "";
  const selectedCar = cars[selectedCarId];
  const suitableText = selectedCar
    ? isSpaceCompatibleWithCar(space, selectedCar) ? "Suitable" : "Not Suitable"
    : "Select vehicle";
  const suitableClass = selectedCar && isSpaceCompatibleWithCar(space, selectedCar) ? "suitable" : "neutral";
  const googleMapsUrl = getGoogleMapsUrl(space);

  return `
    <div class="parking-popup ${popupClass}">
      <div class="parking-popup-header">
        <div>
          <span class="popup-eyebrow">Parking Space</span>
          <h3>${escapeHtml(space.name)}</h3>
        </div>
        <div class="popup-heading-actions">
          <span class="popup-slot">${escapeHtml(space.slotCode)}</span>
          <span class="status-pill ${getStatusClass(displayStatus)}">${statusText}</span>
        </div>
      </div>
      <div class="parking-popup-body">
        <div class="popup-row"><span>Parking Space</span><b>${escapeHtml(space.slotCode)}</b></div>
        <div class="popup-row"><span>Physical Slot</span><b>${escapeHtml(space.physicalSlot || "-")}</b></div>
        <div class="popup-row"><span>Space Size</span><b>${escapeHtml(formatSpaceSize(space.spaceSize))}</b></div>
        <div class="popup-row"><span>Status</span><b class="${statusClass}">${statusText}</b></div>
        <div class="popup-row"><span>Suitability</span><b><span class="status-pill ${suitableClass}">${suitableText}</span></b></div>
        ${occupiedCarName ? `<div class="popup-row"><span>Occupied By</span><b>${escapeHtml(occupiedCarName)}</b></div>` : ""}
        <div class="popup-row"><span>Distance</span><b>${distanceText}</b></div>
      </div>
      <div class="popup-actions">
        ${
          getBookingButtonMarkup(space, selectedCar)
        }
        ${activeBooking?.physicalSlot === space.id ? `<a href="${escapeHtml(googleMapsUrl)}" target="_blank" rel="noopener noreferrer">Navigate</a>` : ""}
      </div>
    </div>
  `;
}

function drawUserMarker() {
  if (userMarker) {
    map.removeLayer(userMarker);
  }

  const userIcon = L.divIcon({
    className: "user-location-marker-wrap",
    html: '<span class="user-location-marker"><span></span></span>',
    iconSize: [34, 34],
    iconAnchor: [17, 17],
    popupAnchor: [0, -15]
  });

  userMarker = L.marker([userLocation.lat, userLocation.lng], {
    icon: userIcon,
    keyboard: true,
    title: "Your location"
  }).addTo(map);

  userMarker.bindPopup("<strong>Your location</strong>");
  refreshMapSize();
}

function getFirebaseSlot(firebaseSpaces, slotId) {
  const physicalSlot = Number(slotId.replace("slot", ""));
  return firebaseSpaces[slotId] ||
    firebaseSpaces[`space${physicalSlot}`] ||
    Object.values(firebaseSpaces).find((space) => Number(space?.physicalSlot) === physicalSlot) ||
    {};
}

function buildSlot(slotId, firebaseSpaces) {
  const fixedSlot = fixedSlotLocations[slotId];
  const firebaseSlot = getFirebaseSlot(firebaseSpaces, slotId);
  const slotCode = slotLabelMap[slotId];
  const slotCoordinates = getSlotCoordinates(slotId);

  return {
    ...fixedSlot,
    ...firebaseSlot,
    id: slotId,
    slotCode,
    physicalSlot: fixedSlot.physicalSlot,
    name: fixedSlot.name,
    area: fixedSlot.area,
    lat: slotCoordinates.lat,
    lng: slotCoordinates.lng,
    spaceSize: firebaseSlot.spaceSize || fixedSlot.spaceSize
  };
}

function updateParkingMarkers(firebaseSpaces) {
  latestParkingSnapshot = firebaseSpaces;
  parkingSpaces = Object.fromEntries(
    Object.keys(slotLabelMap).map((spaceId) => [
      spaceId,
      buildSlot(spaceId, firebaseSpaces)
    ])
  );
  syncBookingLifecycleWithSensor();

  if (selectedCarId) {
    applyFilterAndRender();
  } else {
    renderAllParkingSpaces();
  }

  renderLiveParkingSummary();
  renderStatsSummary();
  renderSelectedVehicleInfo();
  showSystemStatus("Parking status updated");
}

function getSortedSpaces() {
  return Object.values(parkingSpaces)
    .sort((a, b) => Number(a.physicalSlot) - Number(b.physicalSlot));
}

function getAvailableSpaces() {
  return getSortedSpaces().filter(isSpaceAvailable);
}

function getCompatibleSpacesForSelectedCar() {
  const selectedCar = cars[selectedCarId];
  if (!selectedCar) return [];
  return getSortedSpaces().filter((space) => isSpaceCompatibleWithCar(space, selectedCar));
}

function getSuitableSpacesForSelectedCar() {
  return getCompatibleSpacesForSelectedCar().filter((space) => getDisplayStatus(space) === "available");
}

function setText(element, value) {
  if (element) element.textContent = value;
}

function renderStatsSummary() {
  const sortedSpaces = getSortedSpaces();
  const statusCounts = sortedSpaces.reduce((counts, space) => {
    const displayStatus = getDisplayStatus(space);
    if (displayStatus === "parked") {
      counts.occupied += 1;
    } else {
      counts[displayStatus] += 1;
    }
    return counts;
  }, { available: 0, reserved: 0, occupied: 0 });
  const suitableCount = selectedCarId
    ? getCompatibleSpacesForSelectedCar().filter((space) => getDisplayStatus(space) === "available").length
    : 0;

  setText(elements.totalSlotsCount, sortedSpaces.length || Object.keys(slotLabelMap).length);
  setText(elements.availableSlotsCount, statusCounts.available);
  setText(elements.reservedSlotsCount, statusCounts.reserved);
  setText(elements.occupiedSlotsCount, statusCounts.occupied);
  setText(elements.suitableSlotsCount, suitableCount);
  setText(elements.mapAvailableCount, statusCounts.available);
  setText(elements.mapReservedCount, statusCounts.reserved);
  setText(elements.mapOccupiedCount, statusCounts.occupied);
}

function renderSelectedVehicleInfo() {
  if (!elements.selectedVehicleInfo) return;

  const selectedCar = cars[selectedCarId];

  if (!selectedCar) {
    elements.selectedVehicleInfo.classList.remove("has-selection");
    elements.selectedVehicleInfo.innerHTML = `
      <span class="empty-icon">-</span>
      <p>Select a vehicle to view suitable spaces.</p>
    `;
    return;
  }

  const suitableCount = getSuitableSpacesForSelectedCar().length;
  elements.selectedVehicleInfo.classList.add("has-selection");
  elements.selectedVehicleInfo.innerHTML = `
    <div>
      <span class="section-kicker">Active filter</span>
      <h3>${escapeHtml(selectedCar.name || "Selected vehicle")}</h3>
      <p>${escapeHtml(formatSpaceSize(selectedCar.vehicleType))} vehicle</p>
    </div>
    <span class="status-pill suitable">${suitableCount} Suitable</span>
  `;
}

function renderEmptyState(message) {
  elements.availableSpotsList.innerHTML = `
    <div class="empty-state">
      <span class="empty-icon">-</span>
      <p>${escapeHtml(message)}</p>
    </div>
  `;
}

function renderSelectedSpacePanel() {
  if (!elements.selectedSpacePanel || !elements.selectedSpaceInfo) return;

  if (!selectedSlot && !activeBooking) {
    elements.selectedSpacePanel.classList.add("is-hidden");
    elements.selectedSpaceInfo.innerHTML = "";
    return;
  }

  const space = selectedSlot || parkingSpaces[activeBooking.physicalSlot];
  if (!space) return;

  const displaySpace = addDistanceToSpace(space);
  const displayStatus = getDisplayStatus(displaySpace);
  const selectedCar = cars[selectedCarId];
  const bookingForSpace = activeBooking?.physicalSlot === displaySpace.id ? activeBooking : null;

  elements.selectedSpacePanel.classList.remove("is-hidden");

  if (bookingForSpace) {
    elements.selectedSpaceInfo.innerHTML = `
      <div class="booking-confirmed-card">
        <div class="confirmation-head">
          <span class="status-pill ${getStatusClass(displayStatus)}">${displayStatus === "parked" ? "Parking Active" : "Booking Confirmed"}</span>
          <strong>${escapeHtml(displaySpace.slotCode)} ${displayStatus === "parked" ? "Parked" : "Reserved"}</strong>
        </div>
        <div class="booking-detail-grid">
          <span>Vehicle Type</span><b>${escapeHtml(formatSpaceSize(bookingForSpace.vehicleType))}</b>
          <span>Vehicle Number</span><b>${escapeHtml(bookingForSpace.vehicleNumber)}</b>
          <span>Duration</span><b>${escapeHtml(bookingForSpace.bookingMinutes)} minutes</b>
          <span>Total Charges</span><b>₹${escapeHtml(bookingForSpace.totalCharge)}</b>
          <span>OTP</span><b class="otp-text">${escapeHtml(bookingForSpace.otp)}</b>
          <span>Expires in</span><b>${formatCountdown(bookingForSpace.expiresAt)}</b>
        </div>
        <p class="location-reveal">Exact location visible. Route is ready.</p>
        <div class="booking-card-actions">
          <button type="button" onclick="window.navigateToBookedSpace()">Navigate</button>
          <button type="button" class="secondary-button" onclick="window.cancelActiveBooking()">Cancel Booking</button>
        </div>
      </div>
    `;
    return;
  }

  let actionMarkup = '<button type="button" disabled>Select vehicle type to book this space</button>';
  if (selectedCar) {
    if (displayStatus === "occupied") {
      actionMarkup = '<button type="button" disabled>This space is currently occupied</button>';
  } else if (displayStatus === "reserved") {
    actionMarkup = '<button type="button" disabled>This space is already reserved</button>';
  } else if (displayStatus === "parked") {
    actionMarkup = '<button type="button" disabled>Parking active</button>';
  } else if (!isSpaceCompatibleWithCar(displaySpace, selectedCar)) {
      actionMarkup = '<button type="button" disabled>Not suitable for selected vehicle</button>';
    } else {
      actionMarkup = `<button type="button" onclick="window.openBookingForSpace('${escapeHtml(displaySpace.id)}')">Book Space</button>`;
    }
  }

  elements.selectedSpaceInfo.innerHTML = `
    <div class="selected-space-card">
      <div class="selected-space-head">
        <div>
          <span class="section-kicker">Selected parking</span>
          <h3>${escapeHtml(displaySpace.slotCode)}</h3>
        </div>
        <span class="status-pill ${getStatusClass(displayStatus)}">${getStatusLabel(displayStatus)}</span>
      </div>
      <p>${displaySpace.distanceKm.toFixed(2)} km away</p>
      <p>${selectedCar ? "Suitability checked for selected vehicle." : "Select vehicle type to check suitability."}</p>
      <p class="locked-location">Exact location will be visible after booking.</p>
      ${actionMarkup}
    </div>
  `;
}

function updateBookingCharge() {
  const selectedCar = cars[selectedCarId];
  const minutes = getBookingMinutes();
  const { totalCharge } = calculateBookingCharge(selectedCar?.vehicleType, minutes);
  elements.bookingChargeText.textContent = `₹${totalCharge}`;
}

function openBookingModal(space) {
  const selectedCar = cars[selectedCarId];
  if (!selectedCar) {
    setStatus("Select vehicle type to book this space.");
    return;
  }

  openBottomSheetForDetails();
  elements.bookingVehicleType.value = formatSpaceSize(selectedCar.vehicleType);
  elements.bookingSlot.value = space.slotCode;
  elements.vehicleNumberInput.value = "";
  elements.customMinutesInput.value = "";
  elements.bookingDurationSelect.value = "30";
  elements.bookingMessage.textContent = "";
  updateBookingCharge();
  elements.bookingOverlay.classList.remove("is-hidden");
  elements.bookingOverlay.setAttribute("aria-hidden", "false");
  elements.vehicleNumberInput.focus();
}

function closeBookingModal() {
  elements.bookingOverlay.classList.add("is-hidden");
  elements.bookingOverlay.setAttribute("aria-hidden", "true");
}

async function submitBooking(event) {
  event.preventDefault();

  if (!selectedSlot) return;

  const selectedCar = cars[selectedCarId];
  const latestSpace = parkingSpaces[selectedSlot.id];
  const displayStatus = latestSpace ? getDisplayStatus(latestSpace) : "occupied";
  const vehicleNumber = normalizeVehicleNumber(elements.vehicleNumberInput.value);

  elements.vehicleNumberInput.value = vehicleNumber;
  elements.bookingMessage.textContent = "";

  if (!selectedCar) {
    elements.bookingMessage.textContent = "Select vehicle type to book this space.";
    return;
  }

  if (!isValidVehicleNumber(vehicleNumber)) {
    elements.bookingMessage.textContent = "Enter a valid vehicle number.";
    return;
  }

  if (displayStatus !== "available") {
    elements.bookingMessage.textContent = displayStatus === "reserved"
      ? "This space is already reserved."
      : "This space is currently occupied.";
    return;
  }

  const bookingMinutes = getBookingMinutes();
  const { hourlyRate, totalCharge } = calculateBookingCharge(selectedCar.vehicleType, bookingMinutes);
  const bookingId = generateBookingId();
  const createdAt = Date.now();
  const booking = {
    bookingId,
    slotId: latestSpace.slotCode,
    physicalSlot: latestSpace.id,
    vehicleType: selectedCar.vehicleType,
    vehicleNumber,
    bookingMinutes,
    hourlyRate,
    totalCharge,
    status: "reserved",
    createdAt,
    expiresAt: createdAt + bookingMinutes * 60 * 1000,
    parkedAt: null,
    completedAt: null,
    otp: generateOtp(),
    exactLocationRevealed: true
  };

  elements.bookNowButton.disabled = true;
  elements.bookNowButton.textContent = "Booking...";

  try {
    await set(ref(db, `bookings/${bookingId}`), booking);
    activeBooking = booking;
    selectedSlot = latestSpace;
    closeBookingModal();
    drawRouteToSpace(addDistanceToSpace(latestSpace));
    renderSelectedSpacePanel();
    renderAllParkingSpaces();
    startBookingCountdown();
    setStatus("Booking Confirmed");
  } catch (error) {
    elements.bookingMessage.textContent = "Booking could not be completed. Try again.";
  } finally {
    elements.bookNowButton.disabled = false;
    elements.bookNowButton.textContent = "Book Now";
  }
}

function clearParkingMarkers() {
  markersLayer.clearLayers();
  parkingMarkers = new Map();
}

function addParkingMarker(space) {
  const displaySpace = addDistanceToSpace(space);
  const displayStatus = getDisplayStatus(displaySpace);
  const marker = createParkingMarker(displaySpace);
  const activeSpaceBooking = getActiveBookingForSpace(displaySpace);
  const labelText = displayStatus === "reserved" && activeSpaceBooking
    ? `${displaySpace.slotCode} - Reserved - ${formatCountdown(activeSpaceBooking.expiresAt)}`
    : `${displaySpace.slotCode} - ${getStatusLabel(displayStatus)}`;

  marker.bindPopup(getParkingPopup(displaySpace));
  marker.bindTooltip(labelText, {
    permanent: true,
    direction: "top",
    offset: [0, -10],
      className: `${getStatusClass(displayStatus)}-tooltip`
  });

  marker.on("click", () => {
    selectSlot(displaySpace);
    if (isMobileLayout()) {
      window.setTimeout(() => map.closePopup(), 0);
    }
  });

  marker.addTo(markersLayer);
  parkingMarkers.set(displaySpace.id, marker);
}

function renderAllParkingSpaces() {
  if (!activeBooking) {
    selectedSlot = null;
    elements.selectedSpacePanel.classList.add("is-hidden");
    elements.selectedSpotActions.classList.add("is-hidden");
  }
  clearParkingMarkers();

  getSortedSpaces().forEach(addParkingMarker);
  renderAvailableSpotCards(getSortedSpaces());
  renderStatsSummary();
  renderSelectedVehicleInfo();
  setStatus("Showing parking spaces near your location.");
  refreshMapSizeSoon();
}

function applyFilterAndRender() {
  clearParkingMarkers();

  const selectedCar = cars[selectedCarId];

  if (!selectedCar) {
    setStatus("Please select a valid vehicle");
    renderAllParkingSpaces();
    return;
  }

  const compatibleSpaces = getSortedSpaces()
    .filter((space) => isSpaceCompatibleWithCar(space, selectedCar));
  const availableSpaces = compatibleSpaces.filter((space) => getDisplayStatus(space) === "available");

  compatibleSpaces.forEach(addParkingMarker);
  renderAvailableSpotCards(compatibleSpaces);
  renderStatsSummary();
  renderSelectedVehicleInfo();

  if (compatibleSpaces.length === 0) {
    setStatus("No suitable parking available.");
    refreshMapSizeSoon();
    return;
  }

  if (availableSpaces.length === 0) {
    setStatus("No available parking spot for selected vehicle");
    refreshMapSizeSoon();
    return;
  }

  setStatus(`${availableSpaces.length} suitable parking spot(s) found for ${selectedCar.name}`);
  refreshMapSizeSoon();
}

function renderAvailableSpotCards(availableSpaces) {
  elements.availableSpotsList.innerHTML = "";

  if (!availableSpaces.length) {
    renderEmptyState("No nearby parking spaces available.");
    return;
  }

  const selectedCar = cars[selectedCarId];

  availableSpaces
    .map(addDistanceToSpace)
    .sort((a, b) => a.distanceKm - b.distanceKm)
    .forEach((space, index) => {
      const displayStatus = getDisplayStatus(space);
      const available = displayStatus === "available";
      const suitable = selectedCar ? isSpaceCompatibleWithCar(space, selectedCar) : true;
      const actionLabel = selectedCar && available && suitable ? "Book Space" : available ? "View Space" : getStatusLabel(displayStatus);
      const activeSpaceBooking = getActiveBookingForSpace(space);
      const secondaryStatusText = displayStatus === "reserved" && activeSpaceBooking
        ? `Reserved - Expires in ${formatCountdown(activeSpaceBooking.expiresAt)}`
        : selectedCar ? (suitable ? "Suitable for selected vehicle" : "Not suitable for selected vehicle") : "Select vehicle type to check suitability";
      const card = document.createElement("article");
      card.className = `spot-card is-${displayStatus} ${suitable ? "is-suitable" : "is-not-suitable"}`;
      card.tabIndex = 0;
      card.dataset.spaceId = space.id;
      card.innerHTML = `
        <div class="spot-main">
          <div>
            <span class="spot-index">${index + 1}</span>
            <h3>${escapeHtml(space.slotCode)}</h3>
            <p>${escapeHtml(formatSpaceSize(space.spaceSize))} parking &middot; ${space.distanceKm.toFixed(2)} km away</p>
            <p>${escapeHtml(secondaryStatusText)}</p>
          </div>
          <span class="status-pill ${getStatusClass(displayStatus)}">${getStatusLabel(displayStatus)}</span>
        </div>
        <button class="spot-route-button" type="button" ${available ? "" : "disabled"}>${actionLabel}</button>
      `;

      card.addEventListener("click", () => selectSlot(space));
      card.querySelector(".spot-route-button").addEventListener("click", (event) => {
        event.stopPropagation();
        selectSlot(space);
      });
      card.addEventListener("keydown", (event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          selectSlot(space);
        }
      });

      elements.availableSpotsList.appendChild(card);
    });
}

function renderLiveParkingSummary() {
  if (!elements.liveParkingSummary) return;

  elements.liveParkingSummary.innerHTML = getSortedSpaces()
    .map((space) => {
      const displayStatus = getDisplayStatus(space);
      return `
        <div class="summary-row summary-${getStatusClass(displayStatus)}">
          <span>${escapeHtml(space.slotCode)}</span>
          <strong>${getStatusLabel(displayStatus)}</strong>
        </div>
      `;
    })
    .join("");
}

function renderCarDropdown() {
  const selectedBeforeRender = selectedCarId;
  const carEntries = Object.entries(cars).sort(([, carA], [, carB]) =>
    String(carA.name || "").localeCompare(String(carB.name || ""))
  );

  elements.vehicleSelect.innerHTML = '<option value="">Show all parking spaces</option>';

  carEntries.forEach(([carId, car]) => {
    const option = document.createElement("option");
    option.value = carId;
    option.textContent = `${car.name || carId} (${formatSpaceSize(car.vehicleType)})`;
    elements.vehicleSelect.appendChild(option);
  });

  if (selectedBeforeRender && cars[selectedBeforeRender]) {
    elements.vehicleSelect.value = selectedBeforeRender;
  } else if (selectedBeforeRender) {
    selectedCarId = "";
    elements.vehicleSelect.value = "";
    renderAllParkingSpaces();
  }

  elements.vehicleSelect.classList.toggle("has-selection", Boolean(elements.vehicleSelect.value));
  renderStatsSummary();
  renderSelectedVehicleInfo();
  showSystemStatus("Cars loaded");
}

function selectSlot(space) {
  selectedSlot = space;
  openBottomSheetForDetails();

  document.querySelectorAll(".spot-card").forEach((card) => {
    card.classList.toggle("is-selected", card.dataset.spaceId === space.id);
  });
  document.querySelectorAll(".parking-pin-marker-wrap").forEach((markerElement) => {
    markerElement.classList.remove("is-selected-marker");
  });

  const selectedMarker = parkingMarkers.get(space.id);
  if (selectedMarker?.getElement()) {
    selectedMarker.getElement().classList.add("is-selected-marker");
  }

  if (activeBooking?.physicalSlot === space.id) {
    elements.selectedSpotActions.classList.remove("is-hidden");
  } else {
    elements.selectedSpotActions.classList.add("is-hidden");
  }
  setStatus(`${space.slotCode} selected. Ready to navigate.`);
  renderSelectedSpacePanel();
  focusMapOnSelectedSlot(space);
}

function focusMapOnSelectedSlot(space) {
  const mapArea = document.querySelector(".map-area");

  if (mapArea && window.innerWidth <= 820) {
    mapArea.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  refreshMapSize();
  map.flyTo([space.lat, space.lng], SELECTED_SLOT_ZOOM, {
    animate: true,
    duration: 0.7
  });

  window.setTimeout(() => {
    refreshMapSize();
    const marker = parkingMarkers.get(space.id);
    if (marker) {
      if (marker.getElement()) marker.getElement().classList.add("is-selected-marker");
      if (isMobileLayout()) {
        map.closePopup();
      } else {
        marker.openPopup();
      }
    }
  }, 750);
}

function fitMapToSpaces(spaces) {
  const points = spaces.map((space) => [space.lat, space.lng]);
  points.push([userLocation.lat, userLocation.lng]);

  if (!points.length) return;
  const sheetHeight = isMobileLayout()
    ? Math.min(elements.bottomSheet?.getBoundingClientRect().height || 220, window.innerHeight * 0.56)
    : 34;

  map.fitBounds(points, {
    paddingTopLeft: isMobileLayout() ? [28, 120] : [34, 34],
    paddingBottomRight: isMobileLayout() ? [28, sheetHeight + 24] : [34, 34],
    maxZoom: INITIAL_ZOOM
  });
  refreshMapSizeSoon();
}

function showAllParkingSpaces() {
  selectedCarId = "";
  if (!activeBooking) selectedSlot = null;
  elements.vehicleSelect.value = "";
  if (!activeBooking) elements.selectedSpotActions.classList.add("is-hidden");
  map.closePopup();
  resetBottomSheetToBrowsing();
  renderAllParkingSpaces();
  fitMapToSpaces(getSortedSpaces());
}

function redrawCurrentView() {
  updateMapBoundsAroundUser();
  updateParkingMarkers(latestParkingSnapshot);
  drawUserMarker();

  if (selectedCarId) {
    applyFilterAndRender();
    return;
  }

  renderAllParkingSpaces();
}

function useLiveLocation() {
  if (!navigator.geolocation) {
    userLocation = { ...DEMO_USER_LOCATION };
    redrawCurrentView();
    fitMapToSpaces(getSortedSpaces());
    setStatus("Showing nearby parking spaces.");
    return;
  }

  setStatus("Getting your location...");

  navigator.geolocation.getCurrentPosition(
    (position) => {
      userLocation = {
        lat: position.coords.latitude,
        lng: position.coords.longitude
      };
      redrawCurrentView();
      fitMapToSpaces(getSortedSpaces());
      setStatus("Showing parking spaces near your location.");
    },
    () => {
      userLocation = { ...DEMO_USER_LOCATION };
      redrawCurrentView();
      fitMapToSpaces(getSortedSpaces());
      setStatus("Showing nearby parking spaces.");
    },
    {
      enableHighAccuracy: true,
      timeout: 8000,
      maximumAge: 120000
    }
  );
}

function openGoogleMapsDirections() {
  const targetSpace = activeBooking ? parkingSpaces[activeBooking.physicalSlot] : selectedSlot;

  if (!targetSpace) {
    setStatus("Select a parking slot first.");
    return;
  }

  window.open(getGoogleMapsUrl(targetSpace), "_blank", "noopener,noreferrer");
}

window.showRouteToSpot = (spaceId) => {
  const space = parkingSpaces[spaceId];

  if (!space) {
    setStatus("Select a parking slot first.");
    return;
  }

  selectSlot(addDistanceToSpace(space));
};

window.openBookingForSpace = (spaceId) => {
  const space = parkingSpaces[spaceId];
  if (!space) return;

  selectedSlot = space;
  renderSelectedSpacePanel();
  openBookingModal(space);
};

window.navigateToBookedSpace = () => {
  openGoogleMapsDirections();
};

window.cancelActiveBooking = async () => {
  if (!activeBooking?.bookingId) return;
  await update(ref(db, `bookings/${activeBooking.bookingId}`), { status: "cancelled" });
  activeBooking = null;
  clearRouteLine();
  elements.selectedSpotActions.classList.add("is-hidden");
  renderSelectedSpacePanel();
  renderAllParkingSpaces();
  setStatus("Booking cancelled.");
};

function startCarsListener() {
  onValue(ref(db, "cars"), (snapshot) => {
    cars = snapshot.val() || {};
    renderCarDropdown();

    if (selectedCarId) {
      applyFilterAndRender();
    }
  });
}

function startParkingSpacesListener() {
  onValue(ref(db, "parkingSpaces"), (snapshot) => {
    updateParkingMarkers(snapshot.val() || {});
  });
}

function startBookingsListener() {
  onValue(ref(db, "bookings"), (snapshot) => {
    bookings = snapshot.val() || {};
    expireOldBookings();
    syncBookingLifecycleWithSensor();

    if (activeBooking) {
      const latestBooking = bookings[activeBooking.bookingId];
      if (!latestBooking || !ACTIVE_BOOKING_STATUSES.has(latestBooking.status) || Number(latestBooking.expiresAt) <= Date.now()) {
        activeBooking = null;
        clearRouteLine();
        elements.selectedSpotActions.classList.add("is-hidden");
      } else {
        activeBooking = latestBooking;
        const bookedSpace = parkingSpaces[activeBooking.physicalSlot];
        if (bookedSpace) {
          selectedSlot = bookedSpace;
          drawRouteToSpace(addDistanceToSpace(bookedSpace));
          elements.selectedSpotActions.classList.remove("is-hidden");
        }
      }
    }

    if (selectedCarId) {
      applyFilterAndRender();
    } else {
      renderAllParkingSpaces();
    }
    renderLiveParkingSummary();
    renderStatsSummary();
    renderSelectedSpacePanel();
  });
}

function init() {
  elements.vehicleSelect.innerHTML = '<option value="">Show all parking spaces</option>';
  renderEmptyState("Loading parking spaces...");
  renderStatsSummary();
  renderSelectedVehicleInfo();
  updateMapBoundsAroundUser();
  drawUserMarker();
  startCarsListener();
  startParkingSpacesListener();
  startBookingsListener();
  initBottomSheetControls();
  resetBottomSheetToBrowsing();
  map.setView([COLLEGE_CENTER.lat, COLLEGE_CENTER.lng], INITIAL_ZOOM);
  setStatus("Showing parking spaces near your location.");
  refreshMapSizeSoon();
  useLiveLocation();
}

elements.vehicleSelect.addEventListener("change", (event) => {
  selectedCarId = event.target.value;
  elements.vehicleSelect.classList.toggle("has-selection", Boolean(selectedCarId));
  selectedSlot = null;
  elements.selectedSpotActions.classList.add("is-hidden");
  resetBottomSheetToBrowsing();

  if (!selectedCarId) {
    renderAllParkingSpaces();
    return;
  }

  showSystemStatus("Vehicle selected");
  applyFilterAndRender();
});
elements.useLocationButton.addEventListener("click", useLiveLocation);
elements.showAllButton.addEventListener("click", showAllParkingSpaces);
elements.googleMapsButton.addEventListener("click", openGoogleMapsDirections);
elements.bookingForm.addEventListener("submit", submitBooking);
elements.closeBookingButton.addEventListener("click", closeBookingModal);
elements.cancelBookingModalButton.addEventListener("click", closeBookingModal);
elements.bookingDurationSelect.addEventListener("change", updateBookingCharge);
elements.customMinutesInput.addEventListener("input", updateBookingCharge);
elements.vehicleNumberInput.addEventListener("input", () => {
  elements.vehicleNumberInput.value = normalizeVehicleNumber(elements.vehicleNumberInput.value);
});
window.addEventListener("load", refreshMapSizeSoon);
window.addEventListener("resize", refreshMapSizeSoon);

init();
