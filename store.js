const fs = require('fs');
const path = require('path');

module.exports = function createStore(filename, initialValue) {
  const directory = process.env.DATA_DIR || path.join(__dirname, 'data');
  fs.mkdirSync(directory, { recursive: true });
  const file = path.join(directory, filename);
  const data = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : initialValue;
  function save() {
    const temporary = file + '.tmp';
    fs.writeFileSync(temporary, JSON.stringify(data), 'utf8');
    fs.renameSync(temporary, file);
  }
  return { data, save };
};
