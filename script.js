// ====== KONFIGURASI API ======
const API_KEY = "10a6ca880506594f1308fb90806e41ce"; // Ganti dengan API key OpenWeatherMap milikmu
const map = L.map("map").setView([-6.200000, 106.816666], 10); // Default: Jakarta

// ====== INISIALISASI PETA ======
L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
  attribution: '&copy; <a href="https://www.openstreetmap.org/">OpenStreetMap</a>',
}).addTo(map);

let marker;

// ====== FUNGSI: AMBIL DATA CUACA ======
async function getWeather(city) {
  try {
    showLoader(true);
    const response = await fetch(
      `https://api.openweathermap.org/data/2.5/weather?q=${city}&units=metric&lang=id&appid=${API_KEY}`
    );
    const data = await response.json();

    if (data.cod !== 200) {
      showError("Kota/wilayah tidak ditemukan. Silakan coba lagi.");
      showLoader(false);
      return;
    }

    updateWeatherInfo(data);
    moveMap(data.coord.lat, data.coord.lon);
    showLoader(false);
  } catch (error) {
    console.error(error);
    showError("Terjadi kesalahan saat memuat data.");
    showLoader(false);
  }
}

// ====== UPDATE TAMPILAN CUACA ======
function updateWeatherInfo(data) {
  document.getElementById("cityName").textContent = `${data.name}, ${data.sys.country}`;
  document.getElementById("temperature").textContent = `${Math.round(data.main.temp)}°C`;
  document.getElementById("description").textContent = data.weather[0].description;
  document.getElementById("humidity").textContent = `${data.main.humidity}%`;
  document.getElementById("windSpeed").textContent = `${data.wind.speed} km/h`;
  document.getElementById("weatherIcon").src = `https://openweathermap.org/img/wn/${data.weather[0].icon}@2x.png`;

  document.getElementById("weatherInfo").classList.remove("hidden");
}

// ====== PINDAHKAN PETA KE KOTA ======
function moveMap(lat, lon) {
  map.setView([lat, lon], 10);
  if (marker) {
    map.removeLayer(marker);
  }
  marker = L.marker([lat, lon]).addTo(map);
}

// ====== TAMPILKAN/HILANGKAN LOADER ======
function showLoader(show) {
  const loader = document.getElementById("loader");
  loader.classList.toggle("hidden", !show);
}

// ====== PESAN ERROR ======
function showError(msg) {
  const errorBox = document.getElementById("errorMessage");
  errorBox.querySelector("p").textContent = msg;
  errorBox.classList.remove("hidden");

  setTimeout(() => {
    errorBox.classList.add("hidden");
  }, 3000);
}

// ====== EVENT: KETIKA KLIK TOMBOL CARI ======
document.getElementById("searchBtn").addEventListener("click", () => {
  const city = document.getElementById("cityInput").value.trim();
  if (city === "") {
    showError("Masukkan nama kota terlebih dahulu.");
    return;
  }
  getWeather(city);
});

// ====== EVENT: TEKAN ENTER DI INPUT ======
document.getElementById("cityInput").addEventListener("keypress", (e) => {
  if (e.key === "Enter") {
    document.getElementById("searchBtn").click();
  }
});
