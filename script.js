
const searchForm = document.getElementById("searchForm");
const cityInput = document.getElementById("cityInput");
const weatherCard = document.getElementById("weatherCard");
const message = document.getElementById("message");
const searchBtn = document.getElementById("searchBtn");

// Weather condition ke according icon aur description
function getWeatherInfo(code) {

    const weatherTypes = {
        0: ["☀️", "Clear Sky"],
        1: ["🌤️", "Mainly Clear"],
        2: ["⛅", "Partly Cloudy"],
        3: ["☁️", "Overcast"],
        45: ["🌫️", "Fog"],
        48: ["🌫️", "Rime Fog"],
        51: ["🌦️", "Light Drizzle"],
        53: ["🌦️", "Moderate Drizzle"],
        55: ["🌧️", "Heavy Drizzle"],
        61: ["🌧️", "Light Rain"],
        63: ["🌧️", "Moderate Rain"],
        65: ["🌧️", "Heavy Rain"],
        71: ["❄️", "Light Snow"],
        73: ["❄️", "Moderate Snow"],
        75: ["❄️", "Heavy Snow"],
        80: ["🌦️", "Rain Showers"],
        81: ["🌧️", "Heavy Showers"],
        82: ["⛈️", "Violent Showers"],
        95: ["⛈️", "Thunderstorm"],
        96: ["⛈️", "Thunderstorm with Hail"],
        99: ["⛈️", "Heavy Thunderstorm"]
    };

    return weatherTypes[code] || ["🌡️", "Unknown Weather"];
}

// City search karne ka function
async function getWeather(city) {

    try {
        message.textContent = "Loading weather...";
        weatherCard.classList.add("hidden");
        searchBtn.disabled = true;

        // Step 1: City ki location find karo
        const geoURL =
            `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`;

        const geoResponse = await fetch(geoURL);

        if (!geoResponse.ok) {
            throw new Error("Unable to find location.");
        }

        const geoData = await geoResponse.json();

        if (!geoData.results || geoData.results.length === 0) {
            throw new Error("City not found! Please try another city.");
        }

        const location = geoData.results[0];

        // Step 2: Latitude aur longitude se weather lo
        const weatherURL =
            `https://api.open-meteo.com/v1/forecast?latitude=${location.latitude}&longitude=${location.longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,rain,weather_code,cloud_cover,wind_speed_10m&timezone=auto`;

        const weatherResponse = await fetch(weatherURL);

        if (!weatherResponse.ok) {
            throw new Error("Weather data unavailable.");
        }

        const weatherData = await weatherResponse.json();

        // Step 3: Weather data display karo
        displayWeather(location, weatherData.current);

        message.textContent = "";

    } catch (error) {

        message.textContent = error.message;
        weatherCard.classList.add("hidden");

    } finally {
        searchBtn.disabled = false;
    }
}

// Weather website par show karna
function displayWeather(location, current) {

    const [icon, description] =
        getWeatherInfo(current.weather_code);

    document.getElementById("cityName").textContent =
        location.name;

    document.getElementById("countryName").textContent =
        location.country || "";

    document.getElementById("weatherIcon").textContent =
        icon;

    document.getElementById("weatherDescription").textContent =
        description;

    document.getElementById("temperature").textContent =
        Math.round(current.temperature_2m) + "°C";

    document.getElementById("feelsLike").textContent =
        Math.round(current.apparent_temperature) + "°C";

    document.getElementById("humidity").textContent =
        current.relative_humidity_2m + "%";

    document.getElementById("windSpeed").textContent =
        current.wind_speed_10m + " km/h";

    document.getElementById("cloudCover").textContent =
        current.cloud_cover + "%";

    document.getElementById("rain").textContent =
        current.rain + " mm";

    document.getElementById("updatedTime").textContent =
        "Last updated: " +
        new Date(current.time).toLocaleString();

    weatherCard.classList.remove("hidden");
}

// Search button click event
searchForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const city = cityInput.value.trim();

    if (city) {
        getWeather(city);
    }

});

// Default city
getWeather("Bhopal");
