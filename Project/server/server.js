import express from 'express';
import pg from 'pg';

const db = new pg.Pool({ connectionString: process.env.DATABASE_URL });
db.on('error', console.error); // обрыв связи с базой не должен ронять сервер

const app = express();
app.use(express.static('../public'), express.json());

app.get('/api/notes', async (req, res) => {
    const { rows } = await db.query(
        `SELECT * FROM notes
         WHERE strpos(lower(title || ' ' || description), lower($1)) > 0
         ORDER BY created_at`,
        [req.query.search ?? '']
    );
    res.json(rows);
});

app.post('/api/notes', async (req, res) => {
    const { title, description } = req.body;
    const { rows } = await db.query(
        'INSERT INTO notes (title, description) VALUES ($1, $2) RETURNING *',
        [title, description]
    );
    res.status(201).json(rows[0]);
});

app.put('/api/notes/:id', async (req, res) => {
    const { title, description } = req.body;
    const { rows } = await db.query(
        'UPDATE notes SET title = $1, description = $2 WHERE id = $3 RETURNING *',
        [title, description, req.params.id]
    );
    rows[0] ? res.json(rows[0]) : res.sendStatus(404);
});

app.delete('/api/notes/:id', async (req, res) => {
    await db.query('DELETE FROM notes WHERE id = $1', [req.params.id]);
    res.sendStatus(204);
});

app.listen(3000);
