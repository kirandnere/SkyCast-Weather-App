const apiKey = "a6e8f8455a48483a57f47f22d34a8cfb"; 
const apiUrl = "https://api.openweathermap.org/data/2.5/weather?units=metric&q=";
const forecastUrl = "https://api.openweathermap.org/data/2.5/forecast?units=metric&q=";
const aqiUrl = "https://api.openweathermap.org/data/2.5/air_pollution?";

// Function to get icon URL based on weather description
function getWeatherIcon(main) {
    switch (main.toLowerCase()) {
        case "clouds": return "https://cdn-icons-png.flaticon.com/512/414/414825.png";
        case "clear": return "https://cdn-icons-png.flaticon.com/512/869/869869.png";
        case "rain": return "https://cdn-icons-png.flaticon.com/512/3351/3351979.png";
        case "drizzle": return "https://cdn-icons-png.flaticon.com/512/3076/3076129.png";
        case "mist": return "https://cdn-icons-png.flaticon.com/512/4005/4005901.png";
        case "snow": return "https://cdn-icons-png.flaticon.com/512/2315/2315309.png";
        default: return "https://cdn-icons-png.flaticon.com/512/414/414825.png";
    }
}

function calculateAQI(pm25) {
    if (pm25 <= 12) return Math.round((50 / 12) * pm25);
    if (pm25 <= 35.4) return Math.round(((100 - 51) / (35.4 - 12.1)) * (pm25 - 12.1) + 51);
    return Math.round(pm25);
}

async function getForecast(city) {
    const res = await fetch(forecastUrl + city + `&appid=${apiKey}`);
    const data = await res.json();
    const container = document.querySelector("#forecast-container");
    container.innerHTML = ""; 

    const dailyData = data.list.filter(item => item.dt_txt.includes("12:00:00"));

    dailyData.forEach(day => {
        const date = new Date(day.dt * 1000).toLocaleDateString('en-US', { weekday: 'short', day: 'numeric' });
        const temp = Math.round(day.main.temp);
        const mainWeather = day.weather[0].main;
        const iconUrl = getWeatherIcon(mainWeather);

        const html = `
            <div class="forecast-item">
                <p class="forecast-date">${date}</p>
                <img src="${iconUrl}" class="forecast-icon" alt="icon">
                <p class="forecast-desc">${mainWeather}</p>
                <p class="forecast-temp">${temp}°C</p>
            </div>`;
        container.innerHTML += html;
    });
}

async function checkWeather(city) {
    const response = await fetch(apiUrl + city + `&appid=${apiKey}`);
    if (response.status == 404) {
        alert("City not found!");
        return;
    }
    const data = await response.json();

    document.querySelector(".city").innerHTML = (city.toLowerCase() === "barshi" || city.toLowerCase() === "khandavi") ? "Khandavi" : data.name;
    document.querySelector(".temp-val").innerHTML = Math.round(data.main.temp);
    document.querySelector(".description").innerHTML = data.weather[0].main;
    document.querySelector(".humidity-val").innerHTML = data.main.humidity + "%";
    document.querySelector(".wind-val").innerHTML = data.wind.speed + " km/h";

    const aqiRes = await fetch(`${aqiUrl}lat=${data.coord.lat}&lon=${data.coord.lon}&appid=${apiKey}`);
    const aqiData = await aqiRes.json();
    document.querySelector(".aqi-val").innerHTML = calculateAQI(aqiData.list[0].components.pm2_5);

    getForecast(city);
}

document.getElementById("search-btn").addEventListener("click", () => {
    checkWeather(document.getElementById("city-input").value.trim());
});

checkWeather("Barshi");