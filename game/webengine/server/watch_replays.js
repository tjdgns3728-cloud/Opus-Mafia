"use strict";

const fs = require("node:fs");
const path = require("node:path");
const {randomUUID} = require("node:crypto");
const {gzipSync} = require("node:zlib");

// A manifest appears only after the last frame has been written. Each frame can
// be opened on its own, including after a server restart.
function openReplay(root, room, round, ignoreFields = []) {
  const id = randomUUID();
  const folder = path.join(root, id);
  fs.mkdirSync(folder, {recursive: true});
  const manifest = {id, room, round, started: new Date().toISOString(), count: 0, chapters: []};
  let previous, finished = false;
  return {
    capture(board, status, result, phase) {
      if (finished || !board?.order?.length || !board.views) return;
      const visible = Object.values(board.views).map(view => {
        const fields = {...view};
        for (const key of ignoreFields) delete fields[key];
        return fields;
      });
      const data = JSON.stringify([board.order, visible]);
      if (previous === data && status !== "over") return;
      const time = new Date().toISOString();
      const frame = JSON.stringify({time, status, phase, view: board});
      fs.writeFileSync(path.join(folder, manifest.count + ".json.gz"), gzipSync(frame, {level: 1}));
      const label = board.views[board.order[0].id]?.time;
      if (typeof label === "string" && label !== manifest.chapters.at(-1)?.label) {
        manifest.chapters.push({label, index:manifest.count});
      }
      previous = data;
      manifest.count++;
      if (status === "over") {
        Object.assign(manifest, {ended: time, order: board.order, result});
        fs.writeFileSync(path.join(folder, "manifest.part"), JSON.stringify(manifest));
        fs.renameSync(path.join(folder, "manifest.part"), path.join(folder, "manifest.json"));
        finished = true;
        previous = null;
      }
    }
  };
}

module.exports = {openReplay};
