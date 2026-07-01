// backend/geocoding/geocode.js
const fs = require("fs");
const axios = require("axios");

// 40 RR Nagar Places — Name + Address
const places = [
  { name: "Gopalan Arcade Mall", address: "Mysore Road, RR Nagar, Bangalore" },
  { name: "Big Bazaar RR Nagar", address: "RR Nagar, Bangalore" },
  { name: "Ivory By The Lake", address: "Halagevaderahalli, RR Nagar, Bangalore" },
  { name: "Stories Bar & Kitchen", address: "RR Nagar, Bangalore" },
  { name: "Empire Restaurant RR Nagar", address: "RR Nagar, Bangalore" },
  { name: "Meghana Foods RR Nagar", address: "RR Nagar, Bangalore" },
  { name: "Ambur Star Biryani RR Nagar", address: "RR Nagar, Bangalore" },
  { name: "Hyderabad Biryani House RR Nagar", address: "RR Nagar, Bangalore" },
  { name: "Maiya’s RR Nagar", address: "RR Nagar, Bangalore" },
  { name: "Kengeri Lake Park", address: "Kengeri, Bangalore" },
  { name: "Halagevaderahalli Lake Park", address: "Halagevaderahalli, RR Nagar" },
  { name: "Kommaghatta Lake", address: "Kommaghatta, RR Nagar" },
  { name: "SSNMC Super Specialty Hospital", address: "RR Nagar, Bangalore" },
  { name: "BGS Gleneagles Global Hospitals", address: "Kengeri, Bangalore" },
  { name: "Fortis Hospital RR Nagar", address: "RR Nagar, Bangalore" },
  { name: "Supriya Clinic RR Nagar", address: "RR Nagar, Bangalore" },
  { name: "National Hill View Public School", address: "RR Nagar, Bangalore" },
  { name: "Orchids International School", address: "RR Nagar, Bangalore" },
  { name: "SJB Institute of Technology", address: "RR Nagar, Bangalore" },
  { name: "JSS Academy Of Technical Education", address: "Uttarahalli, Bangalore" },
  { name: "PES University", address: "Banashankari, Bangalore" },
  { name: "RR Nagar Market", address: "RR Nagar, Bangalore" },
  { name: "RR Nagar Bakery", address: "RR Nagar, Bangalore" },
  { name: "Sri Lakshmi Medicals", address: "RR Nagar, Bangalore" },
  { name: "Mobile Repair Zone RR Nagar", address: "RR Nagar, Bangalore" },
  { name: "RR Nagar Hardware Store", address: "RR Nagar, Bangalore" },
  { name: "RR Nagar Tailor & Stitching", address: "RR Nagar, Bangalore" },
  { name: "Easy Day Supermarket", address: "RR Nagar, Bangalore" },
  { name: "Local Footwear Shop RR Nagar", address: "RR Nagar, Bangalore" },
  { name: "RR Nagar Electronics Store", address: "RR Nagar, Bangalore" },
  { name: "RR Nagar Bus Stop", address: "RR Nagar, Bangalore" },
  { name: "Nayandahalli Metro Station", address: "Nayandahalli, Bangalore" },
  { name: "RR Nagar Police Station", address: "RR Nagar, Bangalore" },
  { name: "RR Nagar Post Office", address: "RR Nagar, Bangalore" },
  { name: "SBI ATM RR Nagar", address: "RR Nagar, Bangalore" },
  { name: "ICICI ATM RR Nagar", address: "RR Nagar, Bangalore" },
  { name: "HDFC ATM RR Nagar", address: "RR Nagar, Bangalore" },
  { name: "Community Hall RR Nagar", address: "RR Nagar, Bangalore" },
  { name: "Public Toilet RR Nagar", address: "RR Nagar, Bangalore" },
];

async function geocodeAll() {
  let sqlOutput = "";
  console.log("Fetching real coordinates...\n");

  for (const place of places) {
    const url = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(place.address)}`;

    try {
      const res = await axios.get(url, {
        headers: { "User-Agent": "MyMapProject/1.0" },
      });

      if (res.data.length > 0) {
        const { lat, lon } = res.data[0];
        console.log(`✔ ${place.name}: ${lat}, ${lon}`);

        sqlOutput += `INSERT INTO places (name, category, address, lat, lng, opening_hours)
VALUES ('${place.name}', 'Unknown', '${place.address}', ${lat}, ${lon}, '09:00-21:00');\n\n`;
      } else {
        console.log(`✖ No data found for: ${place.name}`);
      }

      await new Promise((r) => setTimeout(r, 1000)); // Rate limiting

    } catch (err) {
      console.log("Error:", err.message);
    }
  }

  fs.writeFileSync("geocoded_places.sql", sqlOutput);
  console.log("\n🎉 DONE! File saved as geocoded_places.sql");
}

geocodeAll();
