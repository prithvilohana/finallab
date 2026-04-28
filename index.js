const express = require('express');
const { Pool } = require('pg');
const cors = require('cors')
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

const pool = new Pool({
    connectionString : process.env.DATABASE_URL,
    ssl : {
        rejectUnauthorized : false
    }
});

app.get('/',async(req,res)=>{
    try{
        res.json({message : "CONNECTED SUCCESSFULLY......!"});
    }catch(err)
    {
        res.status(500).json({erro:err.message});
    }
});

app.get('/notes',async(req,res)=>{
    try{
        const result = await pool.query('select * from notes');
        res.json(result.rows);
    }catch(err)
    {
        res.status(500).json({erro:err.message});
    }
});

app.post('/notes', async (req, res) => {
    try {
        const { title, content } = req.body;

        const result = await pool.query(
            'INSERT INTO notes (title, content) VALUES ($1, $2) RETURNING *',
            [title, content]
        );

        res.status(201).json(result.rows[0]);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});


app.put('/notes/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const { title, content } = req.body;

        const result = await pool.query(
            'UPDATE notes SET title = $1, content = $2 WHERE id = $3 RETURNING *',
            [title, content, id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ message: "Note not found" });
        }

        res.status(201).json(result.rows[0]);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.delete('/notes/:id', async (req, res) => {
    try {
        const { id } = req.params;

        const result = await pool.query(
            'DELETE FROM notes WHERE id = $1 RETURNING *',
            [id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ message: "Note not found" });
        }

        res.json({ message: "Note deleted successfully", note: result.rows[0] });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

const PORT = process.env.PORT || 4000;
app.listen(PORT,()=>{
    console.log(`SERVER RUNNING ON PORT ${PORT}`);
})