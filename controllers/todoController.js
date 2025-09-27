const db = require('../config/db.js'); // Import the database connection module

// --- 1. GET all Todos ---
exports.getAllTodos = async (req, res) => {
    try {
        const result = await db.query('SELECT id, text, completed FROM todos ORDER BY id DESC');
        // Send the rows back as a JSON array
        res.status(200).json(result.rows);
    } catch (err) {
        console.error('Error fetching todos:', err.stack);
        res.status(500).json({ error: 'Internal server error while fetching tasks' });
    }
};

// --- 2. GET a single Todo by ID ---
exports.getTodoById = async (req, res) => {
    const { id } = req.params;
    try {
        const result = await db.query('SELECT id, text, completed FROM todos WHERE id = $1', [id]);
        
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Todo item not found' });
        }
        res.status(200).json(result.rows[0]);
    } catch (err) {
        console.error(`Error fetching todo ${id}:`, err.stack);
        res.status(500).json({ error: 'Internal server error while fetching task' });
    }
};

// --- 3. CREATE a new Todo ---
exports.createTodo = async (req, res) => {
    const { text, completed = false } = req.body; // Extract text and set default completed status
    
    if (!text || text.length < 4) {
        return res.status(400).json({ error: 'Task text is required and must be at least 4 characters long.' });
    }

    try {
        // Use RETURNING * to get the newly created record back (including its generated ID)
        const result = await db.query(
            'INSERT INTO todos (text, completed) VALUES ($1, $2) RETURNING id, text, completed',
            [text, completed]
        );
        // Send the created task object back to the React Native client
        res.status(201).json(result.rows[0]);
    } catch (err) {
        console.error('Error creating todo:', err.stack);
        res.status(500).json({ error: 'Internal server error while creating task' });
    }
};

// --- 4. UPDATE an existing Todo (e.g., toggle completed) ---
exports.updateTodo = async (req, res) => {
    const { id } = req.params;
    // We expect the body to contain a new 'text' or a new 'completed' status
    const { text, completed } = req.body; 

    // Build the query dynamically to handle partial updates
    let queryParts = [];
    let queryValues = [];
    let paramIndex = 1;

    if (text !== undefined) {
        queryParts.push(`text = $${paramIndex++}`);
        queryValues.push(text);
    }
    if (completed !== undefined) {
        queryParts.push(`completed = $${paramIndex++}`);
        queryValues.push(completed);
    }

    if (queryParts.length === 0) {
        return res.status(400).json({ error: 'No fields provided for update.' });
    }
    
    queryValues.push(id); // The last value is always the ID for the WHERE clause

    const sql = `UPDATE todos SET ${queryParts.join(', ')} WHERE id = $${paramIndex} RETURNING id, text, completed`;
    
    try {
        const result = await db.query(sql, queryValues);

        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Todo item not found for update' });
        }
        res.status(200).json(result.rows[0]);
    } catch (err) {
        console.error(`Error updating todo ${id}:`, err.stack);
        res.status(500).json({ error: 'Internal server error while updating task' });
    }
};


// --- 5. DELETE a Todo ---
exports.deleteTodo = async (req, res) => {
    const { id } = req.params;
    
    try {
        const result = await db.query('DELETE FROM todos WHERE id = $1 RETURNING id', [id]);

        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Todo item not found for deletion' });
        }
        // Respond with a 204 No Content status for successful deletion
        res.status(204).send(); 
    } catch (err) {
        console.error(`Error deleting todo ${id}:`, err.stack);
        res.status(500).json({ error: 'Internal server error while deleting task' });
    }
};