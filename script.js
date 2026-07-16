const searchBtn = document.getElementById("searchBtn");
const cityInput = document.getElementById("cityInput");
const errorMessage = document.getElementById("error-message");
const locationBtn = document.getElementById("locationBtn");

const cityName = document.getElementById("cityName");
const temperature = document.getElementById("temperature");
const condition = document.getElementById("condition");
const humidity = document.getElementById("humidity");
const wind = document.getElementById("wind");

searchBtn.addEventListener("click", getWeather);
locationBtn.addEventListener("click", getCurrentLocation);

cityInput.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
        getWeather();
    }
});

function getWeatherInfo(code) {

    const weatherCodes = {
        0: { text: "Clear Sky", icon: "☀️" },
        1: { text: "Mainly Clear", icon: "🌤️" },
        2: { text: "Partly Cloudy", icon: "⛅" },
        3: { text: "Overcast", icon: "☁️" },

        45: { text: "Fog", icon: "🌫️" },
        48: { text: "Depositing Fog", icon: "🌫️" },

        51: { text: "Light Drizzle", icon: "🌦️" },
        53: { text: "Moderate Drizzle", icon: "🌦️" },
        55: { text: "Dense Drizzle", icon: "🌧️" },

        61: { text: "Light Rain", icon: "🌦️" },
        63: { text: "Moderate Rain", icon: "🌧️" },
        65: { text: "Heavy Rain", icon: "🌧️" },

        71: { text: "Light Snow", icon: "🌨️" },
        73: { text: "Snow", icon: "❄️" },
        75: { text: "Heavy Snow", icon: "❄️" },

        80: { text: "Light Rain Showers", icon: "🌦️" },
        81: { text: "Moderate Rain Showers", icon: "🌧️" },
        82: { text: "Violent Rain Showers", icon: "🌧️" },

        85: { text: "Light Snow Showers", icon: "🌨️" },
        86: { text: "Heavy Snow Showers", icon: "❄️" },

        95: { text: "Thunderstorm", icon: "⛈️" },
        96: { text: "Thunderstorm with Hail", icon: "⛈️" },
        99: { text: "Thunderstorm with Heavy Hail", icon: "⛈️" }
    };

    return weatherCodes[code] || { text: "Unknown", icon: "❓" };
}

async function fetchWeather(lat, lon, place) {

    try {
        const weatherUrl =
            `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code`;

        const weatherResponse = await fetch(weatherUrl);
        const weatherData = await weatherResponse.json();

        const weather = getWeatherInfo(weatherData.current.weather_code);

        cityName.textContent = place;
        temperature.textContent = `${weatherData.current.temperature_2m}°C`;
        condition.textContent = `${weather.icon} ${weather.text}`;
        humidity.textContent = `${weatherData.current.relative_humidity_2m}%`;
        wind.textContent = `${weatherData.current.wind_speed_10m} km/h`;
    }
    catch (error) {
        errorMessage.textContent = "Unable to fetch weather.";
        console.log(error);
    }

}

async function getWeather() {

    errorMessage.textContent = "";
    const city = cityInput.value.trim();

    if (city === "") {
        errorMessage.textContent = "Please enter a city name";
        return;
    }

    searchBtn.disabled = true;
    searchBtn.textContent = "Searching...";


    try {
        const geoUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1`;

        const geoResponse = await fetch(geoUrl);
        const geoData = await geoResponse.json();

        if (!geoData.results || geoData.results.length === 0) {
            errorMessage.textContent = "City not found";
            return;
        }

        const lat = geoData.results[0].latitude;
        const lon = geoData.results[0].longitude;
        const name = geoData.results[0].name;
        const country = geoData.results[0].country;
        await fetchWeather(
            lat,
            lon,
            `${name}, ${country}`
        );



    } catch (error) {
        errorMessage.textContent = "Something went wrong. Please try again.";
        console.log(error);
    }
    finally {
        searchBtn.disabled = false;
        searchBtn.textContent = "Search";
    }
}

function getCurrentLocation() {

    errorMessage.textContent = "";
    cityInput.value="";

    if (!navigator.geolocation) {
        errorMessage.textContent = "Geolocation is not supported.";
        return;
    }

    locationBtn.disabled = true;
    locationBtn.textContent = "Locating...";

    navigator.geolocation.getCurrentPosition(
        showPosition,
        showError
    );

}

async function reverseGeocode(lat, lon) {
    try {
        const url = `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lon}&localityLanguage=en`;
        const response = await fetch(url);
        const data = await response.json();
 
        const place = data.city || data.locality || data.principalSubdivision;
        const country = data.countryName;
 
        if (place && country) {
            return `${place}, ${country}`;
        } else if (country) {
            return country;
        }
        return `${lat.toFixed(2)}, ${lon.toFixed(2)}`;
    } catch (error) {
        console.log(error);
        return `${lat.toFixed(2)}, ${lon.toFixed(2)}`;
    }
}
 
async function showPosition(position) {
 
    const lat = position.coords.latitude;
    const lon = position.coords.longitude;
 
    try {
        const place = await reverseGeocode(lat, lon);
        await fetchWeather(
            lat,
            lon,
            place
        );
    } finally {
        locationBtn.disabled = false;
        locationBtn.textContent = "Use My Location";
    }
 
}
 
function showError(error) {
 
    switch (error.code) {
        case error.PERMISSION_DENIED:
            errorMessage.textContent = "Location permission denied. Please allow access or search manually.";
            break;
        case error.POSITION_UNAVAILABLE:
            errorMessage.textContent = "Location information is unavailable.";
            break;
        case error.TIMEOUT:
            errorMessage.textContent = "Location request timed out. Please try again.";
            break;
        default:
            errorMessage.textContent = "Unable to get your location.";
    }
 
    locationBtn.disabled = false;
    locationBtn.textContent = "Use My Location";
}