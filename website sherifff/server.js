const express = require("express");
const axios = require("axios");
const { v4: uuidv4 } = require("uuid");
const fs = require("fs");

const app = express();
app.use(express.json());
app.use(express.static("public"));

const PORT = process.env.PORT || 3000;
const WEBHOOK = "https://discord.com/api/webhooks/1477343229941911694/_QxTSiWAPuOgFCNqhw9KoAhq2lAtUt-12jp6lJ9CCDfNEM0bcOOOjO2XwlWOSrTF0oRw";

let db = {
  applications: [],
  applicationsOpen: true,
  closeReason: ""
};

if (fs.existsSync("db.json")) {
  db = JSON.parse(fs.readFileSync("db.json"));
}

function saveDB() {
  fs.writeFileSync("db.json", JSON.stringify(db, null, 2));
}

app.get("/api/data", (req, res) => {
  res.json(db);
});

app.post("/api/apply", async (req, res) => {
  if (!db.applicationsOpen) {
    return res.json({ closed: true, reason: db.closeReason });
  }

  const id = uuidv4();
  const application = {
    id,
    type: req.body.type,
    data: req.body.data,
    status: "In asteptare",
    reason: ""
  };

  db.applications.push(application);
  saveDB();

  await axios.post(WEBHOOK, {
    embeds: [{
      title: "📩 Aplicatie Noua - Sheriff",
      color: 16777215,
      description: Object.entries(req.body.data)
        .map(([k,v]) => `**${k}**\n${v}`)
        .join("\n\n")
    }]
  });

  res.json({ success: true });
});

app.post("/api/update/:id", async (req, res) => {
  const appItem = db.applications.find(a => a.id === req.params.id);
  if (!appItem) return res.sendStatus(404);

  appItem.status = req.body.status;
  appItem.reason = req.body.reason;
  saveDB();

  const colors = {
    "Acceptat": 65280,
    "Respins": 16711680,
    "In verificare": 16776960,
    "In asteptare": 16776960
  };

  await axios.post(WEBHOOK, {
    embeds: [{
      title: "📋 Status Aplicatie Actualizat",
      color: colors[req.body.status],
      fields: [
        { name: "Status", value: req.body.status },
        { name: "Motiv", value: req.body.reason || "Nespecificat" }
      ]
    }]
  });

  res.json({ success: true });
});

app.post("/api/toggle", (req, res) => {
  db.applicationsOpen = req.body.open;
  db.closeReason = req.body.reason || "";
  saveDB();
  res.json({ success: true });
});

app.listen(PORT, () => console.log("Server pornit"));