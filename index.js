import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import path from 'path'
import { fileURLToPath } from 'url'
import { GoogleGenAI } from '@google/genai'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

// memasukan express ke variabel app
const app = express();

// mengakses GoogleGenAi dengan api key dari file.env lalu dialiaskan variable ai
const ai = new GoogleGenAI({apiKey: process.env.GEMINI_API_KEY});

// memasukan gemini 2.5 flash ke variable GEMINI_MODEL 
const GEMINI_MODEL = "gemini-2.5-flash";

// Menggunakan library cors, karena akan kita akses express api dari front end
app.use(cors());

// Menggunakan express json() karena kita menginput output data json
app.use(express.json())

app.use(express.static(path.join(__dirname, 'public')))

// memasukan 3000 sebagai nomor PORT 
const PORT = 3000;

app.listen(PORT, () => console.log(`server resady on http://localhost:${PORT}`))


// fungsi pengecekan isi response dari gemini sdk
function extractText(resp) {
    
    try {
        
        const text = 

        resp?.response?.candidates?.[0]?.content?.part?.[0]?.text??
        resp?.candidates?.[0]?.content?.part?.[0]?.text??
        resp?.response?.candidates?.[0]?.content?.text;

        return text ?? JSON.stringify(resp, null, 2)
        
    } catch (error) {
        
        console.log("Error extracting text:", error);
        return text ?? JSON.stringify(resp, null, 2)
        
    }

}

app.post('/api/chat', async (req, res) => {
    try {
        const { messages } = req.body;
        if(!Array.isArray(messages)) throw new Error("Messages must be an array");
        const contents = messages.map(msg => ({
            role: msg.role,
            parts: [{text: msg.content}]
        }));
        const resp = await ai.models.generateContent({
            model: GEMINI_MODEL,
            contents
        });
        res.json({ result: extractText(resp)});
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});