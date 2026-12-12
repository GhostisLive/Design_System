// Store small, already self-contained text files in a standard uncompressed ZIP.
function archive(files) {
  const encoder = new TextEncoder();
  const entries = [];
  const directory = [];
  let offset = 0;
  let directorySize = 0;
  function record(...fields) {
    const bytes = [];
    for (const [value, width] of fields) {
      for (let i = 0; i < width; i++) bytes.push((value >>> (8 * i)) & 255);
    }
    return Uint8Array.from(bytes);
  }
  for (const [name, text] of Object.entries(files)) {
    const path = encoder.encode(name);
    const data = encoder.encode(text);
    let crc = -1;
    for (const byte of data) {
      crc ^= byte;
      for (let bit = 0; bit < 8; bit++) crc = (crc >>> 1) ^ ((crc & 1) ? 0xedb88320 : 0);
    }
    const common = [[20,2],[0,2],[0,2],[0,2],[33,2],[~crc,4],
      [data.length,4],[data.length,4],[path.length,2],[0,2]];
    const local = record([0x04034b50,4], ...common);
    const central = record([0x02014b50,4],[20,2],...common,[0,2],[0,2],[0,2],[0,4],[offset,4]);
    entries.push(local,path,data);
    directory.push(central,path);
    offset += local.length + path.length + data.length;
    directorySize += central.length + path.length;
  }
  const count = Object.keys(files).length;
  const end = record([0x06054b50,4],[0,4],[count,2],[count,2],[directorySize,4],[offset,4],[0,2]);
  return new Blob([...entries,...directory,end], {type:'application/zip'});
}
