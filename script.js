let countriesData = [];

fetch("https://restcountries.com/v3.1/all")
  .then(res => {
    if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
    return res.json();
  })
  .then(data => {
    if (!Array.isArray(data)) throw new Error("Invalid data format");
    countriesData = data;
    filterAndSortCountries();
  })
  .catch(err => {
    console.error("Error fetching API, loading local backup:", err);
    fetch("countries.json")
      .then(res => res.json())
      .then(data => {
        countriesData = data;
        filterAndSortCountries();
      })
      .catch(err => console.error("Error loading local JSON:", err));
  });

const countriesContainer = document.getElementById("countriesContainer");
const searchBox = document.getElementById("searchBox");
const regionFilter = document.getElementById("regionFilter");
const specialFilter = document.getElementById("specialFilter");
const sortFilter = document.getElementById("sortFilter");

function displayCountries(arr) {
  countriesContainer.innerHTML = "";
  if (!arr.length) {
    countriesContainer.innerHTML = "<p>No countries found.</p>";
    return;
  }

  arr.forEach(c => {
    const div = document.createElement("div");
    div.className = "country-card";

    if (c.name.common === "India") div.classList.add("india");
    if (c.name.common === "United States") div.classList.add("usa");

    const languages = c.languages ? Object.values(c.languages).join(", ") : "N/A";
    const currencies = c.currencies
      ? Object.values(c.currencies).map(cur => `${cur.name} (${cur.symbol})`).join(", ")
      : "N/A";

    div.innerHTML = `
      <h4>${c.name.common} ${c.flag}</h4>
      <p><strong>Capital:</strong> ${c.capital ? c.capital[0] : "N/A"}</p>
      <p><strong>Region:</strong> ${c.region}</p>
      <p><strong>Population:</strong> ${c.population.toLocaleString()}</p>
      <p><strong>Languages:</strong> ${languages}</p>
      <p><strong>Currencies:</strong> ${currencies}</p>
      <img src="${c.flags.png}" alt="Flag of ${c.name.common}">
    `;

    div.addEventListener("click", () => showModal(c));
    countriesContainer.appendChild(div);
  });
}


function filterAndSortCountries() {
  let filtered = Array.isArray(countriesData) ? [...countriesData] : [];

  const searchText = searchBox.value.toLowerCase();
  if (searchText) {
    filtered = filtered.filter(c => c.name.common.toLowerCase().includes(searchText));
  }

  const region = regionFilter.value;
  if (region !== "All") filtered = filtered.filter(c => c.region === region);

  const special = specialFilter.value;
  if (special === "smallPopulation") {
    filtered = filtered.filter(c => c.population < 200000);
  } else if (special === "usd") {
    filtered = filtered.filter(c =>
      c.currencies && Object.values(c.currencies).some(cur => cur.name.includes("Dollar") && cur.symbol === "$")
    );
  } else if (special === "asia") {
    filtered = filtered.filter(c => c.region === "Asia");
  }

  const sort = sortFilter.value;
  if (sort === "name-asc") {
    filtered.sort((a, b) => a.name.common.localeCompare(b.name.common));
  } else if (sort === "name-desc") {
    filtered.sort((a, b) => b.name.common.localeCompare(a.name.common));
  } else if (sort === "pop-asc") {
    filtered.sort((a, b) => a.population - b.population);
  } else if (sort === "pop-desc") {
    filtered.sort((a, b) => b.population - a.population);
  }

  const totalPop = filtered.reduce((sum, c) => sum + (c.population || 0), 0);
  document.getElementById("totalPopulation").innerText = `Total Population: ${totalPop.toLocaleString()}`;

  displayCountries(filtered);
}


searchBox.addEventListener("input", filterAndSortCountries);
regionFilter.addEventListener("change", filterAndSortCountries);
specialFilter.addEventListener("change", filterAndSortCountries);
sortFilter.addEventListener("change", filterAndSortCountries);


const modal = document.getElementById("countryModal");
const modalBody = document.getElementById("modalBody");
const closeModal = document.getElementById("closeModal");

function showModal(country) {
  const languages = country.languages ? Object.values(country.languages).join(", ") : "N/A";
  const currencies = country.currencies
    ? Object.values(country.currencies).map(cur => `${cur.name} (${cur.symbol})`).join(", ")
    : "N/A";

  modalBody.innerHTML = `
    <button id="closeModal">Close ✖</button>
    <h2>${country.name.common} ${country.flag}</h2>
    <p><strong>Official Name:</strong> ${country.name.official}</p>
    <p><strong>Capital:</strong> ${country.capital ? country.capital[0] : "N/A"}</p>
    <p><strong>Region:</strong> ${country.region} | <strong>Subregion:</strong> ${country.subregion || "N/A"}</p>
    <p><strong>Population:</strong> ${country.population.toLocaleString()}</p>
    <p><strong>Languages:</strong> ${languages}</p>
    <p><strong>Currencies:</strong> ${currencies}</p>
    <p><strong>Timezones:</strong> ${country.timezones.join(", ")}</p>
    <p><strong>Maps:</strong> <a href="${country.maps.googleMaps}" target="_blank">View on Google Maps 🌍</a></p>
    <div style="display:flex; gap:20px; flex-wrap:wrap; margin-top:15px;">
      <div>
        <p><strong>Flag:</strong></p>
        <img src="${country.flags.png}" alt="Flag of ${country.name.common}">
      </div>
      ${country.coatOfArms && country.coatOfArms.png ? `
      <div>
        <p><strong>Coat of Arms:</strong></p>
        <img src="${country.coatOfArms.png}" alt="Coat of Arms of ${country.name.common}">
      </div>` : ""}
    </div>
  `;

  document.getElementById("closeModal").addEventListener("click", () => modal.style.display = "none");
  modal.style.display = "flex";
}

window.addEventListener("click", (e) => {
  if (e.target === modal) modal.style.display = "none";
});


const darkModeToggle = document.getElementById("darkModeToggle");
darkModeToggle.addEventListener("click", () => {
  document.body.classList.toggle("dark");
  darkModeToggle.textContent = document.body.classList.contains("dark")
    ? "🌞 Light Mode"
    : "🌙 Dark Mode";
});
