// ===== Static Navigation between sections (works even with static HTML) =====
const navLinks = document.querySelectorAll(".nav-link");
const sections = document.querySelectorAll(".app-section");

function showSection(id) {
  // hide all sections
  sections.forEach((sec) => sec.classList.add("hidden"));

  // show the selected section
  const target = document.getElementById(id);
  if (target) target.classList.remove("hidden");

  // active link style
  navLinks.forEach((a) => {
    a.classList.remove("bg-blue-500/10", "text-blue-400");
    a.classList.add("text-slate-300");
  });

  const active = document.querySelector(`.nav-link[data-section="${id}"]`);
  if (active) {
    active.classList.add("bg-blue-500/10", "text-blue-400");
    active.classList.remove("text-slate-300");
  }
}

// click events
navLinks.forEach((link) => {
  link.addEventListener("click", function (e) {
    e.preventDefault(); // stop href="#"
    const id = link.getAttribute("data-section");
    if (id) showSection(id);
  });
});

// show first section on load
showSection("today-in-space");

let apodData = null; // store APOD data globally
const NASA_API_KEY = "fHQ0iwlH7HwQ7tBegShDocIi7Mr8kVlX8r0X5HkE";

// Get today's APOD
async function getApod() {
  try {
    let response = await fetch(
      `https://api.nasa.gov/planetary/apod?api_key=${NASA_API_KEY}`,
    );

    // If API fails → keep static HTML
    if (!response.ok) return;

    let data = await response.json();
    apodData = data;

    updateApodUI(data);
    console.log("APOD loaded");
  } catch (error) {
    console.log("APOD fallback to static");
  }
}

// Update APOD UI
function updateApodUI(data) {
  document.getElementById("apod-date").textContent = data.date;
  document.getElementById("apod-date-detail").textContent = data.date;
  document.getElementById("apod-date-info").textContent = data.date;

  document.getElementById("apod-title").textContent = data.title;
  document.getElementById("apod-explanation").textContent = data.explanation;

  if (data.media_type === "image") {
    document.getElementById("apod-image").src = data.hdurl || data.url;
  }
}

// Load APOD by selected date
async function loadApodByDate(date) {
  try {
    let response = await fetch(
      `https://api.nasa.gov/planetary/apod?api_key=${NASA_API_KEY}&date=${date}`,
    );

    if (!response.ok) return;

    let data = await response.json();
    apodData = data;

    updateApodUI(data);
  } catch (error) {
    console.log("APOD date fallback");
  }
}

// Open full resolution image
function viewFullImage() {
  let imgUrl =
    (apodData && (apodData.hdurl || apodData.url)) ||
    document.getElementById("apod-image").src;

  if (imgUrl) window.open(imgUrl, "_blank");
}

document.getElementById("fullimge").addEventListener("click", viewFullImage);

document.getElementById("load-date-btn").addEventListener("click", function () {
  let dateValue = document.getElementById("apod-date-input").value;
  if (dateValue) loadApodByDate(dateValue);
});

document.getElementById("today-apod-btn").addEventListener("click", getApod);

// 
getApod();

// ================================
// Launches Section (API + Static Fallback)
// ================================

const launchesGrid = document.getElementById("launches-grid");

const LAUNCHES_API =
  "https://lldev.thespacedevs.com/2.3.0/launches/upcoming/?limit=6";

async function loadLaunches() {
  try {
    const response = await fetch(LAUNCHES_API);

    if (!response.ok) {
      console.warn("Launches API failed, using static content");
      return;
    }

    const data = await response.json();

    if (!data.results || data.results.length === 0) {
      console.warn("No launches data, using static content");
      return;
    }

    launchesGrid.innerHTML = "";

    // Loop through launches
    data.results.forEach((launch) => {
      const name = launch.name || "Unknown Mission";
      const provider =
        launch.launch_service_provider?.name || "Unknown Provider";
      const rocket =
        launch.rocket?.configuration?.name || "Unknown Rocket";
      const status = launch.status?.abbrev || "TBD";
      const date = launch.net
        ? new Date(launch.net).toDateString()
        : "TBD";
      const location =
        launch.pad?.location?.name || "Unknown Location";

      launchesGrid.innerHTML += `
        <div
          class="bg-slate-800/50 border border-slate-700 rounded-2xl overflow-hidden hover:border-blue-500/30 transition-all group">
          
          <div class="relative h-48 bg-slate-900/50 flex items-center justify-center">
            <i class="fas fa-rocket text-5xl text-slate-700"></i>
            <div class="absolute top-3 right-3">
              <span
                class="px-3 py-1 bg-blue-500/90 text-white rounded-full text-xs font-semibold">
                ${status}
              </span>
            </div>
          </div>

          <div class="p-5">
            <h4
              class="font-bold text-lg mb-2 line-clamp-2 group-hover:text-blue-400 transition-colors">
              ${name}
            </h4>

            <p class="text-sm text-slate-400 mb-3">
              <i class="fas fa-building text-xs mr-1"></i>
              ${provider}
            </p>

            <div class="space-y-2 text-sm text-slate-300 mb-4">
              <div><i class="fas fa-calendar mr-2"></i>${date}</div>
              <div><i class="fas fa-rocket mr-2"></i>${rocket}</div>
              <div><i class="fas fa-map-marker-alt mr-2"></i>${location}</div>
            </div>

            <button
              class="w-full px-4 py-2 bg-slate-700 rounded-lg hover:bg-slate-600 transition-colors text-sm font-semibold">
              Details
            </button>
          </div>
        </div>
      `;
    });

    console.log("Launches loaded from API successfully");
  } catch (error) {
    console.error("Error loading launches, using static fallback", error);
  }
}

loadLaunches();

