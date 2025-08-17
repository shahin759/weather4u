document.addEventListener("DOMContentLoaded", () => {
  if (navigator.geolocation) {
    navigator.geolocation.getCurrentPosition(fetchWeatherByCoords, handleLocationError);
  } else {
    displayMessage("Geolocation is not supported by your browser.");
  }

  document.getElementById("searchBtn").addEventListener("click", getWeather);
});

async function getWeather() {
  const cityInput = document.getElementById("cityName");
  const city = encodeURIComponent(cityInput.value.trim());

  if (!city) {
    displayMessage("Please enter a city name.");
    return;
  }

  const apiKey = "0d913f9b2c4b413d955144511250608"; 
  const url = `https://api.weatherapi.com/v1/forecast.json?key=${apiKey}&q=${city}&days=7&aqi=no&alerts=no`;

  displayMessage("Loading weather data...");

  try {
    const response = await fetch(url);
    if (!response.ok) throw new Error("City not found or API error");

    const data = await response.json();
    renderWeather(data);
  } catch (error) {
    displayMessage(`Error: ${error.message}`);
  }
}

async function fetchWeatherByCoords(position) {
  const lat = position.coords.latitude;
  const lon = position.coords.longitude;
  const apiKey = "0d913f9b2c4b413d955144511250608"; 
  const url = `https://api.weatherapi.com/v1/forecast.json?key=${apiKey}&q=${lat},${lon}&days=7&aqi=no&alerts=no`;

  displayMessage("Loading your local weather...");

  try {
    const response = await fetch(url);
    if (!response.ok) throw new Error("Unable to fetch weather data");

    const data = await response.json();
    renderWeather(data);
  } catch (error) {
    displayMessage(`Error: ${error.message}`);
  }
}

function renderWeather(data) {
  const weatherResult = document.getElementById("weatherResult");

  
  let html = `
    <h2>${data.location.name}, ${data.location.country}</h2>
    <p><strong>Current Temperature:</strong> ${data.current.temp_c} °C</p>
    <p><strong>Condition:</strong> ${data.current.condition.text}</p>
    <img src="https:${data.current.condition.icon}" alt="${data.current.condition.text}" />
  `;

const todayHours = data.forecast.forecastday[0].hour;

// Only pick every 2nd hour for compactness
const compactHours = todayHours.filter((_, i) => i % 2 === 0);

html += `
  <h3>Hourly Forecast for Today</h3>
  <div style="overflow-x:auto;">
    <table style="border-collapse: collapse; width: max-content; text-align: center; font-size: 0.9em;">
      <tr>
        ${compactHours.map(hour => `<th style="padding: 5px 10px;">${new Date(hour.time).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</th>`).join('')}
      </tr>
      <tr>
        ${compactHours.map(hour => `<td style="padding: 5px 10px;">${hour.temp_c}°</td>`).join('')}
      </tr>
      <tr>
        ${compactHours.map(hour => `<td style="padding: 5px 10px;">${hour.condition.text}</td>`).join('')}
      </tr>
      <tr>
        ${compactHours.map(hour => `<td style="padding: 5px 10px;"><img src="https:${hour.condition.icon}" alt="${hour.condition.text}" width="25" /></td>`).join('')}
      </tr>
    </table>
  </div>
`;



  html += `
    <h3>7-Day Forecast</h3>
    <table style="border-collapse: collapse; width: 100%; text-align: center;">
      <tr>
        <th>Date</th>
        <th>Condition</th>
        <th>High (°C)</th>
        <th>Low (°C)</th>
        <th>Icon</th>
      </tr>
      ${data.forecast.forecastday.slice(1).map(day => {
        const date = new Date(day.date);
        const weekday = date.toLocaleDateString("en-GB", { weekday: "long" });
        const dayOfMonth = date.getDate();
        const month = date.toLocaleDateString("en-GB", { month: "long" });
        return `
          <tr>
          <td>${weekday}, ${dayOfMonth} ${month}</td>

            <td>${day.day.condition.text}</td>
            <td>${day.day.maxtemp_c}°</td>
            <td>${day.day.mintemp_c}°</td>
            <td><img src="https:${day.day.condition.icon}" alt="${day.day.condition.text}" /></td>
          </tr>
        `;
      }).join('')}
    </table>
  `;

  weatherResult.innerHTML = html;
}

function handleLocationError(error) {
  let message;
  switch (error.code) {
    case error.PERMISSION_DENIED:
      message = "Location access denied, search city name";
      break;
    case error.POSITION_UNAVAILABLE:
      message = "Location information unavailable";
      break;
    case error.TIMEOUT:
      message = "Timeout error";
      break;
    default:
      message = "Error retrieving location";
  }
  displayMessage(message);
}

function displayMessage(msg) {
  document.getElementById("weatherResult").innerHTML = `<p>${msg}</p>`;
}
