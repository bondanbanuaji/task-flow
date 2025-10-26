const express = require('express');
const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const router = express.Router();

// Supabase client initialization
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_ANON_KEY;

// Validate environment variables
if (!supabaseUrl || !supabaseKey) {
  console.error('Error: Missing Supabase configuration. Please set SUPABASE_URL and SUPABASE_ANON_KEY in your .env file.');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);



// GET /api/tasks - Get all tasks
router.get('/', async (req, res) => {
  try {
    console.log('Fetching all tasks');
    
    const { data, error } = await supabase
      .from('tasks')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching tasks:', error);
      return res.status(500).json({ error: error.message || 'Failed to fetch tasks' });
    }

    console.log('Fetched tasks:', data);
    res.json(data);
  } catch (error) {
    console.error('Unexpected error fetching tasks:', error);
    res.status(500).json({ error: 'An error occurred while fetching tasks' });
  }
});

// POST /api/tasks - Create a new task
router.post('/', async (req, res) => {
  try {
    const { title, description, priority, due_date } = req.body;
    
    console.log('Creating task');
    console.log('Task data:', { title, description, priority, due_date });

    if (!title) {
      return res.status(400).json({ error: 'Title is required' });
    }

    // Prepare task object with all fields
    const taskData = {
      title,
      completed: false,
      description: description || null,
      priority: priority || 'medium',
      due_date: due_date || null
    };

    console.log('Inserting task data:', taskData);

    const { data, error } = await supabase
      .from('tasks')
      .insert([taskData])
      .select()
      .single();

    if (error) {
      console.error('Error creating task:', error);
      return res.status(500).json({ error: error.message || 'Failed to create task' });
    }

    console.log('Task created successfully:', data);
    res.status(201).json(data);
  } catch (error) {
    console.error('Unexpected error creating task:', error);
    res.status(500).json({ error: 'An error occurred while creating task' });
  }
});

// PUT /api/tasks/:id - Update a task
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { title, description, completed, priority, due_date } = req.body;

    // Verify that the task exists
    const { data: task, error: fetchError } = await supabase
      .from('tasks')
      .select('id')
      .eq('id', id)
      .single();

    if (fetchError) {
      return res.status(404).json({ error: 'Task not found' });
    }

    // Prepare updates object
    const updates = {};
    if (title !== undefined) updates.title = title;
    if (description !== undefined) updates.description = description;
    if (completed !== undefined) updates.completed = completed;
    if (priority !== undefined) updates.priority = priority;
    if (due_date !== undefined) updates.due_date = due_date;

    const { data, error } = await supabase
      .from('tasks')
      .update(updates)
      .eq('id', id)
      .select()
      .single();

    if (error) {
      console.error('Error updating task:', error);
      return res.status(500).json({ error: error.message || 'Failed to update task' });
    }

    res.json(data);
  } catch (error) {
    console.error('Unexpected error updating task:', error);
    res.status(500).json({ error: 'An error occurred while updating task' });
  }
});

// DELETE /api/tasks/:id - Delete a task
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    // Verify that the task exists
    const { data: task, error: fetchError } = await supabase
      .from('tasks')
      .select('id')
      .eq('id', id)
      .single();

    if (fetchError) {
      return res.status(404).json({ error: 'Task not found' });
    }

    const { error } = await supabase
      .from('tasks')
      .delete()
      .eq('id', id);

    if (error) {
      console.error('Error deleting task:', error);
      return res.status(500).json({ error: error.message || 'Failed to delete task' });
    }

    res.status(204).send();
  } catch (error) {
    console.error('Unexpected error deleting task:', error);
    res.status(500).json({ error: 'An error occurred while deleting task' });
  }
});

module.exports = router;