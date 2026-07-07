const fs = require("fs");
const path = require("path");
const code = fs.readFileSync("_result_template.jsx", "utf8");
fs.writeFileSync("src/pages/ResultPage.jsx", code, "utf8");
console.log("ResultPage written");