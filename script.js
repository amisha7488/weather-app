// script.js
const API_KEY = "6f96eb151671c717581fe0d5a4c7e324"; // Replace with your actual API key

const cityInput = document.getElementById("cityInput");
const currentWeatherBox = document.getElementById("currentWeather");
const forecastGrid = document.getElementById("forecastGrid");
const metricCards = Array.from(document.querySelectorAll(".metric-card p"));
const toggleBtn = document.getElementById("themeToggle");

// Toggle theme button click
if (toggleBtn) {
  toggleBtn.addEventListener("click", () => {
    document.body.classList.toggle("dark-theme");
    toggleBtn.innerText = document.body.classList.contains("dark-theme") ? "Light Mode" : "Dark Mode";
  });
}

async function getCityWeather(city) {
  try {
    const weatherRes = await fetch(`https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${API_KEY}&units=metric`);
    if (!weatherRes.ok) throw new Error("City not found");
    const weatherData = await weatherRes.json();

    const {
      main: { temp, feels_like, pressure },
      weather,
      clouds,
      name,
      sys,
      dt
    } = weatherData;

    const date = new Date(dt * 1000);
    currentWeatherBox.innerHTML = `
      <div class="weather-icon">
        <img src="https://openweathermap.org/img/wn/${weather[0].icon}.png" />
      </div>
      <h1 id="temperature">${Math.round(temp)}°C</h1>
      <p>Feels like ${Math.round(feels_like)}°C</p>
      <p><i class="fas fa-cloud"></i> ${weather[0].description}</p>
      <p>${date.toLocaleString()}</p>
      <p>${name}, ${sys.country}</p>
    `;

    if (metricCards.length >= 3) {
      metricCards[0].textContent = clouds.all + "%";
      metricCards[1].textContent = Math.floor(Math.random() * 10 + 1); // Dummy UV
      metricCards[2].textContent = pressure + " hPa";
    }

    const forecastRes = await fetch(`https://api.openweathermap.org/data/2.5/forecast?q=${city}&appid=${API_KEY}&units=metric`);
    const forecastData = await forecastRes.json();
    const forecastList = forecastData.list.filter(item => item.dt_txt.includes("12:00:00"));

    let days = [], minTemps = [], maxTemps = [];
    forecastGrid.innerHTML = "";

    forecastList.forEach(item => {
      const date = new Date(item.dt_txt);
      const day = date.toLocaleDateString("en-US", { weekday: "long", month: "short", day: "numeric" });
      days.push(day);
      minTemps.push(item.main.temp_min);
      maxTemps.push(item.main.temp_max);

      forecastGrid.innerHTML += `
        <div class="forecast-card">
          <p class="day">${day}</p>
          <img src="https://openweathermap.org/img/wn/${item.weather[0].icon}.png">
          <p class="desc">${item.weather[0].description}</p>
          <p class="temp">${Math.round(item.main.temp_max)}°C / ${Math.round(item.main.temp_min)}°C</p>
        </div>
      `;
    });

    drawChart(days, minTemps, maxTemps);
  } catch (err) {
    alert("Something went wrong!");
    console.error(err);
  }
}

function searchCity() {
  const city = cityInput.value.trim();
  if (city) getCityWeather(city);
}

cityInput.addEventListener("keypress", function (e) {
  if (e.key === "Enter") searchCity();
});

let tempChartInstance = null;
function drawChart(days, minTemps, maxTemps) {
  const ctx = document.getElementById('tempChart').getContext('2d');
  if (tempChartInstance) tempChartInstance.destroy();

  tempChartInstance = new Chart(ctx, {
    type: 'line',
    data: {
      labels: days,
      datasets: [
        {
          label: 'Min Temp',
          data: minTemps,
          borderColor: 'blue',
          fill: false
        },
        {
          label: 'Max Temp',
          data: maxTemps,
          borderColor: 'red',
          fill: false
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false
    }
  });
}

window.addEventListener("load", () => {
  navigator.geolocation.getCurrentPosition(async (pos) => {
    const { latitude, longitude } = pos.coords;
    const reverseURL = `https://api.openweathermap.org/geo/1.0/reverse?lat=${latitude}&lon=${longitude}&limit=1&appid=${API_KEY}`;
    const res = await fetch(reverseURL);
    const data = await res.json();
    getCityWeather(data[0].name);
  });
});
