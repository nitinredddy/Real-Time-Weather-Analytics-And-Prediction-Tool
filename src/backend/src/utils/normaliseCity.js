// utils/normaliseCity.js

// 🌍 Common global and Indian city synonyms
const CITY_SYNONYMS = {
    // 🇮🇳 India
    bangalore: "bengaluru",
    bombay: "mumbai",
    calcutta: "kolkata",
    madras: "chennai",
    delhi: "delhi",
    "new delhi": "delhi",
    poona: "pune",
    baroda: "vadodara",
    trivandrum: "thiruvananthapuram",
    cochin: "kochi",
    pondicherry: "puducherry",
    banaras: "varanasi",
  
    // 🇬🇧 UK
    londinium: "london",
    "man chester": "manchester", // typo tolerance
    "new castle": "newcastle",
  
    // 🇩🇪 Germany
    munchen: "munich",
    münchen: "munich",
    koln: "cologne",
    köln: "cologne",
  
    // 🇫🇷 France
    paris: "paris",
    marseilles: "marseille",
    lyon: "lyon",
  
    // 🇮🇹 Italy
    roma: "rome",
    venezia: "venice",
    milano: "milan",
  
    // 🇪🇸 Spain
    sevilla: "seville",
    barcelona: "barcelona",
    madrid: "madrid",
  
    // 🇯🇵 Japan
    tokio: "tokyo",
    osaka: "osaka",
    kyoto: "kyoto",
  
    // 🇨🇳 China
    peking: "beijing",
    canton: "guangzhou",
    "hong kong": "hong kong",
    shanghai: "shanghai",
  
    // 🇺🇸 USA
    "new york city": "new york",
    nyc: "new york",
    la: "los angeles",
    "los angles": "los angeles",
    sf: "san francisco",
    "washington dc": "washington",
    "d.c.": "washington",
  
    // 🇷🇺 Russia
    moskva: "moscow",
    leningrad: "saint petersburg",
    petersburg: "saint petersburg",
  
    // 🇧🇷 Brazil
    "rio": "rio de janeiro",
    "sao paulo": "são paulo",
  
    // 🇨🇦 Canada
    toronto: "toronto",
    montreal: "montreal",
    vancouver: "vancouver",
  
    // 🇦🇺 Australia
    syd: "sydney",
    melb: "melbourne",
    "bris vegas": "brisbane",
  
    // Middle East
    "dubayy": "dubai",
    "mekka": "mecca",
    "al madinah": "medina",
  
    // Africa
    "joburg": "johannesburg",
    "cape town": "cape town",
    "nairobii": "nairobi",
  
    // Misc / International variants
    "saint petersburg": "st petersburg",
    "st. petersburg": "st petersburg",
    "u.s.": "united states",
  };
  
  /**
   * 🧠 Normalise city names for consistent DB queries.
   * Removes punctuation, trims whitespace, converts to lowercase,
   * strips country codes, and resolves known synonyms.
   */
  export const normaliseCity = (cityName = "") => {
    if (!cityName) return "";
  
    let normalized = cityName.toLowerCase().trim();
  
    // Remove commas and trailing country codes (like ", IN", ", US")
    normalized = normalized
      .replace(/[,]/g, "")
      .replace(/\s+(in|us|gb|ph|it|cn|jp|de|fr|es|br|ca|au|ru)\b/g, "")
      .trim();
  
    // Replace known synonyms
    if (CITY_SYNONYMS[normalized]) {
      normalized = CITY_SYNONYMS[normalized];
    }
  
    return normalized;
  };
  