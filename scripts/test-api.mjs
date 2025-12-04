// API test script
const response = await fetch("http://localhost:8888/api/responses");
const data = await response.json();
console.log("Success:", data.success);
console.log("Count:", data.count);
console.log(
  "First record keys:",
  data.data?.[0] ? Object.keys(data.data[0]).slice(0, 10) : "No data"
);
