const https = require('https');

https.get('https://api.iconify.design/collections', (res) => {
  let data = '';
  res.on('data', (chunk) => { data += chunk; });
  res.on('end', () => {
    const collections = JSON.parse(data);
    const sketchy = Object.keys(collections).filter(k => 
      collections[k].name.toLowerCase().includes('hand') ||
      collections[k].name.toLowerCase().includes('doodle') ||
      collections[k].name.toLowerCase().includes('sketch') ||
      collections[k].name.toLowerCase().includes('pencil')
    );
    console.log("Matching collections:", sketchy);
  });
}).on("error", (err) => {
  console.log("Error: " + err.message);
});
