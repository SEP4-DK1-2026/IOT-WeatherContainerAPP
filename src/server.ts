import express from "express";
import { Pool } from "pg";
import dotenv from "dotenv";
import Discord from "discord.js";


dotenv.config();

const app = express();

app.use(express.json());

const pool = new Pool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  port: Number(process.env.DB_PORT),
  ssl: true
});

       const id= process.env.Discord_Id;
            const token= process.env.Discord_Token;
          
      const webhook = new Discord.WebhookClient({id, token});

function unixTimestamp() {
  return Math.floor(Date.now() / 1000);
}

app.post("/sensor", async (req, res) => {

  const { temp, hum, wdir, wspeed, rain, light } = req.body;

  if (temp == undefined  ){
    webhook.send('<@&1479386093299306581> \n'  + 'Error in temp \n' +  JSON.stringify(req.body))
  
    return res.status(400).json({ error: "temp undefined"   });
  }
  if (hum == undefined || hum <= 0 ){
        webhook.send('<@&1479386093299306581> \n'  + 'Error in humidity \n' +  JSON.stringify(req.body))
    return res.status(400).json({ error: "humidity undefined" });
  }
  if (light == undefined || light <= 0 ){
        webhook.send('<@&1479386093299306581> \n'  + 'Error in light \n' +  JSON.stringify(req.body))
    return res.status(400).json({ error: "light undefined" });
  }
  if (rain == undefined || rain < 0){
        webhook.send('<@&1479386093299306581> \n'  + 'Error in rain \n' +  JSON.stringify(req.body))
    return res.status(400).json({ error: "rainfall undefined" });
  }
  if (wspeed == undefined ||wspeed < 0 ){
        webhook.send('<@&1479386093299306581> \n'  + 'Error in wind speed \n' +  JSON.stringify(req.body))
    return res.status(400).json({ error: "windspeed undefined" });
  }
  if (wdir == undefined || wdir < 0){
        webhook.send('<@&1479386093299306581> \n'  + 'Error in wind direction \n' +  JSON.stringify(req.body))
    return res.status(400).json({ error: "winddir undefined" });
  }
  try {

    await pool.query(
      `INSERT INTO "Weather"
       (time, temperature, humidity, wind_direction, wind_speed, precipitation, light)
       VALUES ($1, $2, $3, $4, $5, $6, $7)`,
      [
        unixTimestamp(),
        temp,
        hum,
        wdir,
        wspeed,
        rain,
        light
      ]
    );

          
     

webhook.send('New data in database \n' + JSON.stringify(req.body))
 


    return res.status(200).json({
      message: "data inserted correctly"
    });

  } catch (err: any) {

    console.error(err);

    return res.status(500).json({
      error: err.message
    });
  }
});

const port = process.env.PORT || 80;

app.listen(port, () => {
  console.log(`Server listening on port ${port}`);
});