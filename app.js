const API_KEY = "3d39c7f35c714f3cad057944d6761422";

const winSpeed = document.getElementById("windSpeed");
const cityInput = document.getElementById("cityInput");
const search = document.querySelector("#searchForm button");
const locationName = document.getElementById("locationName");
const weatherIcon = document.getElementById("weatherIcon");

const mainTemp = document.getElementById("mainTemp");
const weatherDesc = document.getElementById("weatherDesc");
const humidity = document.getElementById("humidity");
const visibility = document.getElementById("visibility");
const pressure = document.getElementById("pressure");
const clouds = document.getElementById("clouds");
const feelsLike = document.getElementById("feelsLike");

const dateEl = document.getElementById("currentDate");
const timeEl = document.getElementById("currentTime");

// New elements for managing the layout backdrop overlay
const loaderOverlay = document.getElementById("loaderOverlay");
const loaderText = document.getElementById("loaderText");

let clockInterval;

function showLoader(message) {
  if (loaderText) loaderText.innerText = message;
  if (loaderOverlay) {
    loaderOverlay.classList.remove("opacity-0", "pointer-events-none");
    loaderOverlay.classList.add("opacity-100", "pointer-events-auto");
  }
}

function removeLoader() {
  if (loaderOverlay) {
    loaderOverlay.classList.remove("opacity-100", "pointer-events-auto");
    loaderOverlay.classList.add("opacity-0", "pointer-events-none");
  }
}

function updateTime(timezone) {
  const utc = Date.now() + new Date().getTimezoneOffset() * 60000;
  const localTime = new Date(utc + timezone * 1000);

  if (dateEl) {
    dateEl.innerText = localTime.toLocaleDateString(undefined, {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  }

  if (timeEl) {
    timeEl.innerText = localTime.toLocaleTimeString();
  }
}

async function fetchWeatherData(url, fallbackName) {
  try {
    const response = await fetch(url);

    if (!response.ok) {
      removeLoader();
      locationName.innerText = `Not found: ${fallbackName}`;
      return;
    }

    const data = await response.json();

    // Update UI elements
    locationName.innerText = `${data.name}${data.sys?.country ? ", " + data.sys.country : ""}`;
    winSpeed.innerText = `${data.wind?.speed ?? "--"} m/s`;

    if (mainTemp) mainTemp.innerText = `${Math.round(data.main?.temp ?? 0)}°C`;
    if (feelsLike) feelsLike.innerText = `Feels like ${Math.round(data.main?.feels_like ?? 0)}°C`;
    if (weatherDesc) weatherDesc.innerText = data.weather?.[0]?.description ?? "--";
    if (humidity) humidity.innerText = `${data.main?.humidity ?? "--"}%`;
    if (visibility) visibility.innerText = `${(data.visibility ?? 0) / 1000} km`;
    if (pressure) pressure.innerText = `${data.main?.pressure ?? "--"} hPa`;
    if (clouds) clouds.innerText = `${data.clouds?.all ?? "--"}%`;

    const timezone = data.timezone;

    const iconCode = data.weather?.[0]?.icon;
    if (iconCode && weatherIcon) {
      weatherIcon.src = `https://openweathermap.org/img/wn/${iconCode}@2x.png`;
      weatherIcon.classList.remove("hidden");
    }

    clearInterval(clockInterval);
    updateTime(timezone);

    clockInterval = setInterval(() => {
      updateTime(timezone);
    }, 1000);

  } catch (err) {
    console.error(err);
    locationName.innerText = "Error fetching data";
  } finally {
    removeLoader();
  }
}

async function getWeatherBySearch() {
  const city = cityInput.value.trim();

  if (!city) {
    locationName.innerText = "Please enter a city";
    return;
  }

  showLoader(`Searching: ${city}...`);
  const URL = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city)}&appid=${API_KEY}&units=metric`;
  
  await fetchWeatherData(URL, city);
}

function initWeatherApp() {
  if (!navigator.geolocation) {
    locationName.innerText = "Geolocation not supported.";
    return;
  }

  showLoader("Locating your position...");

  navigator.geolocation.getCurrentPosition(
    async (position) => {
      // Update loader text while fetching weather
      showLoader("Fetching weather data...");
      
      const lat = position.coords.latitude;
      const lon = position.coords.longitude;
      const URL = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`;
      
      await fetchWeatherData(URL, "your location");
    },
    (error) => {
      console.warn("Geolocation error:", error.message);
      removeLoader();
      locationName.innerText = "Access denied. Search city above.";
    },
    { enableHighAccuracy: true, timeout: 8000 }
  );
}

search.addEventListener("click", getWeatherBySearch);

cityInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    e.preventDefault();
    getWeatherBySearch();
  }
});

window.addEventListener("DOMContentLoaded", initWeatherApp);