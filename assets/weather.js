const weatherTime = new Intl.DateTimeFormat("ja-JP", {
    timeZone: "Asia/Tokyo", month: "numeric", day: "numeric", hour: "2-digit", minute: "2-digit",
});
const weatherStatus = document.getElementById("weather-status");
const weatherChecked = document.getElementById("weather-checked");
function dateText(value) {
    const timestamp = Date.parse(value);
    return Number.isFinite(timestamp) ? weatherTime.format(timestamp) : "";
}

function warningCard(item) {
    const card = document.createElement("li");
    card.className = "weather-warning";
    const heading = document.createElement("header");
    const badge = document.createElement("span");
    badge.className = "intensity weather-badge";
    badge.dataset.level = item.level;
    badge.textContent = item.name;
    const target = document.createElement(item.url ? "a" : "strong");
    target.textContent = item.target;
    if (item.url) target.href = item.url;
    heading.append(badge, target);
    if (item.reportedAt) {
        const time = document.createElement("time");
        time.dateTime = item.reportedAt;
        time.textContent = dateText(item.reportedAt) + " 発表";
        heading.append(time);
    }
    card.append(heading);
    if (item.office) {
        const office = document.createElement("p");
        office.className = "weather-office";
        office.textContent = item.office;
        card.append(office);
    }
    if (item.cities) {
        const cities = document.createElement("p");
        cities.textContent = "対象 " + item.cities;
        card.append(cities);
    }
    return card;
}

function renderWeatherList(category, warnings) {
    const list = document.getElementById(category + "-alerts");
    const status = document.getElementById(category + "-status");
    list.replaceChildren(...(warnings || []).map(warningCard));
    list.hidden = !warnings?.length;
    status.hidden = Boolean(warnings?.length);
    status.textContent = warnings ? "現在、掲載されている発表はありません。" : "情報を取得できませんでした。";
}

async function refreshWeather() {
    try {
        const response = await fetch("/api/weather", {cache: "no-store", signal: AbortSignal.timeout(12_000)});
        if (!response.ok) throw new Error("Weather request failed");
        const data = await response.json();
        renderWeatherList("flood", data.flood);
        renderWeatherList("rain", data.rain);
        weatherStatus.textContent = data.flood && data.rain ? "発表情報を取得済み"
            : data.flood || data.rain ? "一部の発表情報を取得できません" : "発表情報を取得できません";
        weatherChecked.textContent = "最終確認 " + dateText(data.checkedAt) + " JST";
    } catch {
        renderWeatherList("flood", null);
        renderWeatherList("rain", null);
        weatherStatus.textContent = "発表情報を取得できません";
    } finally {
        window.setTimeout(refreshWeather, 60_000);
    }
}

refreshWeather();
