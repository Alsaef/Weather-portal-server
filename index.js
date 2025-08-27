const express = require('express')
const cors = require('cors')
const { GoogleGenAI } = require("@google/genai") ;
require('dotenv').config()
const app = express()
const port = process.env.PORT || 3000

app.use(express.json())
app.use(cors())


const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });


app.get('/', (req, res) => {
    res.send('Hello World!')
})


app.post('/api/weather', async (req, res) => {
    try {
        const { location } = req.body

        const fetchData = await fetch(`https://api.openweathermap.org/data/2.5/weather?q=${location}&appid=${process.env.OPENWEATHER_API_KEY}`)

        const weatherData = await fetchData.json()

        //    res.send((weatherData.main.temp-273.15).toFixed(2))

        const weatherInfo = `Location:${location}, Temp: ${(weatherData.main.temp - 273.15).toFixed(2)}°C,  Condition: ${weatherData.weather[0].description}, 
      Humidity: ${weatherData.main.humidity}%`;



        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: [
                { parts: [{ text: `Summarize this weather info in a friendly way: ${weatherInfo}` }] }
            ],

        })


        const summary = response.text || response.choices?.[0]?.text || "Sorry, couldn't generate summary.";
        res.status(200).json({ summary });



    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Server error!" });
    }
})



app.listen(port, () => {
    console.log(`Example app listening on port ${port}`)
})
